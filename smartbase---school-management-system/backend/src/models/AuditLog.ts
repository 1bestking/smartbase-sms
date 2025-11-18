export interface AuditLog {
  id: string;
  
  // Who performed the action
  superAdminId: string;
  superAdminEmail: string;
  superAdminName: string;
  
  // What action was performed
  action: AuditAction;
  actionCategory: 'school_management' | 'access_control' | 'billing' | 'security' | 'platform' | 'emergency_access';
  
  // Context
  targetSchoolId?: string;
  targetSchoolName?: string;
  targetUserId?: string;
  targetResource?: string;
  
  // Details
  description: string;
  changes?: {
    field: string;
    oldValue?: any;
    newValue?: any;
  }[];
  
  // Emergency access specifics
  emergencyAccess?: {
    justification: string;
    ticketNumber?: string;
    schoolAdminNotified: boolean;
    accessDuration: number; // minutes
    dataAccessed?: string[];
    schoolAdminRequestId?: string;
  };
  
  // Security
  ipAddress: string;
  userAgent: string;
  twoFactorVerified: boolean;
  
  // Result
  status: 'success' | 'failed' | 'partial';
  errorMessage?: string;
  
  // Timestamps
  timestamp: Date;
  expiresAt?: Date; // for temporary access grants
  
  // Metadata
  metadata?: Record<string, any>;
}

export type AuditAction =
  // School management
  | 'school_created'
  | 'school_activated'
  | 'school_suspended'
  | 'school_deactivated'
  | 'school_deleted'
  | 'school_updated'
  | 'subscription_changed'
  | 'feature_toggled'
  | 'storage_quota_changed'
  | 'user_limit_changed'
  
  // Access control
  | 'emergency_access_granted'
  | 'emergency_access_used'
  | 'emergency_access_expired'
  | 'school_data_viewed'
  | 'school_data_exported'
  | 'role_elevated'
  
  // Billing
  | 'payment_processed'
  | 'invoice_generated'
  | 'subscription_cancelled'
  | 'refund_issued'
  | 'discount_applied'
  
  // Platform
  | 'platform_settings_changed'
  | 'feature_flag_toggled'
  | 'maintenance_scheduled'
  | 'system_announcement_sent'
  
  // Security
  | 'security_alert_triggered'
  | 'account_locked'
  | 'password_reset'
  | 'two_factor_reset'
  | 'suspicious_activity_detected'
  | 'data_breach_reported';

export interface AuditLogFilter {
  superAdminId?: string;
  schoolId?: string;
  action?: AuditAction;
  actionCategory?: string;
  startDate?: Date;
  endDate?: Date;
  status?: 'success' | 'failed' | 'partial';
}

export interface EmergencyAccessRequest {
  id: string;
  superAdminId: string;
  schoolId: string;
  justification: string;
  ticketNumber?: string;
  requestedAt: Date;
  status: 'pending_2fa' | 'approved' | 'active' | 'expired' | 'revoked';
  approvedAt?: Date;
  expiresAt?: Date;
  revokedAt?: Date;
  revokedBy?: string;
  schoolAdminNotifiedAt?: Date;
  dataAccessLog: {
    resource: string;
    action: 'view' | 'edit' | 'delete' | 'export';
    timestamp: Date;
  }[];
}
