// Document Types and Statuses
export type DocumentType = 
  | 'birth_certificate'
  | 'id_card'
  | 'passport'
  | 'medical_record'
  | 'transcript'
  | 'recommendation_letter'
  | 'proof_of_residence'
  | 'parent_id'
  | 'vaccination_record'
  | 'transfer_certificate'
  | 'photo'
  | 'other';

export type DocumentStatus = 
  | 'pending_review'
  | 'approved'
  | 'rejected'
  | 'missing'
  | 'expired'
  | 'needs_replacement';

export type VerificationStatus = 
  | 'not_verified'
  | 'verified'
  | 'failed'
  | 'expired';

// Core Document Interface
export interface Document {
  id: string;
  studentId: string;
  type: DocumentType;
  name: string;
  description?: string;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number; // in bytes
  mimeType?: string;
  uploadedAt: string;
  uploadedBy: {
    userId: string;
    userName: string;
    userRole: string;
  };
  status: DocumentStatus;
  verificationStatus: VerificationStatus;
  expiryDate?: string;
  metadata?: Record<string, any>;
}

// Document Verification Record
export interface DocumentVerification {
  id: string;
  documentId: string;
  studentId: string;
  verifiedBy: {
    userId: string;
    userName: string;
    userRole: string;
  };
  verifiedAt: string;
  status: VerificationStatus;
  notes?: string;
  verificationMethod?: 'manual' | 'automated' | 'third_party';
  checksPerformed?: string[];
  issues?: string[];
}

// Document Requirement Template
export interface DocumentRequirement {
  id: string;
  type: DocumentType;
  name: string;
  description: string;
  isMandatory: boolean;
  applicableGrades?: string[];
  applicablePrograms?: string[];
  allowedFileTypes?: string[];
  maxFileSizeMB?: number;
  expiryRequired?: boolean;
  verificationRequired?: boolean;
  instructions?: string;
}

// Document Checklist for Student
export interface StudentDocumentChecklist {
  studentId: string;
  studentName: string;
  grade: string;
  program?: string;
  requirements: DocumentChecklistItem[];
  completionPercentage: number;
  lastUpdated: string;
  isComplete: boolean;
}

export interface DocumentChecklistItem {
  requirementId: string;
  requirement: DocumentRequirement;
  status: 'complete' | 'incomplete' | 'pending_review' | 'rejected';
  documents: Document[];
  notes?: string;
  dueDate?: string;
}

// Document Upload Request
export interface DocumentUploadRequest {
  studentId: string;
  type: DocumentType;
  name: string;
  description?: string;
  file: File;
  expiryDate?: string;
  uploadedBy: {
    userId: string;
    userName: string;
    userRole: string;
  };
}

// Document Reminder
export interface DocumentReminder {
  id: string;
  studentId: string;
  documentType: DocumentType;
  reminderType: 'missing' | 'expiring' | 'renewal' | 'verification_needed';
  message: string;
  dueDate?: string;
  sentAt: string;
  sentTo: string[]; // email addresses or user IDs
  acknowledged: boolean;
  acknowledgedAt?: string;
}

// Document History Entry
export interface DocumentHistoryEntry {
  id: string;
  documentId: string;
  action: 
    | 'uploaded'
    | 'updated'
    | 'verified'
    | 'rejected'
    | 'deleted'
    | 'downloaded'
    | 'viewed'
    | 'expired'
    | 'replaced';
  performedBy: {
    userId: string;
    userName: string;
    userRole: string;
  };
  performedAt: string;
  details: string;
  previousStatus?: DocumentStatus;
  newStatus?: DocumentStatus;
  metadata?: Record<string, any>;
}

// Bulk Document Operation
export interface BulkDocumentOperation {
  id: string;
  operationType: 'verify' | 'reject' | 'delete' | 'export' | 'reminder';
  documentIds: string[];
  performedBy: {
    userId: string;
    userName: string;
    userRole: string;
  };
  performedAt: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  successCount: number;
  failureCount: number;
  errors?: Array<{
    documentId: string;
    error: string;
  }>;
}

// Document Statistics
export interface DocumentStatistics {
  totalDocuments: number;
  byStatus: Record<DocumentStatus, number>;
  byType: Record<DocumentType, number>;
  byVerificationStatus: Record<VerificationStatus, number>;
  pendingReview: number;
  expiringSoon: number; // within 30 days
  expired: number;
  missing: number;
  completionRate: number; // percentage
}

// Document Search Filters
export interface DocumentSearchFilters {
  studentId?: string;
  type?: DocumentType;
  status?: DocumentStatus;
  verificationStatus?: VerificationStatus;
  uploadedAfter?: string;
  uploadedBefore?: string;
  expiringBefore?: string;
  uploadedBy?: string;
  searchTerm?: string;
}

// Document Template Settings
export interface DocumentTemplateSettings {
  id: string;
  schoolId: string;
  requirements: DocumentRequirement[];
  reminderSettings: {
    enableExpiryReminders: boolean;
    expiryReminderDays: number[]; // e.g., [30, 14, 7] days before expiry
    enableMissingDocumentReminders: boolean;
    missingDocumentReminderInterval: number; // days
  };
  verificationSettings: {
    requireManualVerification: boolean;
    allowSelfUpload: boolean;
    requireAdminApproval: boolean;
    autoVerifyTypes?: DocumentType[];
  };
  fileUploadSettings: {
    maxFileSizeMB: number;
    allowedFileTypes: string[];
    requireVirusScan: boolean;
    watermarkDocuments: boolean;
  };
}

// Document Access Log
export interface DocumentAccessLog {
  id: string;
  documentId: string;
  accessedBy: {
    userId: string;
    userName: string;
    userRole: string;
  };
  accessedAt: string;
  accessType: 'view' | 'download' | 'edit' | 'delete' | 'share';
  ipAddress?: string;
  userAgent?: string;
  successful: boolean;
  denialReason?: string;
}

// Document Batch Import
export interface DocumentBatchImport {
  id: string;
  fileName: string;
  uploadedBy: {
    userId: string;
    userName: string;
    userRole: string;
  };
  uploadedAt: string;
  totalRecords: number;
  processedRecords: number;
  successfulRecords: number;
  failedRecords: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  errors?: Array<{
    row: number;
    error: string;
    data?: any;
  }>;
}

// Document Expiry Alert
export interface DocumentExpiryAlert {
  id: string;
  document: Document;
  studentId: string;
  studentName: string;
  daysUntilExpiry: number;
  alertLevel: 'info' | 'warning' | 'critical';
  createdAt: string;
  dismissed: boolean;
  dismissedAt?: string;
  dismissedBy?: string;
}

// Document Compliance Report
export interface DocumentComplianceReport {
  id: string;
  generatedAt: string;
  generatedBy: {
    userId: string;
    userName: string;
    userRole: string;
  };
  reportPeriod: {
    startDate: string;
    endDate: string;
  };
  totalStudents: number;
  studentsWithCompleteDocuments: number;
  studentsWithIncompleteDocuments: number;
  complianceRate: number; // percentage
  documentsByStatus: Record<DocumentStatus, number>;
  missingDocumentsByType: Record<DocumentType, number>;
  expiringDocuments: Document[];
  recommendations: string[];
}
