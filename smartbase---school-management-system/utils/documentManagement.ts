import {
  Document,
  DocumentStatus,
  DocumentType,
  VerificationStatus,
  DocumentRequirement,
  StudentDocumentChecklist,
  DocumentChecklistItem,
  DocumentExpiryAlert,
  DocumentStatistics,
  DocumentHistoryEntry,
  DocumentVerification,
} from '../types/documentManagement';

// Document Status Helpers
export function getDocumentStatusColor(status: DocumentStatus): string {
  switch (status) {
    case 'approved':
      return 'bg-green-100 text-green-700 border-green-300';
    case 'pending_review':
      return 'bg-yellow-100 text-yellow-700 border-yellow-300';
    case 'rejected':
      return 'bg-red-100 text-red-700 border-red-300';
    case 'missing':
      return 'bg-gray-100 text-gray-700 border-gray-300';
    case 'expired':
      return 'bg-orange-100 text-orange-700 border-orange-300';
    case 'needs_replacement':
      return 'bg-purple-100 text-purple-700 border-purple-300';
    default:
      return 'bg-gray-100 text-gray-700 border-gray-300';
  }
}

export function getVerificationStatusColor(status: VerificationStatus): string {
  switch (status) {
    case 'verified':
      return 'bg-green-100 text-green-700';
    case 'not_verified':
      return 'bg-gray-100 text-gray-700';
    case 'failed':
      return 'bg-red-100 text-red-700';
    case 'expired':
      return 'bg-orange-100 text-orange-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
}

export function getDocumentTypeLabel(type: DocumentType): string {
  const labels: Record<DocumentType, string> = {
    birth_certificate: 'Birth Certificate',
    id_card: 'ID Card',
    passport: 'Passport',
    medical_record: 'Medical Record',
    transcript: 'Transcript',
    recommendation_letter: 'Recommendation Letter',
    proof_of_residence: 'Proof of Residence',
    parent_id: 'Parent ID',
    vaccination_record: 'Vaccination Record',
    transfer_certificate: 'Transfer Certificate',
    photo: 'Photo',
    other: 'Other',
  };
  return labels[type] || type;
}

// Document Expiry Checking
export function isDocumentExpired(document: Document): boolean {
  if (!document.expiryDate) return false;
  return new Date(document.expiryDate) < new Date();
}

export function isDocumentExpiringSoon(document: Document, daysThreshold: number = 30): boolean {
  if (!document.expiryDate) return false;
  const expiryDate = new Date(document.expiryDate);
  const today = new Date();
  const daysUntilExpiry = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return daysUntilExpiry > 0 && daysUntilExpiry <= daysThreshold;
}

export function getDaysUntilExpiry(document: Document): number | null {
  if (!document.expiryDate) return null;
  const expiryDate = new Date(document.expiryDate);
  const today = new Date();
  return Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function getExpiryAlertLevel(daysUntilExpiry: number): 'info' | 'warning' | 'critical' {
  if (daysUntilExpiry < 0) return 'critical';
  if (daysUntilExpiry <= 7) return 'critical';
  if (daysUntilExpiry <= 30) return 'warning';
  return 'info';
}

// Document Checklist Generation
export function generateDocumentChecklist(
  studentId: string,
  studentName: string,
  grade: string,
  program: string | undefined,
  requirements: DocumentRequirement[],
  existingDocuments: Document[]
): StudentDocumentChecklist {
  // Filter requirements applicable to this student
  const applicableRequirements = requirements.filter(req => {
    const gradeMatch = !req.applicableGrades || req.applicableGrades.length === 0 || req.applicableGrades.includes(grade);
    const programMatch = !req.applicablePrograms || req.applicablePrograms.length === 0 || (program && req.applicablePrograms.includes(program));
    return gradeMatch && programMatch;
  });

  // Create checklist items
  const checklistItems: DocumentChecklistItem[] = applicableRequirements.map(requirement => {
    const docs = existingDocuments.filter(doc => doc.type === requirement.type);
    
    let status: 'complete' | 'incomplete' | 'pending_review' | 'rejected';
    if (docs.length === 0) {
      status = requirement.isMandatory ? 'incomplete' : 'incomplete';
    } else {
      const hasApproved = docs.some(d => d.status === 'approved');
      const hasPending = docs.some(d => d.status === 'pending_review');
      const hasRejected = docs.some(d => d.status === 'rejected');
      
      if (hasApproved) {
        status = 'complete';
      } else if (hasPending) {
        status = 'pending_review';
      } else if (hasRejected) {
        status = 'rejected';
      } else {
        status = 'incomplete';
      }
    }

    return {
      requirementId: requirement.id,
      requirement,
      status,
      documents: docs,
    };
  });

  // Calculate completion percentage
  const completedItems = checklistItems.filter(item => item.status === 'complete').length;
  const mandatoryItems = checklistItems.filter(item => item.requirement.isMandatory).length;
  const completionPercentage = mandatoryItems > 0 
    ? Math.round((completedItems / mandatoryItems) * 100)
    : 100;

  const isComplete = checklistItems.every(item => 
    !item.requirement.isMandatory || item.status === 'complete'
  );

  return {
    studentId,
    studentName,
    grade,
    program,
    requirements: checklistItems,
    completionPercentage,
    lastUpdated: new Date().toISOString(),
    isComplete,
  };
}

// Document Statistics Calculation
export function calculateDocumentStatistics(documents: Document[]): DocumentStatistics {
  const stats: DocumentStatistics = {
    totalDocuments: documents.length,
    byStatus: {
      pending_review: 0,
      approved: 0,
      rejected: 0,
      missing: 0,
      expired: 0,
      needs_replacement: 0,
    },
    byType: {
      birth_certificate: 0,
      id_card: 0,
      passport: 0,
      medical_record: 0,
      transcript: 0,
      recommendation_letter: 0,
      proof_of_residence: 0,
      parent_id: 0,
      vaccination_record: 0,
      transfer_certificate: 0,
      photo: 0,
      other: 0,
    },
    byVerificationStatus: {
      not_verified: 0,
      verified: 0,
      failed: 0,
      expired: 0,
    },
    pendingReview: 0,
    expiringSoon: 0,
    expired: 0,
    missing: 0,
    completionRate: 0,
  };

  documents.forEach(doc => {
    // Count by status
    stats.byStatus[doc.status]++;

    // Count by type
    stats.byType[doc.type]++;

    // Count by verification status
    stats.byVerificationStatus[doc.verificationStatus]++;

    // Special counts
    if (doc.status === 'pending_review') stats.pendingReview++;
    if (doc.status === 'missing') stats.missing++;
    if (isDocumentExpired(doc)) stats.expired++;
    if (isDocumentExpiringSoon(doc, 30)) stats.expiringSoon++;
  });

  // Calculate completion rate (approved vs total)
  const approved = stats.byStatus.approved;
  stats.completionRate = stats.totalDocuments > 0 
    ? Math.round((approved / stats.totalDocuments) * 100)
    : 0;

  return stats;
}

// Document Validation
export function validateDocumentUpload(
  file: File,
  requirement: DocumentRequirement
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Check file size
  const fileSizeMB = file.size / (1024 * 1024);
  const maxSize = requirement.maxFileSizeMB || 10;
  if (fileSizeMB > maxSize) {
    errors.push(`File size (${fileSizeMB.toFixed(2)}MB) exceeds maximum allowed size (${maxSize}MB)`);
  }

  // Check file type
  if (requirement.allowedFileTypes && requirement.allowedFileTypes.length > 0) {
    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    const isAllowed = requirement.allowedFileTypes.some(type => 
      type.toLowerCase().includes(fileExtension || '')
    );
    if (!isAllowed) {
      errors.push(`File type .${fileExtension} is not allowed. Allowed types: ${requirement.allowedFileTypes.join(', ')}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

// File Size Formatting
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Document History Management
export class DocumentHistoryManager {
  private static history: DocumentHistoryEntry[] = [];

  static log(
    documentId: string,
    action: DocumentHistoryEntry['action'],
    performedBy: { userId: string; userName: string; userRole: string },
    details: string,
    previousStatus?: DocumentStatus,
    newStatus?: DocumentStatus,
    metadata?: Record<string, any>
  ): DocumentHistoryEntry {
    const entry: DocumentHistoryEntry = {
      id: `history-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      documentId,
      action,
      performedBy,
      performedAt: new Date().toISOString(),
      details,
      previousStatus,
      newStatus,
      metadata,
    };

    this.history.push(entry);
    this.persistHistory(entry);
    return entry;
  }

  static getHistory(documentId?: string): DocumentHistoryEntry[] {
    if (documentId) {
      return this.history.filter(entry => entry.documentId === documentId)
        .sort((a, b) => new Date(b.performedAt).getTime() - new Date(a.performedAt).getTime());
    }
    return this.history.sort((a, b) => new Date(b.performedAt).getTime() - new Date(a.performedAt).getTime());
  }

  private static persistHistory(entry: DocumentHistoryEntry): void {
    try {
      const existing = localStorage.getItem('document_history');
      const history = existing ? JSON.parse(existing) : [];
      history.push(entry);
      localStorage.setItem('document_history', JSON.stringify(history.slice(-5000)));
    } catch (error) {
      console.error('Failed to persist document history:', error);
    }
  }

  static loadHistory(): void {
    try {
      const stored = localStorage.getItem('document_history');
      if (stored) {
        this.history = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load document history:', error);
    }
  }
}

// Document Expiry Alerts Generation
export function generateExpiryAlerts(documents: Document[]): DocumentExpiryAlert[] {
  const alerts: DocumentExpiryAlert[] = [];
  const now = new Date();

  documents.forEach(doc => {
    if (!doc.expiryDate) return;

    const daysUntilExpiry = getDaysUntilExpiry(doc);
    if (daysUntilExpiry === null || daysUntilExpiry > 60) return; // Only alert within 60 days

    const alertLevel = getExpiryAlertLevel(daysUntilExpiry);

    alerts.push({
      id: `alert-${doc.id}`,
      document: doc,
      studentId: doc.studentId,
      studentName: '', // Would be populated from student data
      daysUntilExpiry,
      alertLevel,
      createdAt: now.toISOString(),
      dismissed: false,
    });
  });

  return alerts.sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry);
}

// Bulk Document Operations
export async function processBulkDocumentVerification(
  documentIds: string[],
  documents: Document[],
  performedBy: { userId: string; userName: string; userRole: string },
  verified: boolean,
  notes?: string
): Promise<{ successCount: number; failureCount: number; errors: Array<{ documentId: string; error: string }> }> {
  let successCount = 0;
  let failureCount = 0;
  const errors: Array<{ documentId: string; error: string }> = [];

  for (const docId of documentIds) {
    try {
      const document = documents.find(d => d.id === docId);
      if (!document) {
        throw new Error('Document not found');
      }

      // Simulate verification process
      document.verificationStatus = verified ? 'verified' : 'failed';
      document.status = verified ? 'approved' : 'rejected';

      DocumentHistoryManager.log(
        docId,
        verified ? 'verified' : 'rejected',
        performedBy,
        notes || `Document ${verified ? 'verified' : 'rejected'} in bulk operation`,
        document.status,
        verified ? 'approved' : 'rejected'
      );

      successCount++;
    } catch (error) {
      failureCount++;
      errors.push({
        documentId: docId,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  return { successCount, failureCount, errors };
}

// Initialize on import
DocumentHistoryManager.loadHistory();
