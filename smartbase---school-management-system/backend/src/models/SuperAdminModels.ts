import mongoose, { Schema, Document } from 'mongoose';

// 1. Subscription & Billing
export interface ISubscription extends Document {
  schoolId: string;
  tier: 'free' | 'basic' | 'premium' | 'enterprise';
  status: 'trial' | 'active' | 'past_due' | 'suspended' | 'canceled';
  trialEndsAt?: Date;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  canceledAt?: Date;
  limits: {
    maxStudents: number;
    maxTeachers: number;
    maxParents: number;
    storageGB: number;
    apiRequestsPerHour: number;
  };
  features: {
    aiTools: boolean;
    gradeSheetDesigner: boolean;
    library: boolean;
    customBranding: boolean;
    ssoIntegration: boolean;
    prioritySupport: boolean;
  };
  pricing: {
    amount: number;
    currency: string;
    interval: 'monthly' | 'yearly';
  };
  paymentHistory: Array<{
    date: Date;
    amount: number;
    status: 'succeeded' | 'failed';
    invoiceId: string;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const SubscriptionSchema = new Schema({
  schoolId: { type: String, required: true, unique: true },
  tier: { type: String, enum: ['free', 'basic', 'premium', 'enterprise'], default: 'free' },
  status: { type: String, enum: ['trial', 'active', 'past_due', 'suspended', 'canceled'], default: 'trial' },
  trialEndsAt: Date,
  currentPeriodStart: { type: Date, required: true },
  currentPeriodEnd: { type: Date, required: true },
  canceledAt: Date,
  limits: {
    maxStudents: { type: Number, default: 100 },
    maxTeachers: { type: Number, default: 20 },
    maxParents: { type: Number, default: 200 },
    storageGB: { type: Number, default: 5 },
    apiRequestsPerHour: { type: Number, default: 1000 }
  },
  features: {
    aiTools: { type: Boolean, default: false },
    gradeSheetDesigner: { type: Boolean, default: false },
    library: { type: Boolean, default: false },
    customBranding: { type: Boolean, default: false },
    ssoIntegration: { type: Boolean, default: false },
    prioritySupport: { type: Boolean, default: false }
  },
  pricing: {
    amount: { type: Number, default: 0 },
    currency: { type: String, default: 'USD' },
    interval: { type: String, enum: ['monthly', 'yearly'], default: 'monthly' }
  },
  paymentHistory: [{
    date: Date,
    amount: Number,
    status: String,
    invoiceId: String
  }]
}, { timestamps: true });

export const Subscription = mongoose.model<ISubscription>('Subscription', SubscriptionSchema);

// 2. Audit Logs
export interface IAuditLog extends Document {
  superAdminId: string;
  superAdminEmail: string;
  action: string;
  resource: string;
  resourceId?: string;
  schoolId?: string;
  details: any;
  ipAddress: string;
  userAgent: string;
  status: 'success' | 'failed';
  errorMessage?: string;
  timestamp: Date;
}

const AuditLogSchema = new Schema({
  superAdminId: { type: String, required: true },
  superAdminEmail: { type: String, required: true },
  action: { type: String, required: true },
  resource: { type: String, required: true },
  resourceId: String,
  schoolId: String,
  details: Schema.Types.Mixed,
  ipAddress: { type: String, required: true },
  userAgent: { type: String, required: true },
  status: { type: String, enum: ['success', 'failed'], required: true },
  errorMessage: String,
  timestamp: { type: Date, default: Date.now }
});

AuditLogSchema.index({ superAdminId: 1, timestamp: -1 });
AuditLogSchema.index({ schoolId: 1, timestamp: -1 });

export const AuditLog = mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);

// 3. Emergency Access
export interface IEmergencyAccess extends Document {
  superAdminId: string;
  schoolId: string;
  reason: string;
  justificationTicket?: string;
  requestedAt: Date;
  approvedAt?: Date;
  expiresAt: Date;
  accessedResources: Array<{
    resource: string;
    action: string;
    timestamp: Date;
  }>;
  status: 'requested' | 'approved' | 'active' | 'expired' | 'revoked';
  notificationSent: boolean;
}

const EmergencyAccessSchema = new Schema({
  superAdminId: { type: String, required: true },
  schoolId: { type: String, required: true },
  reason: { type: String, required: true },
  justificationTicket: String,
  requestedAt: { type: Date, default: Date.now },
  approvedAt: Date,
  expiresAt: { type: Date, required: true },
  accessedResources: [{
    resource: String,
    action: String,
    timestamp: Date
  }],
  status: { type: String, enum: ['requested', 'approved', 'active', 'expired', 'revoked'], default: 'requested' },
  notificationSent: { type: Boolean, default: false }
});

export const EmergencyAccess = mongoose.model<IEmergencyAccess>('EmergencyAccess', EmergencyAccessSchema);

// 4. Feature Flags
export interface IFeatureFlag extends Document {
  name: string;
  description: string;
  type: 'beta' | 'general_availability' | 'deprecated' | 'experimental' | 'regional';
  enabled: boolean;
  enabledSchools: string[];
  disabledSchools: string[];
  enabledRegions?: string[];
  rolloutPercentage: number;
  deprecationDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const FeatureFlagSchema = new Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  type: { type: String, enum: ['beta', 'general_availability', 'deprecated', 'experimental', 'regional'], required: true },
  enabled: { type: Boolean, default: false },
  enabledSchools: [{ type: String }],
  disabledSchools: [{ type: String }],
  enabledRegions: [{ type: String }],
  rolloutPercentage: { type: Number, default: 0, min: 0, max: 100 },
  deprecationDate: Date
}, { timestamps: true });

export const FeatureFlag = mongoose.model<IFeatureFlag>('FeatureFlag', FeatureFlagSchema);

// 5. Support Tickets
export interface ISupportTicket extends Document {
  ticketId: string;
  schoolId: string;
  schoolName: string;
  submittedBy: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in_progress' | 'waiting_on_customer' | 'resolved' | 'closed';
  category: 'technical' | 'billing' | 'feature_request' | 'bug' | 'other';
  subject: string;
  description: string;
  assignedTo?: string;
  slaDeadline: Date;
  responses: Array<{
    from: string;
    message: string;
    timestamp: Date;
    isInternal: boolean;
  }>;
  createdAt: Date;
  resolvedAt?: Date;
  closedAt?: Date;
}

const SupportTicketSchema = new Schema({
  ticketId: { type: String, required: true, unique: true },
  schoolId: { type: String, required: true },
  schoolName: { type: String, required: true },
  submittedBy: { type: String, required: true },
  priority: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  status: { type: String, enum: ['open', 'in_progress', 'waiting_on_customer', 'resolved', 'closed'], default: 'open' },
  category: { type: String, enum: ['technical', 'billing', 'feature_request', 'bug', 'other'], required: true },
  subject: { type: String, required: true },
  description: { type: String, required: true },
  assignedTo: String,
  slaDeadline: { type: Date, required: true },
  responses: [{
    from: String,
    message: String,
    timestamp: Date,
    isInternal: Boolean
  }],
  createdAt: { type: Date, default: Date.now },
  resolvedAt: Date,
  closedAt: Date
});

export const SupportTicket = mongoose.model<ISupportTicket>('SupportTicket', SupportTicketSchema);

// 6. API Keys
export interface IAPIKey extends Document {
  schoolId: string;
  keyName: string;
  keyHash: string;
  permissions: string[];
  rateLimit: number;
  usageCount: number;
  lastUsedAt?: Date;
  expiresAt?: Date;
  status: 'active' | 'revoked' | 'expired';
  createdBy: string;
  createdAt: Date;
}

const APIKeySchema = new Schema({
  schoolId: { type: String, required: true },
  keyName: { type: String, required: true },
  keyHash: { type: String, required: true, unique: true },
  permissions: [{ type: String }],
  rateLimit: { type: Number, default: 1000 },
  usageCount: { type: Number, default: 0 },
  lastUsedAt: Date,
  expiresAt: Date,
  status: { type: String, enum: ['active', 'revoked', 'expired'], default: 'active' },
  createdBy: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

export const APIKey = mongoose.model<IAPIKey>('APIKey', APIKeySchema);

// 7. Platform Metrics
export interface IPlatformMetrics extends Document {
  date: Date;
  totalSchools: number;
  activeSchools: number;
  trialSchools: number;
  suspendedSchools: number;
  totalUsers: number;
  totalStudents: number;
  totalTeachers: number;
  totalParents: number;
  totalStorageGB: number;
  apiRequests: number;
  averageResponseTime: number;
  uptime: number;
  revenue: {
    mrr: number;
    arr: number;
    newRevenue: number;
    expansionRevenue: number;
    churnRevenue: number;
  };
  createdAt: Date;
}

const PlatformMetricsSchema = new Schema({
  date: { type: Date, required: true, unique: true },
  totalSchools: { type: Number, default: 0 },
  activeSchools: { type: Number, default: 0 },
  trialSchools: { type: Number, default: 0 },
  suspendedSchools: { type: Number, default: 0 },
  totalUsers: { type: Number, default: 0 },
  totalStudents: { type: Number, default: 0 },
  totalTeachers: { type: Number, default: 0 },
  totalParents: { type: Number, default: 0 },
  totalStorageGB: { type: Number, default: 0 },
  apiRequests: { type: Number, default: 0 },
  averageResponseTime: { type: Number, default: 0 },
  uptime: { type: Number, default: 100 },
  revenue: {
    mrr: { type: Number, default: 0 },
    arr: { type: Number, default: 0 },
    newRevenue: { type: Number, default: 0 },
    expansionRevenue: { type: Number, default: 0 },
    churnRevenue: { type: Number, default: 0 }
  },
  createdAt: { type: Date, default: Date.now }
});

export const PlatformMetrics = mongoose.model<IPlatformMetrics>('PlatformMetrics', PlatformMetricsSchema);

// 8. Security Incidents
export interface ISecurityIncident extends Document {
  incidentId: string;
  type: 'breach' | 'ddos' | 'sql_injection' | 'brute_force' | 'phishing' | 'malware' | 'other';
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'detected' | 'investigating' | 'contained' | 'resolved' | 'closed';
  affectedSchools: string[];
  description: string;
  detectedAt: Date;
  containedAt?: Date;
  resolvedAt?: Date;
  actionsTaken: Array<{
    action: string;
    performedBy: string;
    timestamp: Date;
  }>;
  notificationsSent: boolean;
  postMortemReport?: string;
}

const SecurityIncidentSchema = new Schema({
  incidentId: { type: String, required: true, unique: true },
  type: { type: String, enum: ['breach', 'ddos', 'sql_injection', 'brute_force', 'phishing', 'malware', 'other'], required: true },
  severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], required: true },
  status: { type: String, enum: ['detected', 'investigating', 'contained', 'resolved', 'closed'], default: 'detected' },
  affectedSchools: [{ type: String }],
  description: { type: String, required: true },
  detectedAt: { type: Date, default: Date.now },
  containedAt: Date,
  resolvedAt: Date,
  actionsTaken: [{
    action: String,
    performedBy: String,
    timestamp: Date
  }],
  notificationsSent: { type: Boolean, default: false },
  postMortemReport: String
});

export const SecurityIncident = mongoose.model<ISecurityIncident>('SecurityIncident', SecurityIncidentSchema);

// 9. School Groups (Districts)
export interface ISchoolGroup extends Document {
  name: string;
  description: string;
  schoolIds: string[];
  settings: any;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const SchoolGroupSchema = new Schema({
  name: { type: String, required: true },
  description: { type: String },
  schoolIds: [{ type: String }],
  settings: Schema.Types.Mixed,
  createdBy: { type: String, required: true }
}, { timestamps: true });

export const SchoolGroup = mongoose.model<ISchoolGroup>('SchoolGroup', SchoolGroupSchema);

// 10. Webhooks
export interface IWebhook extends Document {
  schoolId: string;
  url: string;
  events: string[];
  secret: string;
  status: 'active' | 'disabled' | 'failed';
  failureCount: number;
  lastTriggeredAt?: Date;
  createdAt: Date;
}

const WebhookSchema = new Schema({
  schoolId: { type: String, required: true },
  url: { type: String, required: true },
  events: [{ type: String }],
  secret: { type: String, required: true },
  status: { type: String, enum: ['active', 'disabled', 'failed'], default: 'active' },
  failureCount: { type: Number, default: 0 },
  lastTriggeredAt: Date,
  createdAt: { type: Date, default: Date.now }
});

export const Webhook = mongoose.model<IWebhook>('Webhook', WebhookSchema);
