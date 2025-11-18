import { Timestamp } from 'firebase/firestore';

export interface TeacherProfile {
  uid: string;
  uniqueId: string;
  schoolId: string;
  adminId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'teacher';
  avatar?: string;
  employeeId?: string;
  isActive: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface TeacherAssignment {
  id: string;
  teacherId: string;
  teacherName: string;
  schoolId: string;
  adminId: string;
  classId: string;
  className: string;
  grade: number;
  section: string;
  subjects: SubjectAssignment[];
  students: StudentInfo[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
  assignedBy: string;
  academicYear: string;
  term: string;
}

export interface SubjectAssignment {
  subjectId: string;
  subjectName: string;
  gradeTemplateId?: string;
  attendanceTemplateId?: string;
  isActive: boolean;
}

export interface StudentInfo {
  studentId: string;
  studentName: string;
  rollNumber: string;
  avatar?: string;
}

export interface GradeTemplate {
  id: string;
  schoolId: string;
  adminId: string;
  createdBy: string;
  createdByName: string;
  name: string;
  description: string;
  format: 'CSG' | 'CGS' | 'Excel';
  columns: TemplateColumn[];
  gradingScale: GradingScale;
  assignedTo: string[];
  assignedClasses: string[];
  assignedSubjects: string[];
  visibility: 'visible' | 'blocked';
  isActive: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  version: number;
}

export interface TemplateColumn {
  id: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'date';
  required: boolean;
  validation?: {
    min?: number;
    max?: number;
    options?: string[];
  };
}

export interface GradingScale {
  type: 'percentage' | 'points' | 'letter';
  maxScore: number;
  passingScore: number;
  grades?: Array<{
    min: number;
    max: number;
    grade: string;
    gpa?: number;
  }>;
}

export interface GradeSubmission {
  id: string;
  submissionId: string;
  teacherId: string;
  teacherName: string;
  adminId: string;
  schoolId: string;
  classId: string;
  className: string;
  grade: number;
  subject: string;
  section: string;
  templateId: string;
  templateName: string;
  format: 'CSG' | 'CGS' | 'Excel';
  academicYear: string;
  term: string;
  examType: string;
  grades: StudentGrade[];
  stats: GradeStats;
  status: 'draft' | 'submitted' | 'approved' | 'rejected' | 'published';
  createdAt: Timestamp;
  updatedAt: Timestamp;
  submittedAt?: Timestamp;
  reviewedAt?: Timestamp;
  publishedAt?: Timestamp;
  reviewedBy?: string;
  reviewerName?: string;
  reviewNotes?: string;
  rejectionReason?: string;
  version: number;
  previousVersionId?: string;
}

export interface StudentGrade {
  studentId: string;
  studentName: string;
  rollNumber: string;
  scores: Record<string, any>;
  totalScore: number;
  percentage: number;
  grade?: string;
  remarks?: string;
}

export interface GradeStats {
  totalStudents: number;
  submitted: number;
  absent: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  passPercentage: number;
}

export interface AttendanceSubmission {
  id: string;
  submissionId: string;
  teacherId: string;
  teacherName: string;
  adminId: string;
  schoolId: string;
  classId: string;
  className: string;
  grade: number;
  subject: string;
  section: string;
  date: string;
  dayOfWeek: string;
  period: string;
  attendance: AttendanceRecord[];
  stats: AttendanceStats;
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  createdAt: Timestamp;
  updatedAt: Timestamp;
  submittedAt?: Timestamp;
  reviewedAt?: Timestamp;
  reviewedBy?: string;
  reviewNotes?: string;
}

export interface AttendanceRecord {
  studentId: string;
  studentName: string;
  rollNumber: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  remarks?: string;
  timeMarked?: Timestamp;
}

export interface AttendanceStats {
  totalStudents: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  attendanceRate: number;
}

export interface Assignment {
  id?: string;
  teacherId: string;
  teacherName: string;
  schoolId: string;
  classId: string;
  className: string;
  grade: number;
  subject: string;
  subjectId: string;
  title: string;
  description: string;
  type: 'homework' | 'project' | 'quiz' | 'exam';
  instructions: string;
  dueDate: string;
  maxScore: number;
  attachments: string[];
  status: 'draft' | 'active' | 'closed';
  createdAt: string;
  updatedAt?: string;
  students?: AssignmentStudent[];
}

export interface AssignmentStudent {
  studentId: string;
  studentName: string;
  rollNumber: string;
  status: 'pending' | 'submitted' | 'graded' | 'late';
  submittedAt: string | null;
  score: number | null;
  feedback: string;
  attachments?: string[];
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  submittedAt: string;
  content: string;
  attachments: string[];
  score: number | null;
  feedback: string;
  status: 'pending' | 'graded';
  gradedAt?: string;
  gradedBy?: string;
}

export interface Announcement {
  id?: string;
  teacherId: string;
  teacherName: string;
  schoolId: string;
  classId?: string;
  className?: string;
  title: string;
  content: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  recipients: 'class' | 'subject' | 'individual' | 'school';
  recipientIds?: string[];
  sendToParents: boolean;
  status: 'draft' | 'scheduled' | 'published' | 'archived';
  createdAt: string;
  publishedAt?: string;
  scheduleDate?: string;
  views: number;
  reactions: Record<string, number>;
  attachments?: string[];
}

export interface Message {
  id?: string;
  senderId: string;
  senderName: string;
  senderRole: 'teacher' | 'student' | 'parent' | 'admin';
  recipientIds: string[];
  recipientType: 'student' | 'parent' | 'teacher';
  schoolId: string;
  subject: string;
  content: string;
  sentAt: string;
  read: boolean;
  readAt?: string;
  status: 'draft' | 'sent' | 'delivered' | 'failed';
  attachments?: string[];
  threadId?: string;
  replyTo?: string;
}
