export interface DataRegulation {
  id: string;
  name: string;
  code: 'GDPR' | 'COPPA' | 'FERPA' | 'CCPA' | 'PIPEDA' | 'custom';
  description: string;
  
  // Applicability
  applicableRegions: string[]; // country codes
  applicableSchools?: string[]; // specific schools
  enabled: boolean;
  
  // Requirements
  requirements: {
    key: string;
    description: string;
    mandatory: boolean;
    implemented: boolean;
  }[];
  
  // Data rights
  rightToErasure: boolean;
  rightToPortability: boolean;
  rightToAccess: boolean;
  consentRequired: boolean;
  minConsentAge?: number;
  
  // Data handling
  dataRetentionDays: number;
  encryptionRequired: boolean;
  pseudonymizationRequired: boolean;
  
  // Breach notification
  breachNotificationHours: number;
  notificationAuthorities: string[];
  
  // Compliance officer
  dpoRequired: boolean;
  dpoName?: string;
  dpoEmail?: string;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface ConsentManagement {
  id: string;
  userId: string;
  userType: 'student' | 'teacher' | 'parent';
  schoolId: string;
  
  // Consent details
  consentType: 'data_processing' | 'marketing' | 'third_party_sharing' | 'cookies' | 'photography' | 'custom';
  consentGiven: boolean;
  consentDate?: Date;
  withdrawnDate?: Date;
  
  // Guardian consent (for minors)
  requiresGuardianConsent: boolean;
  guardianId?: string;
  guardianConsentGiven: boolean;
  guardianConsentDate?: Date;
  
  // Details
  purpose: string;
  dataCategories: string[];
  retentionPeriod: string;
  
  // Audit
  ipAddress?: string;
  userAgent?: string;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface DataErasureRequest {
  id: string;
  requestNumber: string;
  
  // Requester
  userId: string;
  userName: string;
  userEmail: string;
  schoolId: string;
  
  // Request details
  reason: string;
  dataTypes: string[]; // types of data to erase
  
  // Status
  status: 'submitted' | 'reviewing' | 'approved' | 'processing' | 'completed' | 'rejected';
  submittedAt: Date;
  reviewedAt?: Date;
  completedAt?: Date;
  
  // Review
  reviewedBy?: string;
  reviewNotes?: string;
  rejectionReason?: string;
  
  // Processing
  itemsToErase: number;
  itemsErased: number;
  erasureLog: {
    dataType: string;
    table: string;
    recordsErased: number;
    timestamp: Date;
  }[];
  
  // Retention
  legalHoldApplied: boolean;
  legalHoldReason?: string;
  retainedData?: string[]; // data types retained
  
  // Verification
  verificationCode?: string;
  verified: boolean;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface DataPortabilityRequest {
  id: string;
  requestNumber: string;
  
  // Requester
  userId: string;
  userName: string;
  userEmail: string;
  schoolId: string;
  
  // Request details
  dataTypes: string[];
  format: 'json' | 'csv' | 'pdf' | 'xml';
  
  // Status
  status: 'submitted' | 'processing' | 'ready' | 'downloaded' | 'expired';
  submittedAt: Date;
  processedAt?: Date;
  downloadedAt?: Date;
  expiresAt: Date;
  
  // Export
  exportFileUrl?: string;
  exportFileSizeMB?: number;
  exportPassword?: string; // encrypted
  
  // Security
  downloadCount: number;
  maxDownloads: number;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface LegalHold {
  id: string;
  caseNumber: string;
  caseName: string;
  
  // Scope
  schoolId: string;
  affectedUsers: string[]; // user IDs
  affectedDataTypes: string[];
  
  // Authority
  requestedBy: string;
  authority: string; // court, law enforcement, etc.
  legalBasis: string;
  
  // Documentation
  courtOrder?: string; // file URL
  warrant?: string; // file URL
  subpoena?: string; // file URL
  
  // Status
  status: 'active' | 'released' | 'expired';
  startDate: Date;
  endDate?: Date;
  releasedAt?: Date;
  releasedBy?: string;
  
  // Actions
  dataFrozen: boolean;
  deletionSuspended: boolean;
  exportRestricted: boolean;
  
  // Notifications
  schoolAdminNotified: boolean;
  schoolAdminNotifiedAt?: Date;
  usersNotified: boolean;
  usersNotifiedAt?: Date;
  
  // Disclosure
  dataDisclosed: boolean;
  disclosedAt?: Date;
  disclosedTo: string;
  disclosureMethod: string;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface SecurityIncident {
  id: string;
  incidentNumber: string;
  
  // Classification
  type: 'data_breach' | 'unauthorized_access' | 'malware' | 'phishing' | 'ddos' | 'insider_threat' | 'other';
  severity: 'low' | 'medium' | 'high' | 'critical';
  
  // Details
  description: string;
  affectedSystems: string[];
  affectedSchools: string[];
  affectedUsers: number;
  
  // Data impact
  dataCompromised: boolean;
  dataTypes?: string[];
  recordsAffected?: number;
  
  // Timeline
  detectedAt: Date;
  occurredAt?: Date;
  containedAt?: Date;
  resolvedAt?: Date;
  
  // Status
  status: 'detected' | 'investigating' | 'contained' | 'resolved' | 'closed';
  
  // Investigation
  investigator?: string;
  rootCause?: string;
  attackVector?: string;
  
  // Response
  responseActions: {
    action: string;
    performedBy: string;
    performedAt: Date;
    result: string;
  }[];
  
  // Notifications
  internalNotificationSent: boolean;
  internalNotificationAt?: Date;
  
  schoolsNotified: boolean;
  schoolsNotifiedAt?: Date;
  
  usersNotified: boolean;
  usersNotifiedAt?: Date;
  
  authoritiesNotified: boolean;
  authoritiesNotifiedAt?: Date;
  notifiedAuthorities?: string[];
  
  publicDisclosure: boolean;
  publicDisclosureAt?: Date;
  
  // Prevention
  vulnerabilityPatched: boolean;
  patchedAt?: Date;
  preventiveMeasures: string[];
  
  createdAt: Date;
  updatedAt: Date;
}

export interface PenetrationTest {
  id: string;
  testNumber: string;
  
  // Test details
  type: 'internal' | 'external' | 'web_app' | 'mobile_app' | 'api' | 'social_engineering';
  scope: string[];
  methodology: string;
  
  // Execution
  performedBy: string; // vendor/company
  testerName: string;
  startDate: Date;
  endDate: Date;
  
  // Findings
  vulnerabilitiesFound: number;
  criticalFindings: number;
  highFindings: number;
  mediumFindings: number;
  lowFindings: number;
  
  findings: {
    id: string;
    severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
    title: string;
    description: string;
    cvssScore?: number;
    affectedSystem: string;
    remediation: string;
    status: 'open' | 'in_progress' | 'remediated' | 'accepted';
    remediatedAt?: Date;
  }[];
  
  // Results
  overallRisk: 'low' | 'medium' | 'high' | 'critical';
  reportUrl: string;
  executiveSummary: string;
  
  // Follow-up
  retestRequired: boolean;
  retestDate?: Date;
  retestId?: string;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface ComplianceAudit {
  id: string;
  auditNumber: string;
  
  // Audit details
  type: 'internal' | 'external' | 'regulatory';
  standard: 'ISO27001' | 'SOC2' | 'HIPAA' | 'GDPR' | 'custom';
  scope: string[];
  
  // Execution
  auditor: string;
  auditorOrganization?: string;
  startDate: Date;
  endDate: Date;
  
  // Findings
  findings: {
    id: string;
    category: string;
    findingType: 'non_compliance' | 'observation' | 'best_practice';
    severity: 'critical' | 'major' | 'minor';
    description: string;
    evidence?: string;
    recommendation: string;
    status: 'open' | 'in_progress' | 'closed';
    closedAt?: Date;
  }[];
  
  // Result
  status: 'in_progress' | 'completed' | 'certified';
  overallResult: 'pass' | 'pass_with_conditions' | 'fail';
  
  // Certification
  certified: boolean;
  certificateIssued?: Date;
  certificateExpires?: Date;
  certificateUrl?: string;
  
  // Reports
  reportUrl: string;
  executiveSummary: string;
  
  // Follow-up
  nextAuditDate?: Date;
  
  createdAt: Date;
  updatedAt: Date;
}
