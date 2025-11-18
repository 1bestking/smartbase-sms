import { db } from '../config/firebase';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  doc, 
  updateDoc, 
  getDoc,
  orderBy,
  Timestamp,
  onSnapshot
} from 'firebase/firestore';

export interface StudentGrade {
  studentId: string;
  studentName: string;
  grades: Record<string, any>; // Flexible structure for different template formats
}

export interface GradeSubmission {
  id?: string;
  teacherId: string;
  teacherName: string;
  schoolId: string;
  classId: string;
  className: string;
  grade: number;
  section: string;
  subject: string;
  templateId: string;
  templateName: string;
  studentGrades: StudentGrade[];
  submittedAt: Date | Timestamp;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewedAt?: Date | Timestamp;
  rejectionReason?: string;
  academicTerm?: string;
  academicYear?: string;
}

class GradeSubmissionService {
  private collectionName = 'gradeSubmissions';

  /**
   * Submit grades for approval
   */
  async submitGrades(submission: Omit<GradeSubmission, 'id' | 'submittedAt' | 'status'>): Promise<string> {
    try {
      const submissionData: GradeSubmission = {
        ...submission,
        submittedAt: Timestamp.now(),
        status: 'pending'
      };

      const docRef = await addDoc(collection(db, this.collectionName), submissionData);
      
      // Send notification to admin
      await this.notifyAdmin(submission.schoolId, submission.teacherName, submission.className, submission.subject);
      
      return docRef.id;
    } catch (error) {
      console.error('Error submitting grades:', error);
      throw new Error('Failed to submit grades');
    }
  }

  /**
   * Get teacher's submissions
   */
  async getTeacherSubmissions(teacherId: string, schoolId: string): Promise<GradeSubmission[]> {
    try {
      const q = query(
        collection(db, this.collectionName),
        where('teacherId', '==', teacherId),
        where('schoolId', '==', schoolId),
        orderBy('submittedAt', 'desc')
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as GradeSubmission));
    } catch (error) {
      console.error('Error fetching teacher submissions:', error);
      throw new Error('Failed to fetch submissions');
    }
  }

  /**
   * Get pending submissions for admin
   */
  async getPendingSubmissions(schoolId: string): Promise<GradeSubmission[]> {
    try {
      const q = query(
        collection(db, this.collectionName),
        where('schoolId', '==', schoolId),
        where('status', '==', 'pending'),
        orderBy('submittedAt', 'desc')
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as GradeSubmission));
    } catch (error) {
      console.error('Error fetching pending submissions:', error);
      throw new Error('Failed to fetch pending submissions');
    }
  }

  /**
   * Get all submissions for admin (any status)
   */
  async getAllSubmissions(schoolId: string): Promise<GradeSubmission[]> {
    try {
      const q = query(
        collection(db, this.collectionName),
        where('schoolId', '==', schoolId),
        orderBy('submittedAt', 'desc')
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as GradeSubmission));
    } catch (error) {
      console.error('Error fetching all submissions:', error);
      throw new Error('Failed to fetch submissions');
    }
  }

  /**
   * Approve grade submission
   */
  async approveSubmission(submissionId: string, adminId: string): Promise<void> {
    try {
      const submissionRef = doc(db, this.collectionName, submissionId);
      
      await updateDoc(submissionRef, {
        status: 'approved',
        reviewedBy: adminId,
        reviewedAt: Timestamp.now()
      });

      // Get submission details to notify teacher
      const submissionDoc = await getDoc(submissionRef);
      if (submissionDoc.exists()) {
        const data = submissionDoc.data() as GradeSubmission;
        await this.notifyTeacher(
          data.teacherId,
          'approved',
          data.className,
          data.subject
        );
      }
    } catch (error) {
      console.error('Error approving submission:', error);
      throw new Error('Failed to approve submission');
    }
  }

  /**
   * Reject grade submission
   */
  async rejectSubmission(submissionId: string, adminId: string, reason: string): Promise<void> {
    try {
      const submissionRef = doc(db, this.collectionName, submissionId);
      
      await updateDoc(submissionRef, {
        status: 'rejected',
        reviewedBy: adminId,
        reviewedAt: Timestamp.now(),
        rejectionReason: reason
      });

      // Get submission details to notify teacher
      const submissionDoc = await getDoc(submissionRef);
      if (submissionDoc.exists()) {
        const data = submissionDoc.data() as GradeSubmission;
        await this.notifyTeacher(
          data.teacherId,
          'rejected',
          data.className,
          data.subject,
          reason
        );
      }
    } catch (error) {
      console.error('Error rejecting submission:', error);
      throw new Error('Failed to reject submission');
    }
  }

  /**
   * Get approved grades for a class
   */
  async getApprovedGrades(
    schoolId: string,
    classId: string,
    subject: string,
    academicTerm?: string
  ): Promise<GradeSubmission | null> {
    try {
      let q = query(
        collection(db, this.collectionName),
        where('schoolId', '==', schoolId),
        where('classId', '==', classId),
        where('subject', '==', subject),
        where('status', '==', 'approved'),
        orderBy('reviewedAt', 'desc')
      );

      if (academicTerm) {
        q = query(q, where('academicTerm', '==', academicTerm));
      }

      const snapshot = await getDocs(q);
      if (snapshot.empty) return null;

      return {
        id: snapshot.docs[0].id,
        ...snapshot.docs[0].data()
      } as GradeSubmission;
    } catch (error) {
      // Silently handle permission errors - expected when no approved grades exist yet
      if ((error as any)?.code === 'permission-denied') {
        console.log('ℹ️ No approved grades found (permission-denied is expected)');
      } else {
        console.error('Error fetching approved grades:', error);
      }
      return null;
    }
  }

  /**
   * Listen to pending submissions in real-time (for admin)
   */
  subscribeToPendingSubmissions(
    schoolId: string,
    callback: (submissions: GradeSubmission[]) => void
  ): () => void {
    const q = query(
      collection(db, this.collectionName),
      where('schoolId', '==', schoolId),
      where('status', '==', 'pending'),
      orderBy('submittedAt', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      const submissions = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as GradeSubmission));
      callback(submissions);
    });
  }

  /**
   * Listen to teacher submissions in real-time
   */
  subscribeToTeacherSubmissions(
    teacherId: string,
    schoolId: string,
    callback: (submissions: GradeSubmission[]) => void
  ): () => void {
    const q = query(
      collection(db, this.collectionName),
      where('teacherId', '==', teacherId),
      where('schoolId', '==', schoolId),
      orderBy('submittedAt', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      const submissions = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as GradeSubmission));
      callback(submissions);
    });
  }

  /**
   * Send notification to admin
   */
  private async notifyAdmin(schoolId: string, teacherName: string, className: string, subject: string): Promise<void> {
    try {
      // Find admin users for this school
      const usersQuery = query(
        collection(db, 'users'),
        where('schoolId', '==', schoolId),
        where('role', '==', 'admin')
      );

      const adminsSnapshot = await getDocs(usersQuery);
      
      // Create notification for each admin
      const notificationPromises = adminsSnapshot.docs.map(adminDoc => {
        return addDoc(collection(db, 'notifications'), {
          userId: adminDoc.id,
          type: 'grade_submission',
          title: 'New Grade Submission',
          message: `${teacherName} submitted grades for ${className} - ${subject}`,
          link: '/admin/submissions',
          isRead: false,
          createdAt: Timestamp.now()
        });
      });

      await Promise.all(notificationPromises);
    } catch (error) {
      console.error('Error notifying admin:', error);
    }
  }

  /**
   * Send notification to teacher
   */
  private async notifyTeacher(
    teacherId: string,
    status: 'approved' | 'rejected',
    className: string,
    subject: string,
    reason?: string
  ): Promise<void> {
    try {
      const title = status === 'approved' ? 'Grades Approved' : 'Grades Rejected';
      const message = status === 'approved'
        ? `Your grades for ${className} - ${subject} have been approved`
        : `Your grades for ${className} - ${subject} were rejected. Reason: ${reason}`;

      await addDoc(collection(db, 'notifications'), {
        userId: teacherId,
        type: status === 'approved' ? 'grade_approved' : 'grade_rejected',
        title,
        message,
        link: '/teacher/gradebook',
        isRead: false,
        createdAt: Timestamp.now(),
        data: { className, subject, reason }
      });
    } catch (error) {
      console.error('Error notifying teacher:', error);
    }
  }
}

export const gradeSubmissionService = new GradeSubmissionService();
