// 1. USER ACCOUNT CONTROLS
export interface StudentManagementSettings {
  batchEnrollment: {
    enabled: boolean;
    csvTemplate: string;
    maxBatchSize: number;
    autoClassAssignment: boolean;
  };
  promotionSystem: {
    enabled: boolean;
    promotionPeriod: {
      startDate: Date;
      endDate: Date;
    };
    autoPromotionRules: boolean;
    requireApproval: boolean;
  };
  transferWorkflow: {
    statuses: ('transferred' | 'graduated' | 'withdrawn')[];
    archiveAfterDays: number;
    requireDocuments: string[];
  };
  duplicateDetection: {
    enabled: boolean;
    checkFields: ('name' | 'dob' | 'email' | 'phone')[];
    similarityThreshold: number;
  };
  studentStatuses: ('Active' | 'Suspended' | 'On Leave' | 'Expelled' | 'Graduated')[];
  parentLinking: {
    requireApproval: boolean;
    verificationMethod: 'email' | 'phone' | 'document';
    maxParentsPerStudent: number;
  };
}

export interface TeacherManagementSettings {
  subjectAssignment: {
    restrictByQualification: boolean;
    allowMultipleSubjects: boolean;
    maxSubjectsPerTeacher: number;
  };
  classAssignment: {
    maxClassesPerTeacher: number;
    maxStudentsPerTeacher: number;
    allowMultipleGrades: boolean;
  };
  substituteTeacher: {
    enabled: boolean;
    maxSubstituteDays: number;
    requireApproval: boolean;
  };
  contractStatus: {
    types: ('Full-time' | 'Part-time' | 'Contract' | 'Probation')[];
    featureAccessByStatus: {
      [key: string]: string[];
    };
  };
}

export interface ParentAccountSettings {
  multiChildLinking: {
    enabled: boolean;
    maxChildren: number;
    separatePermissions: boolean;
  };
  accessLevels: {
    viewGrades: boolean;
    communicateWithTeachers: boolean;
    makePayments: boolean;
    viewAttendance: boolean;
    downloadReports: boolean;
  };
  notificationPreferences: {
    grades: boolean;
    attendance: boolean;
    announcements: boolean;
    events: boolean;
    payments: boolean;
    disciplinary: boolean;
  };
}

export interface RegistrationOperatorSettings {
  enrollmentPeriod: {
    enabled: boolean;
    startDate: Date;
    endDate: Date;
    allowOutsidePeriod: boolean;
  };
  paymentRecording: {
    requireApprovalAbove: number;
    allowRefunds: boolean;
    maxRefundAmount: number;
  };
  documentVerification: {
    requiredDocuments: string[];
    allowSkip: boolean;
  };
  feeWaiver: {
    maxDiscountPercentage: number;
    requireJustification: boolean;
    requireApproval: boolean;
  };
}

// 2. ACADEMIC ADMINISTRATION
export interface GradeManagementSettings {
  gradingPeriods: {
    id: string;
    name: string;
    startDate: Date;
    endDate: Date;
    lockDate: Date;
    allowLateSubmission: boolean;
  }[];
  gradeChangePolicy: {
    requireJustification: boolean;
    requireApproval: boolean;
    allowedDaysAfterPublication: number;
  };
  submissionRequirements: {
    minStudentsPercentage: number;
    requireAllAssignments: boolean;
  };
  parentVisibility: {
    delayPublication: boolean;
    requireAdminApproval: boolean;
    autoPublishAfterDays: number;
  };
}

export interface ClassSectionSettings {
  classSizeLimits: {
    minStudents: number;
    maxStudents: number;
    alertThreshold: number;
  };
  teacherClassRatios: {
    minStudentsPerTeacher: number;
    maxStudentsPerTeacher: number;
  };
  prerequisites: {
    enforcePrerequisites: boolean;
    prerequisiteRules: {
      subjectId: string;
      requiredSubjects: string[];
      minGrade: string;
    }[];
  };
}

export interface AttendancePolicySettings {
  truancyThresholds: {
    consecutiveAbsences: number;
    absencePercentage: number;
    alertRecipients: ('admin' | 'teacher' | 'parent')[];
  };
  excusedAbsences: {
    whoCanMark: ('teacher' | 'admin')[];
    requireDocumentation: boolean;
    validReasons: string[];
  };
  lateArrival: {
    gracePeriodMinutes: number;
    markAsLate: boolean;
    countAsAbsent: boolean;
  };
  correctionWindow: {
    allowCorrections: boolean;
    correctionDays: number;
    requireJustification: boolean;
  };
}

// 3. FINANCIAL CONTROLS
export interface FeeStructureSettings {
  gradeTiers: {
    gradeLevel: string;
    tuitionFee: number;
    admissionFee: number;
    otherFees: {
      name: string;
      amount: number;
      mandatory: boolean;
    }[];
  }[];
  siblingDiscount: {
    enabled: boolean;
    discountPercentage: number;
    applicableFrom: 'second' | 'third';
  };
  scholarships: {
    id: string;
    name: string;
    type: 'merit' | 'need-based' | 'staff-children' | 'sports' | 'other';
    discountPercentage: number;
    maxRecipients: number;
    requireApproval: boolean;
    criteria: string;
  }[];
  paymentPlans: {
    enabled: boolean;
    allowedInstallments: number[];
    installmentFee: number;
    latePaymentPenalty: number;
  };
  earlyPayment: {
    enabled: boolean;
    discountPercentage: number;
    deadlineDate: Date;
  };
}

export interface PaymentMonitoringSettings {
  outstandingBalanceAlerts: {
    enabled: boolean;
    reminderDays: number[];
    escalationDays: number;
    reminderChannels: ('email' | 'sms' | 'app')[];
  };
  paymentApproval: {
    requireForPartialPayment: boolean;
    requireForRefund: boolean;
    requireForAdjustment: boolean;
    approvalThreshold: number;
  };
  reconciliation: {
    dailyReportEnabled: boolean;
    reportRecipients: string[];
    autoGenerateTime: string;
  };
  receiptTemplate: {
    includeLogo: boolean;
    includeTerms: boolean;
    customFooter: string;
    receiptNumberFormat: string;
  };
}

export interface FinancialReportingSettings {
  revenueTracking: {
    breakdownBy: ('feeType' | 'paymentMethod' | 'gradeLevel' | 'month')[];
    compareYearOverYear: boolean;
  };
  defaulterTracking: {
    gracePeriodDays: number;
    includeInReport: boolean;
    autoSuspendAccess: boolean;
  };
  projections: {
    enabled: boolean;
    basedOnPreviousYears: number;
  };
}

// 4. BRANDING & SCHOOL IDENTITY
export interface BrandingSettings {
  visualCustomization: {
    primaryColor: string;
    secondaryColor: string;
    logoUrl: string;
    faviconUrl: string;
    loginBackgroundUrl: string;
  };
  schoolInfo: {
    name: string;
    motto: string;
    address: string;
    phone: string;
    email: string;
    website: string;
    established: number;
  };
  dashboardCustomization: {
    welcomeMessage: string;
    schoolImages: string[];
    roleBasedWidgets: {
      [role: string]: string[];
    };
  };
}

export interface CommunicationTemplates {
  emailSignature: {
    enabled: boolean;
    template: string;
  };
  smsTemplates: {
    id: string;
    name: string;
    category: string;
    template: string;
    variables: string[];
  }[];
  announcementCategories: {
    name: string;
    color: string;
    priority: 'low' | 'normal' | 'high' | 'urgent';
    icon: string;
  }[];
}

export interface DocumentTemplateSettings {
  reportCard: {
    templateUrl: string;
    includePhoto: boolean;
    includeAttendance: boolean;
    includeRemarks: boolean;
    customFields: {
      name: string;
      value: string;
    }[];
  };
  studentIdCard: {
    templateUrl: string;
    fields: string[];
    includeBarcode: boolean;
    includePhoto: boolean;
  };
  certificates: {
    type: string;
    templateUrl: string;
    signatories: {
      name: string;
      designation: string;
      signatureUrl: string;
    }[];
  }[];
}

// 5. COMMUNICATION & NOTIFICATION CONTROLS
export interface MessagingRulesSettings {
  parentTeacher: {
    allowDirectMessages: boolean;
    requireModeration: boolean;
    moderators: string[];
  };
  studentTeacher: {
    enabled: boolean;
    availabilityHours: {
      start: string;
      end: string;
    };
    restrictOutsideHours: boolean;
  };
  classGroupChats: {
    autoCreate: boolean;
    teacherAsModerator: boolean;
    allowStudentPosts: boolean;
  };
}

export interface AnnouncementSettings {
  approvalWorkflow: {
    enabled: boolean;
    requireApprovalFor: ('teacher' | 'staff' | 'parent')[];
    approvers: string[];
  };
  targeting: {
    allowGradeSelection: boolean;
    allowClassSelection: boolean;
    allowIndividualSelection: boolean;
  };
  scheduling: {
    allowScheduledPosts: boolean;
    maxScheduleDays: number;
  };
  priorityLevels: {
    urgent: {
      pushNotification: boolean;
      smsNotification: boolean;
    };
    normal: {
      pushNotification: boolean;
      emailNotification: boolean;
    };
    low: {
      inAppOnly: boolean;
      digestEmail: boolean;
    };
  };
}

export interface AutomatedNotificationSettings {
  attendance: {
    enabled: boolean;
    notifyOnAbsent: boolean;
    notifyOnLate: boolean;
    immediateNotification: boolean;
  };
  grades: {
    enabled: boolean;
    notifyOnPublication: boolean;
    notifyOnChange: boolean;
  };
  payments: {
    enabled: boolean;
    reminderDaysBefore: number[];
    reminderDaysAfter: number[];
  };
  events: {
    enabled: boolean;
    reminderDaysBefore: number[];
  };
}

// 6. DOCUMENT & COMPLIANCE MANAGEMENT
export interface DocumentRequirementsSettings {
  studentDocuments: {
    name: string;
    mandatory: boolean;
    acceptedFormats: string[];
    maxSizeMB: number;
    expiryTracking: boolean;
  }[];
  staffDocuments: {
    name: string;
    mandatory: boolean;
    acceptedFormats: string[];
    expiryTracking: boolean;
    renewalReminderDays: number;
  }[];
  verification: {
    twoStepVerification: boolean;
    operatorVerifies: boolean;
    adminApproves: boolean;
  };
  templates: {
    name: string;
    category: string;
    fileUrl: string;
  }[];
}

export interface AuditTrailSettings {
  enabled: boolean;
  logActions: ('create' | 'update' | 'delete' | 'view')[];
  retention: {
    retentionDays: number;
    autoArchive: boolean;
  };
  sensitiveOperations: {
    gradeChanges: boolean;
    accountDeletion: boolean;
    paymentModifications: boolean;
    documentAccess: boolean;
  };
}

// 7. ACCESS & SECURITY
export interface AccessControlSettings {
  rolePermissions: {
    [role: string]: {
      canView: string[];
      canCreate: string[];
      canUpdate: string[];
      canDelete: string[];
    };
  };
  dataIsolation: {
    teachersViewOwnClassesOnly: boolean;
    parentsViewOwnChildrenOnly: boolean;
    operatorsNoAcademicAccess: boolean;
  };
}

export interface SessionManagementSettings {
  idleTimeout: {
    enabled: boolean;
    timeoutMinutes: number;
  };
  singleSession: {
    enforced: boolean;
    allowMultipleDevices: boolean;
  };
  loginAttempts: {
    maxAttempts: number;
    lockoutDurationMinutes: number;
    notifyOnLockout: boolean;
  };
}

export interface DataPrivacySettings {
  photoConsent: {
    required: boolean;
    defaultValue: boolean;
  };
  thirdPartySharing: {
    educationAuthorities: boolean;
    examBoards: boolean;
    requireConsent: boolean;
  };
  dataExport: {
    restrictToAdmin: boolean;
    addWatermark: boolean;
    logExports: boolean;
  };
}

// 8. REPORTS & ANALYTICS
export interface ReportingSettings {
  academicPerformance: {
    enabled: boolean;
    reports: ('classAverage' | 'subjectAnalysis' | 'topPerformers' | 'gradeDistribution')[];
    autoGenerateSchedule: string;
  };
  attendanceAnalytics: {
    enabled: boolean;
    reports: ('dailySummary' | 'chronicAbsenteeism' | 'attendanceTrends')[];
    thresholds: {
      chronicAbsenteeismPercentage: number;
    };
  };
  financialReports: {
    enabled: boolean;
    reports: ('collectionStatus' | 'outstandingBalances' | 'paymentMethods')[];
    agingBrackets: number[];
  };
  userActivity: {
    enabled: boolean;
    trackMetrics: ('loginFrequency' | 'featureUsage' | 'engagement')[];
  };
}

// 9. CALENDAR & EVENT MANAGEMENT
export interface CalendarSettings {
  academicYear: {
    startDate: Date;
    endDate: Date;
    terms: {
      name: string;
      startDate: Date;
      endDate: Date;
    }[];
  };
  holidays: {
    name: string;
    date: Date;
    type: 'public' | 'school-specific';
  }[];
  eventCategories: {
    name: string;
    color: string;
    icon: string;
    requiresAttendance: boolean;
  }[];
  eventVisibility: {
    allowGradeSpecific: boolean;
    allowClassSpecific: boolean;
    defaultVisibility: 'all' | 'grade' | 'class';
  };
}

export interface ExamSchedulingSettings {
  timetableManagement: {
    allowOverlapping: boolean;
    minGapBetweenExams: number;
    maxExamsPerDay: number;
  };
  conflictDetection: {
    enabled: boolean;
    alertRecipients: string[];
  };
  invigilatorAssignment: {
    enabled: boolean;
    teachersPerHall: number;
    restrictOwnSubject: boolean;
  };
}

// 10. RESOURCE & LIBRARY MANAGEMENT
export interface ResourceManagementSettings {
  uploadModeration: {
    enabled: boolean;
    requireApproval: boolean;
    approvers: string[];
  };
  featuredResources: {
    enabled: boolean;
    maxFeatured: number;
  };
  categories: {
    name: string;
    allowedFileTypes: string[];
    icon: string;
  }[];
  storageQuotas: {
    perTeacher: number;
    perStudent: number;
    totalSchool: number;
  };
  accessControl: {
    gradeFiltering: boolean;
    downloadLimits: {
      enabled: boolean;
      maxDownloadsPerDay: number;
    };
  };
}

// MAIN ADMIN SETTINGS INTERFACE
export interface SchoolAdminSettings {
  schoolId: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  
  // All 10 categories
  userAccountControls: {
    studentManagement: StudentManagementSettings;
    teacherManagement: TeacherManagementSettings;
    parentAccounts: ParentAccountSettings;
    registrationOperators: RegistrationOperatorSettings;
  };
  
  academicAdministration: {
    gradeManagement: GradeManagementSettings;
    classSections: ClassSectionSettings;
    attendancePolicy: AttendancePolicySettings;
  };
  
  financialControls: {
    feeStructure: FeeStructureSettings;
    paymentMonitoring: PaymentMonitoringSettings;
    reporting: FinancialReportingSettings;
  };
  
  branding: {
    visual: BrandingSettings;
    communicationTemplates: CommunicationTemplates;
    documentTemplates: DocumentTemplateSettings;
  };
  
  communicationControls: {
    messagingRules: MessagingRulesSettings;
    announcements: AnnouncementSettings;
    automatedNotifications: AutomatedNotificationSettings;
  };
  
  documentCompliance: {
    requirements: DocumentRequirementsSettings;
    auditTrail: AuditTrailSettings;
  };
  
  accessSecurity: {
    accessControl: AccessControlSettings;
    sessionManagement: SessionManagementSettings;
    dataPrivacy: DataPrivacySettings;
  };
  
  reportsAnalytics: ReportingSettings;
  
  calendar: {
    settings: CalendarSettings;
    examScheduling: ExamSchedulingSettings;
  };
  
  resourceLibrary: ResourceManagementSettings;
}
