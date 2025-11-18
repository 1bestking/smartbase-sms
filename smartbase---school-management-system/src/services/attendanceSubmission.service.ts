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

export interface AttendanceRecord {
  studentId: string;
  studentName: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  remarks?: string;
}

export interface AttendanceSubmission {
  id?: string;
  teacherId: string;
  teacherName: string;
  schoolId: string;
  classId: string;
  className: string;
  grade: number;
  section: string;
  subject: string;
  date: string; // YYYY-MM-DD format
  attendanceRecords: AttendanceRecord[];
  submittedAt: Date | Timestamp;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewedAt?: Date | Timestamp;
  rejectionReason?: string;
}

class AttendanceSubmissionService {
  private collectionName = 'attendanceSubmissions';

  /**
   * Submit attendance for approval
   */
  async submitAttendance(submission: Omit<AttendanceSubmission, 'id' | 'submittedAt' | 'status'>): Promise<string> {
    try {
      const submissionData: AttendanceSubmission = {
        ...submission,
        submittedAt: Timestamp.now(),
        status: 'pending'
      };

      const docRef = await addDoc(collection(db, this.collectionName), submissionData);
      
      // Send notification to admin
      await this.notifyAdmin(submission.schoolId, submission.teacherName, submission.className, submission.date);
      
      return docRef.id;
    } catch (error) {
      console.error('Error submitting attendance:', error);
      throw new Error('Failed to submit attendance');
    }
  }

  /**
   * Get teacher's submissions
   */
  async getTeacherSubmissions(teacherId: string, schoolId: string): Promise<AttendanceSubmission[]> {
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
      } as AttendanceSubmission));
    } catch (error) {
      console.error('Error fetching teacher submissions:', error);
      throw new Error('Failed to fetch submissions');
    }
  }

  /**
   * Get pending submissions for admin
   */
  async getPendingSubmissions(schoolId: string): Promise<AttendanceSubmission[]> {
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
      } as AttendanceSubmission));
    } catch (error) {
      console.error('Error fetching pending submissions:', error);
      throw new Error('Failed to fetch pending submissions');
    }
  }

  /**
   * Get all submissions for admin (any status)
   */
  async getAllSubmissions(schoolId: string): Promise<AttendanceSubmission[]> {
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
      } as AttendanceSubmission));
    } catch (error) {
      console.error('Error fetching all submissions:', error);
      throw new Error('Failed to fetch submissions');
    }
  }

  /**
   * Approve attendance submission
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
        const data = submissionDoc.data() as AttendanceSubmission;
        await this.notifyTeacher(
          data.teacherId,
          'approved',
          data.className,
          data.date
        );
      }
    } catch (error) {
      console.error('Error approving submission:', error);
      throw new Error('Failed to approve submission');
    }
  }

  /**
   * Reject attendance submission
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
        const data = submissionDoc.data() as AttendanceSubmission;
        await this.notifyTeacher(
          data.teacherId,
          'rejected',
          data.className,
          data.date,
          reason
        );
      }
    } catch (error) {
      console.error('Error rejecting submission:', error);
      throw new Error('Failed to reject submission');
    }
  }

  /**
   * Get approved attendance for a class and date
   */
  async getApprovedAttendance(
    schoolId: string,
    classId: string,
    date: string
  ): Promise<AttendanceSubmission | null> {
    try {
      const q = query(
        collection(db, this.collectionName),
        where('schoolId', '==', schoolId),
        where('classId', '==', classId),
        where('date', '==', date),
        where('status', '==', 'approved'),
        orderBy('reviewedAt', 'desc')
      );

      const snapshot = await getDocs(q);
      if (snapshot.empty) return null;

      return {
        id: snapshot.docs[0].id,
        ...snapshot.docs[0].data()
      } as AttendanceSubmission;
    } catch (error) {
      console.error('Error fetching approved attendance:', error);
      return null;
    }
  }

  /**
   * Listen to pending submissions in real-time (for admin)
   */
  subscribeToPendingSubmissions(
    schoolId: string,
    callback: (submissions: AttendanceSubmission[]) => void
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
      } as AttendanceSubmission));
      callback(submissions);
    });
  }

  /**
   * Listen to teacher submissions in real-time
   */
  subscribeToTeacherSubmissions(
    teacherId: string,
    schoolId: string,
    callback: (submissions: AttendanceSubmission[]) => void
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
      } as AttendanceSubmission));
      callback(submissions);
    });
  }

  /**
   * Send notification to admin
   */
  private async notifyAdmin(schoolId: string, teacherName: string, className: string, date: string): Promise<void> {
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
          type: 'attendance_submission',
          title: 'New Attendance Submission',
          message: `${teacherName} submitted attendance for ${className} on ${date}`,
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
    date: string,
    reason?: string
  ): Promise<void> {
    try {
      const title = status === 'approved' ? 'Attendance Approved' : 'Attendance Rejected';
      const message = status === 'approved'
        ? `Your attendance for ${className} on ${date} has been approved`
        : `Your attendance for ${className} on ${date} was rejected. Reason: ${reason}`;

      await addDoc(collection(db, 'notifications'), {
        userId: teacherId,
        type: status === 'approved' ? 'attendance_approved' : 'attendance_rejected',
        title,
        message,
        link: '/teacher/attendance',
        isRead: false,
        createdAt: Timestamp.now(),
        data: { className, date, reason }
      });
    } catch (error) {
      console.error('Error notifying teacher:', error);
    }
  }
}

export const attendanceSubmissionService = new AttendanceSubmissionService();
