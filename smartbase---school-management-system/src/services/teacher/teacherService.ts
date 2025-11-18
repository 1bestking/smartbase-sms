import { 
  collection, 
  query, 
  where, 
  getDocs, 
  onSnapshot, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  Timestamp,
  orderBy,
  limit 
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import type { 
  TeacherAssignment, 
  GradeTemplate, 
  GradeSubmission,
  AttendanceSubmission,
  GradeStats,
  AttendanceRecord,
  AttendanceStats 
} from '../../types/teacher';

/**
 * Generate a unique ID (fallback if uuid package is not available)
 */
function generateUniqueId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export class TeacherService {
  
  /**
   * Get teacher's assigned classes and subjects with real-time updates
   */
  static subscribeToAssignments(
    teacherId: string, 
    schoolId: string, 
    callback: (assignments: TeacherAssignment[]) => void
  ) {
    const q = query(
      collection(db, 'teacherAssignments'),
      where('teacherId', '==', teacherId),
      where('schoolId', '==', schoolId),
      orderBy('createdAt', 'desc')
    );
    
    return onSnapshot(q, (snapshot) => {
      const assignments: TeacherAssignment[] = [];
      snapshot.forEach((doc) => {
        assignments.push({ id: doc.id, ...doc.data() } as TeacherAssignment);
      });
      callback(assignments);
    }, (error) => {
      console.error('Error subscribing to assignments:', error);
      callback([]);
    });
  }

  /**
   * Get available grade templates assigned to teacher
   */
  static subscribeToGradeTemplates(
    teacherId: string,
    schoolId: string,
    callback: (templates: GradeTemplate[]) => void
  ) {
    const q = query(
      collection(db, 'gradeTemplates'),
      where('schoolId', '==', schoolId),
      where('assignedTo', 'array-contains', teacherId),
      where('visibility', '==', 'visible'),
      where('isActive', '==', true),
      orderBy('createdAt', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      const templates: GradeTemplate[] = [];
      snapshot.forEach((doc) => {
        templates.push({ id: doc.id, ...doc.data() } as GradeTemplate);
      });
      callback(templates);
    }, (error) => {
      console.error('Error subscribing to grade templates:', error);
      callback([]);
    });
  }

  /**
   * Save grade submission as draft
   */
  static async saveGradeDraft(submission: Partial<GradeSubmission>): Promise<string> {
    try {
      const submissionId = submission.id || generateUniqueId();
      const docRef = doc(db, 'gradeSubmissions', submissionId);
      
      const data = {
        ...submission,
        id: submissionId,
        submissionId,
        status: 'draft',
        updatedAt: Timestamp.now(),
        createdAt: submission.createdAt || Timestamp.now(),
        version: (submission.version || 0) + 1
      };

      await setDoc(docRef, data, { merge: true });
      return submissionId;
    } catch (error) {
      console.error('Error saving grade draft:', error);
      throw error;
    }
  }

  /**
   * Submit grades to admin for review
   */
  static async submitGradesToAdmin(submissionId: string): Promise<void> {
    try {
      const docRef = doc(db, 'gradeSubmissions', submissionId);
      
      await updateDoc(docRef, {
        status: 'submitted',
        submittedAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      console.error('Error submitting grades to admin:', error);
      throw error;
    }
  }

  /**
   * Get teacher's grade submissions
   */
  static subscribeToGradeSubmissions(
    teacherId: string,
    schoolId: string,
    callback: (submissions: GradeSubmission[]) => void
  ) {
    const q = query(
      collection(db, 'gradeSubmissions'),
      where('teacherId', '==', teacherId),
      where('schoolId', '==', schoolId),
      orderBy('updatedAt', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      const submissions: GradeSubmission[] = [];
      snapshot.forEach((doc) => {
        submissions.push({ id: doc.id, ...doc.data() } as GradeSubmission);
      });
      callback(submissions);
    }, (error) => {
      console.error('Error subscribing to grade submissions:', error);
      callback([]);
    });
  }

  /**
   * Save attendance as draft
   */
  static async saveAttendanceDraft(attendance: Partial<AttendanceSubmission>): Promise<string> {
    try {
      const submissionId = attendance.id || generateUniqueId();
      const docRef = doc(db, 'attendanceSubmissions', submissionId);
      
      const data = {
        ...attendance,
        id: submissionId,
        submissionId,
        status: 'draft',
        updatedAt: Timestamp.now(),
        createdAt: attendance.createdAt || Timestamp.now()
      };

      await setDoc(docRef, data, { merge: true });
      return submissionId;
    } catch (error) {
      console.error('Error saving attendance draft:', error);
      throw error;
    }
  }

  /**
   * Submit attendance to admin
   */
  static async submitAttendanceToAdmin(submissionId: string): Promise<void> {
    try {
      const docRef = doc(db, 'attendanceSubmissions', submissionId);
      
      await updateDoc(docRef, {
        status: 'submitted',
        submittedAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      console.error('Error submitting attendance to admin:', error);
      throw error;
    }
  }

  /**
   * Calculate grade statistics
   */
  static calculateGradeStats(grades: any[]): GradeStats {
    const validGrades = grades.filter(g => g.totalScore !== null && !isNaN(g.totalScore));
    const totalStudents = grades.length;
    const submitted = validGrades.length;
    const absent = totalStudents - submitted;

    if (submitted === 0) {
      return {
        totalStudents,
        submitted: 0,
        absent: totalStudents,
        averageScore: 0,
        highestScore: 0,
        lowestScore: 0,
        passPercentage: 0
      };
    }

    const scores = validGrades.map(g => g.totalScore);
    const averageScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    const highestScore = Math.max(...scores);
    const lowestScore = Math.min(...scores);
    
    // Assuming passing score is 40%
    const passingScore = 40;
    const passedCount = validGrades.filter(g => g.percentage >= passingScore).length;
    const passPercentage = (passedCount / submitted) * 100;

    return {
      totalStudents,
      submitted,
      absent,
      averageScore: Math.round(averageScore * 100) / 100,
      highestScore,
      lowestScore,
      passPercentage: Math.round(passPercentage * 100) / 100
    };
  }

  /**
   * Calculate attendance statistics
   */
  static calculateAttendanceStats(attendance: AttendanceRecord[]): AttendanceStats {
    const totalStudents = attendance.length;
    const present = attendance.filter(a => a.status === 'present').length;
    const absent = attendance.filter(a => a.status === 'absent').length;
    const late = attendance.filter(a => a.status === 'late').length;
    const excused = attendance.filter(a => a.status === 'excused').length;
    const attendanceRate = totalStudents > 0 
      ? ((present + late) / totalStudents) * 100 
      : 0;

    return {
      totalStudents,
      present,
      absent,
      late,
      excused,
      attendanceRate: Math.round(attendanceRate * 100) / 100
    };
  }

  /**
   * Get assignments for a specific class and subject
   */
  static async getAssignments(
    teacherId: string,
    classId: string,
    subjectId: string
  ): Promise<any[]> {
    try {
      const q = query(
        collection(db, 'assignments'),
        where('teacherId', '==', teacherId),
        where('classId', '==', classId),
        where('subjectId', '==', subjectId),
        orderBy('createdAt', 'desc')
      );

      const snapshot = await getDocs(q);
      const assignments: any[] = [];
      snapshot.forEach((doc) => {
        assignments.push({ id: doc.id, ...doc.data() });
      });
      return assignments;
    } catch (error) {
      console.error('Error fetching assignments:', error);
      return [];
    }
  }

  /**
   * Create a new assignment
   */
  static async createAssignment(assignment: Partial<any>): Promise<string> {
    try {
      const assignmentId = generateUniqueId();
      const docRef = doc(db, 'assignments', assignmentId);
      
      const data = {
        ...assignment,
        id: assignmentId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await setDoc(docRef, data);
      return assignmentId;
    } catch (error) {
      console.error('Error creating assignment:', error);
      throw error;
    }
  }

  /**
   * Update an existing assignment
   */
  static async updateAssignment(assignmentId: string, data: Partial<any>): Promise<void> {
    try {
      const docRef = doc(db, 'assignments', assignmentId);
      
      await updateDoc(docRef, {
        ...data,
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error updating assignment:', error);
      throw error;
    }
  }

  /**
   * Delete an assignment
   */
  static async deleteAssignment(assignmentId: string): Promise<void> {
    try {
      const docRef = doc(db, 'assignments', assignmentId);
      await deleteDoc(docRef);
    } catch (error) {
      console.error('Error deleting assignment:', error);
      throw error;
    }
  }

  /**
   * Get announcements for a teacher
   */
  static async getAnnouncements(
    teacherId: string,
    schoolId: string
  ): Promise<any[]> {
    try {
      const q = query(
        collection(db, 'announcements'),
        where('teacherId', '==', teacherId),
        where('schoolId', '==', schoolId),
        orderBy('createdAt', 'desc'),
        limit(50)
      );

      const snapshot = await getDocs(q);
      const announcements: any[] = [];
      snapshot.forEach((doc) => {
        announcements.push({ id: doc.id, ...doc.data() });
      });
      return announcements;
    } catch (error) {
      console.error('Error fetching announcements:', error);
      return [];
    }
  }

  /**
   * Get messages for a teacher
   */
  static async getMessages(
    teacherId: string,
    schoolId: string
  ): Promise<any[]> {
    try {
      const q = query(
        collection(db, 'messages'),
        where('senderId', '==', teacherId),
        where('schoolId', '==', schoolId),
        orderBy('sentAt', 'desc'),
        limit(50)
      );

      const snapshot = await getDocs(q);
      const messages: any[] = [];
      snapshot.forEach((doc) => {
        messages.push({ id: doc.id, ...doc.data() });
      });
      return messages;
    } catch (error) {
      console.error('Error fetching messages:', error);
      return [];
    }
  }

  /**
   * Send an announcement
   */
  static async sendAnnouncement(announcement: Partial<any>): Promise<string> {
    try {
      const announcementId = generateUniqueId();
      const docRef = doc(db, 'announcements', announcementId);
      
      const data = {
        ...announcement,
        id: announcementId,
        createdAt: new Date().toISOString(),
        publishedAt: announcement.scheduleDate ? null : new Date().toISOString()
      };

      await setDoc(docRef, data);
      return announcementId;
    } catch (error) {
      console.error('Error sending announcement:', error);
      throw error;
    }
  }

  /**
   * Send a message
   */
  static async sendMessage(message: Partial<any>): Promise<string> {
    try {
      const messageId = generateUniqueId();
      const docRef = doc(db, 'messages', messageId);
      
      const data = {
        ...message,
        id: messageId,
        sentAt: new Date().toISOString(),
        status: 'sent'
      };

      await setDoc(docRef, data);
      return messageId;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  /**
   * Get analytics data
   */
  static async getAnalytics(
    teacherId: string,
    schoolId: string,
    reportType: string,
    startDate: string,
    endDate: string
  ): Promise<any> {
    try {
      // This would typically aggregate data from multiple collections
      // For now, returning mock data structure
      return {
        reportType,
        dateRange: { startDate, endDate },
        data: {}
      };
    } catch (error) {
      console.error('Error fetching analytics:', error);
      return null;
    }
  }
}
