import React from 'react';

export type UserRole = 'student' | 'parent' | 'teacher' | 'admin' | 'regOperator' | 'superAdmin' | 'staff';

export interface UserDocument {
  name: string;
  url: string;
  category: string;
}

export interface User {
  id: string;
  uid?: string; // Firebase Auth UID (alias for id)
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  role: UserRole;
  status: 'Active' | 'Inactive' | 'Blocked';
  lastLogin: string;
  avatar: string;
  photoFile?: File; // For uploading profile picture
  gender?: 'Male' | 'Female';
  grade?: number;
  age?: number;
  documents?: UserDocument[];
  address?: string;
  phoneNumber?: string;
  schoolId?: string;

  // Student specific
  previousSchool?: string;
  dateOfBirth?: string;
  additionalInfo?: string;

  // Teacher specific
  subjects?: string[]; // Permanently assigned subjects
  gradesAssigned?: number[]; // Permanently assigned classes/grades
  degree?: string;
  experience?: number;
  yearsOfService?: number;
  salary?: number; // Monthly salary amount
  salaryFrequency?: 'monthly' | 'biweekly' | 'weekly'; // Payment frequency
  bankAccount?: string; // Bank account for salary deposits
  paymentHistory?: TeacherPayment[]; // Salary payment history
  
  // Staff specific
  jobTitle?: string;
  credentials?: string | string[]; // Can be single string or array of credentials

  // Parent specific
  occupation?: string;
  workplace?: string;
  relationship?: string; // Relationship to child (Mother, Father, Guardian, etc.)
  linkedStudentId?: string; // For single child (backward compatibility)
  childrenIds?: string[]; // Array of student IDs for parents with multiple children

  // RegOperator specific
  loginId?: string; // Unique login identifier for registration operator
  password?: string;
  operatorPermissions?: string[]; // Specific permissions for this operator
}

export interface Student extends User {
  role: 'student';
  performanceStatus: 'Excelling' | 'On Track' | 'Needs Attention' | 'At Risk';
  grades: { assignment: number; midterm: number; final: number };
  overall: number;
}

export interface Teacher extends User {
  role: 'teacher';
  yearsOfService: number;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  scheduledFor?: string; // ISO timestamp for scheduled announcements
  status?: 'draft' | 'scheduled' | 'published' | 'cancelled';
  targetType?: 'roles' | 'fee-based' | 'custom';
  targetRoles?: string[];
  targetGrades?: number[] | 'all';
  targetFeeId?: string; // ID of fee that students owe
  targetFeeName?: string; // Name of fee for display
  targetStudentIds?: string[]; // Specific student IDs (for fee-based or custom)
  createdBy?: string;
  createdByName?: string;
  publishedAt?: string; // Actual publish timestamp
  schoolId?: string;
}

export interface School {
  id: string;
  name: string;
  principal: string;
  studentCount: number;
  teacherCount: number;
  status: 'Active' | 'Inactive' | 'Blocked';
  logo: string;
  address: string;
  contactNumber: string;
  dateFounded: string;
  motto: string;
  proprietor: string;
  foundation?: string;
  documents?: {
    accreditation: File | null;
    registration: File | null;
  }
}

export interface SchoolProfile {
  name: string;
  motto: string;
  address: string;
  contactNumber: string;
  email: string;
  website: string;
  mission: string;
  vision: string;
  history: string;
  principal: {
    name: string;
    avatar: string;
    message: string;
  };
}

export interface Candidate {
  id: string;
  name: string;
  avatar: string;
  partyName: string;
  bio?: string;
  manifesto?: string;
  voteCount?: number; // Real-time vote count
}

export interface ElectionPosition {
  title: string;
  candidates: Candidate[];
  allowMultipleVotes?: boolean; // Can vote for multiple candidates in this position
  maxVotes?: number; // Max number of candidates to vote for
}

export interface Party {
  name: string;
  slogan: string;
  logo?: string;
  color?: string;
  totalVotes?: number; // Aggregate votes for party
}

export interface DetailedVote {
  id: string; // Unique vote ID
  studentId: string;
  studentName: string; // For admin audit (anonymized in public view)
  studentIdNumber: string; // Student ID number
  votes: {
    positionTitle: string;
    candidateId: string;
    candidateName: string;
    partyName: string;
  }[];
  timestamp: string;
  ipAddress?: string; // For fraud detection
  verified: boolean; // Verification status
  schoolId: string;
}

export interface VoteVerification {
  studentId: string;
  studentIdNumber: string;
  electionId: string;
  timestamp: string;
  voteId: string;
  verified: boolean;
}

export interface Election {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  status: 'Upcoming' | 'Ongoing' | 'Closed';
  votedStudentIds: string[]; // Array of student IDs who have voted
  votes: DetailedVote[]; // Detailed voting records
  parties: Party[];
  positions: ElectionPosition[];
  resultsReleased: boolean;
  schoolId: string;
  createdBy: string; // Admin ID
  createdAt: string;
  updatedAt: string;
  totalVoters: number; // Total eligible voters
  totalVotes: number; // Total votes cast
  allowRevote?: boolean; // Allow students to change vote
  requireVerification?: boolean; // Require admin verification
}

export interface Question {
  question: string;
  options: string[];
  correctAnswer: string;
}

export interface Quiz {
  title: string;
  subject: string;
  questions: Question[];
}

export interface LeaderboardUser {
  rank: number;
  name: string;
  avatar: string;
  score: number;
  isCurrentUser?: boolean;
}

export interface AnalyticsData {
  performanceBySubject: { subject: string; score: number }[];
  skillsBreakdown: { skill: string; value: number }[];
  progressOverTime: { month: string; score: number }[];
}

export interface Grade {
  subject: string;
  assignment: number;
  midterm: number;
  final: number;
  overall: number;
  letter: string;
  gpa: number;
}

export interface Assignment {
  id: string;
  title: string;
  subject: string;
  dueDate: string;
  status: 'Graded' | 'Submitted' | 'Pending';
  grade?: number;
  feedback?: string;
}

export interface SchoolStats {
  totalStudents: number;
  totalTeachers: number;
  attendanceRate: number;
  averageGpa: number;
}

export interface EnrollmentData {
  year: string;
  students: number;
}

export interface PerformanceDistribution {
  tier: string;
  count: number;
}

export interface AdminRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  type: 'deletion' | 'edit';
  targetId: string;
  targetType: 'user' | 'payment' | 'school';
  targetDescription: string;
  status: 'pending' | 'approved' | 'rejected';
  timestamp: string;
  changes?: {
    before: { [key: string]: any };
    after: { [key: string]: any };
  };
}

export interface PaymentRecord {
  id: string;
  studentId: string;
  payerId: string;
  payerName: string;
  time: string;
  title: string;
  amount: number;
  method: 'Card' | 'Cash' | 'Transfer';
}

export interface TeacherPayment {
  id: string;
  teacherId: string;
  teacherName: string;
  amount: number;
  paymentDate: string;
  paymentMonth: string; // e.g., "January 2025"
  method: 'Bank Transfer' | 'Cash' | 'Check';
  status: 'Paid' | 'Pending' | 'Failed';
  paidBy: string; // Admin who processed the payment
  paidById: string;
  notes?: string;
  receiptUrl?: string;
}

export interface FeeDefinition {
  id: string;
  title: string;
  description: string;
  amount: number;
  applicableGrades: 'all' | number[];
}

export interface Participant {
  id: string;
  name: string;
  avatar: string;
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  type: 'class' | 'parent-teacher' | 'direct';
  description?: string;
  participants: Participant[];
  messages: Message[];
}

export interface CalendarEvent {
  id: string;
  title: string;
  day: string;
  startTime: string;
  endTime: string;
  location: string;
  color: 'primary' | 'emerald' | 'amber' | 'rose' | 'indigo';
}

export interface Resource {
  id: string;
  title: string;
  subject: string;
  type: 'file' | 'link';
  url: string;
  uploadedBy: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface MultiplayerQuizPlayer {
  id: string;
  name: string;
  avatar: string;
  score: number;
  isCurrentUser?: boolean;
}

export interface MultiplayerQuizState {
  status: 'lobby' | 'playing' | 'results';
  players: MultiplayerQuizPlayer[];
  currentQuestionIndex: number;
  timer: number;
  questions: Question[];
}

export interface PersonalTask {
  id: string;
  text: string;
  completed: boolean;
}

export interface StudentAttendanceRecord {
  date: string;
  records: {
    subject: string;
    status: 'Present' | 'Late' | 'Absent';
  }[];
}

export interface SubjectAttendance {
  subject: string;
  present: number;
  total: number;
}

export interface GradeSubmission {
  id: string;
  studentId: string;
  studentName: string;
  studentAvatar: string;
  assignmentTitle: string;
  submissionDate: string;
  status: 'Pending' | 'Graded';
  grade?: number;
  feedback?: string;
}

export interface Goal {
  id: string;
  title: string;
  subject: string;
  targetGrade: number;
  currentGrade: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  earned: boolean;
}

export interface Fee {
  id: string;
  description: string;
  amount: number;
  dueDate: string;
  status: 'Paid' | 'Due' | 'Overdue';
}

export interface Payment {
  id: string;
  date: string;
  amount: number;
  method: string;
  status: 'Completed' | 'Pending';
}

// Grade Sheet System Types
export interface GradeSheetTemplate {
  id: string;
  name: string;
  schoolId: string;
  academicTerm: string;
  academicYear: string;
  structure: GradeSheetStructure;
  backgroundImageUrl?: string;
  logoUrl?: string;
  motto?: string;
  signaturePlaceholders: SignaturePlaceholder[];
  createdAt: string;
  createdBy: string;
  isActive: boolean;
  customization?: GradeSheetCustomization; // Enhanced customization options
}

// Admin Customization Options
export interface GradeSheetCustomization {
  visual: VisualCustomization;
  layout: LayoutCustomization;
  grading: GradingCustomization;
  branding: BrandingCustomization;
}

export interface VisualCustomization {
  // Colors
  primaryColor: string;
  secondaryColor: string;
  headerBackgroundColor: string;
  tableHeaderColor: string;
  tableBorderColor: string;
  
  // Fonts
  headerFont: string;
  bodyFont: string;
  fontSize: {
    header: number;
    body: number;
    table: number;
  };
  
  // Images
  logoPosition: 'left' | 'center' | 'right' | 'custom';
  logoSize: { width: number; height: number };
  logoCustomPosition?: { x: number; y: number };
  
  additionalImages: AdditionalImage[];
  watermark?: {
    text: string;
    opacity: number;
    rotation: number;
    fontSize: number;
  };
}

export interface AdditionalImage {
  id: string;
  url: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  zIndex: number;
}

export interface LayoutCustomization {
  // Page settings
  pageSize: 'A4' | 'Letter' | 'Legal';
  orientation: 'portrait' | 'landscape';
  margins: { top: number; right: number; bottom: number; left: number };
  
  // Header
  headerHeight: number;
  showSchoolName: boolean;
  showLogo: boolean;
  showMotto: boolean;
  headerAlignment: 'left' | 'center' | 'right';
  
  // Body
  tableStyle: 'bordered' | 'striped' | 'minimal' | 'modern';
  showGridLines: boolean;
  rowHeight: number;
  
  // Footer
  footerHeight: number;
  footerContent: string;
  showPageNumbers: boolean;
  showQRCode: boolean;
  qrCodePosition: 'left' | 'center' | 'right';
}

export interface GradingCustomization {
  // Calculation method
  calculationMethod: 'weighted' | 'average' | 'custom' | 'visual';
  customFormula?: string; // e.g., "(period1 * 0.2) + (period2 * 0.3) + (exam * 0.5)"
  visualFormula?: VisualFormula; // NEW: Visual formula builder
  
  // Grade letters
  gradeScale: GradeScaleEntry[];
  
  // Rounding
  roundingMethod: 'up' | 'down' | 'nearest';
  decimalPlaces: number;
  
  // Display options
  showNumericGrade: boolean;
  showLetterGrade: boolean;
  showGPA: boolean;
  showPercentage: boolean;
  showRank: boolean;
  
  // Pass/Fail criteria
  passingScore: number;
  honorRollScore: number;
  
  // Average calculation
  averageMethod: 'arithmetic' | 'weighted' | 'median' | 'custom';
  includeAllSubjects: boolean;
  excludedSubjects?: string[];
}

export interface GradeScaleEntry {
  minScore: number;
  maxScore: number;
  letterGrade: string;
  gpa: number;
  description: string;
  color?: string;
}

export interface BrandingCustomization {
  schoolName: string;
  schoolNameStyle: {
    fontSize: number;
    color: string;
    fontWeight: 'normal' | 'bold' | 'bolder';
    fontStyle: 'normal' | 'italic';
  };
  
  motto: string;
  mottoStyle: {
    fontSize: number;
    color: string;
    fontStyle: 'normal' | 'italic';
  };
  
  additionalText: CustomTextField[];
  
  // Security features
  includeHologram: boolean;
  includeSecurityStrip: boolean;
  securityStripText: string;
}

export interface CustomTextField {
  id: string;
  text: string;
  position: { x: number; y: number };
  style: {
    fontSize: number;
    color: string;
    fontWeight: 'normal' | 'bold' | 'bolder';
    fontStyle: 'normal' | 'italic';
    alignment: 'left' | 'center' | 'right';
  };
}

// Visual Formula Builder Types
export interface VisualFormula {
  steps: FormulaStep[];
  description: string;
}

export interface FormulaStep {
  id: string;
  type: 'group' | 'operation' | 'component';
  operation?: 'add' | 'subtract' | 'multiply' | 'divide' | 'average';
  components?: string[]; // Period/component IDs
  leftOperand?: FormulaStep;
  rightOperand?: FormulaStep;
  value?: number; // For constant values
  description?: string;
}

// Example: ((P1+P2+P3)/3 + Exam)/2
// Step 1: Group(P1, P2, P3) -> Add
// Step 2: Result from Step 1 / 3
// Step 3: Result from Step 2 + Exam
// Step 4: Result from Step 3 / 2

// Master Grade Sheet Dynamic Structure
export interface MasterGradeSheetStructure {
  id: string;
  name: string;
  description: string;
  columns: GradeColumn[];
  calculationFormula: VisualFormula;
  createdBy: string;
  createdAt: string;
  isActive: boolean;
}

export interface GradeColumn {
  id: string;
  name: string; // e.g., "Quiz 1", "Assignment 1", "Midterm Exam"
  type: 'quiz' | 'assignment' | 'test' | 'exam' | 'project' | 'participation' | 'custom';
  weight?: number; // Optional weight
  maxScore: number;
  order: number;
  isRequired: boolean;
  category?: string; // Group columns (e.g., "Quizzes", "Exams")
}

export interface GradeSheetStructure {
  periods: GradePeriod[];
  subjects: string[];
  includeTotal: boolean;
  includeAverage: boolean;
  includeFinalGrade: boolean;
  includeRemarks: boolean;
  includeAttendance: boolean;
}

export interface GradePeriod {
  id: string;
  name: string; // e.g., "1st Period", "2nd Period", "Midterm", "Final Exam"
  weight: number; // percentage weight for final grade calculation
  order: number;
}

export interface SignaturePlaceholder {
  id: string;
  title: string; // e.g., "Principal", "Class Teacher", "Registrar"
  position: { x: number; y: number };
}

export interface MasterGradeSheet {
  id: string;
  templateId: string;
  classId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
  academicTerm: string;
  academicYear: string;
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  grades: StudentGradeEntry[];
  submittedAt?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
  createdAt: string;
}

export interface StudentGradeEntry {
  studentId: string;
  studentName: string;
  scores: { [periodId: string]: number }; // periodId -> score
  attendance?: number;
  remarks?: string;
}

export interface PublishedGradeSheet {
  id: string;
  studentId: string;
  studentName: string;
  templateId: string;
  academicTerm: string;
  academicYear: string;
  gradeData: {
    subjects: SubjectGrade[];
    totalScore: number;
    averageScore: number;
    finalGrade: string;
    overallRemarks: string;
    attendance?: AttendanceData;
  };
  verificationPin: string;
  verificationQRCode: string;
  digitalSignature: string;
  publishedAt: string;
  publishedBy: string;
  pdfUrl?: string;
  
  // Security & Expiry
  expiresAt?: string; // Grade sheet expiration date (default: 1 year from published)
  isRevoked: boolean; // Admin can revoke if grade sheet is incorrect/compromised
  revokedAt?: string;
  revokedBy?: string;
  revokedReason?: string;
  
  // Tracking & Analytics
  verificationCount?: number; // How many times this grade sheet has been verified
  lastVerifiedAt?: string;
  downloadCount?: number;
  lastDownloadedAt?: string;
}

export interface SubjectGrade {
  subjectId: string;
  subjectName: string;
  periodScores: { [periodId: string]: number };
  total: number;
  average: number;
  grade: string;
  remarks?: string;
}

export interface AttendanceData {
  totalDays: number;
  daysPresent: number;
  daysAbsent: number;
  percentagePresent: number;
}

export interface GradeVerificationRequest {
  studentId: string;
  gradeSheetId: string;
  pin: string;
  requestedAt: string;
  ipAddress?: string;
}

export interface TamperDetectionResult {
  isAuthentic: boolean;
  qrCodeValid: boolean;
  signatureValid: boolean;
  modifications: string[];
  originalGradeSheet?: PublishedGradeSheet;
  confidence: number; // 0-100
}

// Class and Grade Management System Types
export interface ClassGrade {
  id: string;
  name: string; // "Grade 7", "Grade 8", etc.
  gradeLevel: number; // 7, 8, 9, 10
  section?: string; // Optional: "A", "B", "C" for multiple sections per grade
  schoolId: string;
  academicYear: string;
  studentIds: string[]; // Array of student IDs enrolled in this class
  teacherIds: string[]; // Array of teacher IDs assigned to this class
  capacity?: number; // Maximum number of students
  roomNumber?: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface TeacherClassAssignment {
  id: string;
  teacherId: string;
  teacherName: string;
  classId: string; // Reference to ClassGrade
  className: string; // "Grade 7", "Grade 8 Section A"
  gradeLevel: number;
  subjects: string[]; // Subjects this teacher teaches to this class (e.g., ["Mathematics", "Physics"])
  schoolId: string;
  academicYear: string;
  isActive: boolean;
  assignedAt: string;
  assignedBy: string; // Admin who made the assignment
  createdAt: string;
}

export interface Subject {
  id: string;
  name: string; // "Mathematics", "English", "Science"
  code: string; // "MATH", "ENG", "SCI"
  description?: string;
  category?: string; // "Core", "Elective", "Language"
  schoolId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ClassStudent {
  studentId: string;
  studentName: string;
  classId: string;
  className: string;
  gradeLevel: number;
  enrolledAt: string;
  status: 'active' | 'transferred' | 'graduated' | 'withdrawn';
}

// Attendance Management System Types
export type AttendanceStatus = 'Present' | 'Absent' | 'Late' | 'Excused';

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  date: string;
  period?: string; // e.g., "Period 1", "Morning", "Afternoon"
  status: AttendanceStatus;
  markedBy: string; // teacher ID
  markedAt: string;
  notes?: string;
  excuseReason?: string;
  excuseDocument?: string; // URL to medical note, etc.
}

export interface ClassAttendanceSession {
  id: string;
  classId: string;
  className: string;
  grade: number;
  subjectId: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
  date: string;
  period?: string;
  studentRecords: AttendanceStudentRecord[];
  status: 'draft' | 'submitted'; // draft = in progress, submitted = finalized
  submittedAt?: string;
}

export interface AttendanceStudentRecord {
  studentId: string;
  studentName: string;
  studentAvatar: string;
  status: AttendanceStatus;
  notes?: string;
}

export interface AttendanceReport {
  studentId: string;
  studentName: string;
  studentAvatar: string;
  classId: string;
  className: string;
  grade: number;
  dateRange: {
    start: string;
    end: string;
  };
  statistics: {
    totalDays: number;
    daysPresent: number;
    daysAbsent: number;
    daysLate: number;
    daysExcused: number;
    attendanceRate: number; // percentage
  };
  subjectBreakdown: SubjectAttendanceStats[];
  records: AttendanceRecord[];
  alerts: AttendanceAlert[];
}

export interface SubjectAttendanceStats {
  subjectId: string;
  subjectName: string;
  totalSessions: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  attendanceRate: number;
}

export interface AttendanceAlert {
  id: string;
  type: 'chronic_absence' | 'consecutive_absence' | 'low_attendance' | 'pattern_detected';
  severity: 'low' | 'medium' | 'high';
  message: string;
  date: string;
  details?: string;
}

export interface AttendanceSummary {
  date: string;
  totalStudents: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  attendanceRate: number;
  byClass: ClassAttendanceSummary[];
  bySubject: SubjectAttendanceSummary[];
}

export interface ClassAttendanceSummary {
  classId: string;
  className: string;
  grade: number;
  totalStudents: number;
  present: number;
  absent: number;
  attendanceRate: number;
}

export interface SubjectAttendanceSummary {
  subjectId: string;
  subjectName: string;
  totalSessions: number;
  averageAttendanceRate: number;
}

// Enhanced Library Management System Types
export type ResourceType = 'file' | 'link' | 'video' | 'document' | 'presentation' | 'spreadsheet' | 'image' | 'audio';
export type ResourceCategory = 'textbook' | 'assignment' | 'lecture' | 'reference' | 'exam' | 'project' | 'multimedia' | 'other';
export type ResourceStatus = 'pending' | 'approved' | 'rejected' | 'archived';

export interface EnhancedResource {
  id: string;
  title: string;
  description?: string;
  type: ResourceType;
  category: ResourceCategory;
  subject: string;
  grade?: number;
  url: string;
  fileSize?: number; // in bytes
  fileFormat?: string; // e.g., 'pdf', 'docx', 'mp4'
  thumbnailUrl?: string;
  uploadedBy: string;
  uploadedById: string;
  uploadedAt: string;
  status: ResourceStatus;
  approvedBy?: string;
  approvedAt?: string;
  tags: string[];
  downloadCount: number;
  viewCount: number;
  rating: ResourceRating;
  isFeatured: boolean;
  isPublic: boolean;
  viewerRoles: UserRole[]; // Roles that can view this resource (e.g., ['teacher'], ['student'], ['teacher', 'student'])
}

export interface ResourceRating {
  average: number; // 0-5
  count: number;
  distribution: { [key: number]: number }; // 1: 5, 2: 3, 3: 10, 4: 15, 5: 20
}

export interface ResourceReview {
  id: string;
  resourceId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  rating: number; // 1-5
  comment?: string;
  createdAt: string;
  helpful: number; // count of helpful votes
}

export interface ResourceFavorite {
  id: string;
  userId: string;
  resourceId: string;
  createdAt: string;
}

export interface ResourceDownload {
  id: string;
  resourceId: string;
  userId: string;
  downloadedAt: string;
  ipAddress?: string;
}

export interface ResourceFolder {
  id: string;
  name: string;
  description?: string;
  parentId?: string; // null for root folders
  subject: string;
  grade?: number;
  createdBy: string;
  createdAt: string;
  resourceCount: number;
  subfolderCount: number;
}

export interface LibraryAnalytics {
  totalResources: number;
  totalDownloads: number;
  totalViews: number;
  storageUsed: number; // in bytes
  storageLimit: number; // in bytes
  topResources: {
    resourceId: string;
    title: string;
    downloads: number;
  }[];
  categoryDistribution: {
    category: ResourceCategory;
    count: number;
  }[];
  uploadTrend: {
    date: string;
    count: number;
  }[];
}

// About School Section Types - Redesigned for maximum flexibility
export interface AboutSchoolSection {
  id: string;
  name: string; // e.g., "Fees", "Sports", "Academics", "Handbook", "School Profile"
  description?: string;
  icon?: string;
  order: number;
  isVisible: boolean;
  content: string; // Rich text content - can be empty if only using files
  
  // File attachments
  files: AboutSchoolFile[];
  
  // Special: School Profile fields (only for "School Profile" section)
  isSchoolProfile?: boolean;
  schoolName?: string;
  schoolMotto?: string;
  schoolAddress?: string;
  schoolContactNumber?: string;
  schoolEmail?: string;
  schoolWebsite?: string;
  schoolMission?: string;
  schoolVision?: string;
  schoolHistory?: string;
  principalName?: string;
  principalAvatar?: string;
  principalMessage?: string;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  lastEditedBy: string;
}

export interface AboutSchoolFile {
  id: string;
  name: string; // Display name
  url: string; // File URL
  type: 'pdf' | 'csv' | 'doc' | 'docx' | 'xls' | 'xlsx' | 'other';
  size?: number; // File size in bytes
  allowDownload: boolean; // Admin controls if users can download
  uploadedAt: string;
  uploadedBy: string;
}

export interface AboutSchoolData {
  id: string;
  schoolId: string;
  sections: AboutSchoolSection[];
  lastUpdated: string;
  version: number;
}
