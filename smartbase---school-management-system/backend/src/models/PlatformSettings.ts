export interface PlatformSettings {
  id: string;
  
  // Default configurations for new schools
  defaultGradeScale: {
    name: string;
    type: 'letter' | 'numeric' | 'percentage';
    ranges: {
      grade: string;
      minScore: number;
      maxScore: number;
    }[];
  };
  
  defaultFeeCategories: {
    name: string;
    description: string;
    mandatory: boolean;
  }[];
  
  defaultRolesAndPermissions: {
    role: string;
    permissions: string[];
  }[];
  
  defaultDocumentRequirements: {
    name: string;
    description: string;
    required: boolean;
    applicableTo: ('student' | 'teacher' | 'parent')[];
  }[];
  
  // Platform branding
  platformName: string;
  platformLogo: string;
  supportEmail: string;
  supportPhone?: string;
  helpCenterUrl: string;
  poweredByBranding: boolean;
  
  // Global limits
  maxSchoolsPerDistrict: number;
  maxFileUploadSizeMB: number;
  sessionTimeoutMinutes: number;
  
  // Email settings
  emailFromName: string;
  emailFromAddress: string;
  emailReplyTo: string;
  
  // Security
  passwordMinLength: number;
  passwordRequireUppercase: boolean;
  passwordRequireLowercase: boolean;
  passwordRequireNumber: boolean;
  passwordRequireSpecialChar: boolean;
  passwordExpiryDays?: number;
  maxLoginAttempts: number;
  lockoutDurationMinutes: number;
  
  // Compliance
  dataRetentionYears: number;
  enableGDPR: boolean;
  enableCOPPA: boolean;
  enableFERPA: boolean;
  defaultDataRegion: string;
  
  updatedAt: Date;
  updatedBy: string;
}

export interface FeatureFlag {
  id: string;
  name: string;
  key: string;
  description: string;
  
  // Status
  status: 'development' | 'beta' | 'ga' | 'deprecated';
  enabled: boolean;
  
  // Rollout
  rolloutPercentage: number; // 0-100
  rolloutStrategy: 'all' | 'whitelist' | 'percentage' | 'tier_based';
  
  // Targeting
  enabledForSchools?: string[]; // school IDs
  enabledForTiers?: ('free' | 'basic' | 'premium' | 'enterprise')[];
  enabledForRegions?: string[]; // country codes
  
  // Dependencies
  dependsOn?: string[]; // other feature flag keys
  conflicts?: string[]; // incompatible feature flags
  
  // Lifecycle
  releaseDate?: Date;
  betaStartDate?: Date;
  gaDate?: Date;
  deprecationDate?: Date;
  sunsetDate?: Date;
  
  // Impact
  category: 'ai' | 'grading' | 'payments' | 'communication' | 'analytics' | 'integration' | 'ui' | 'security';
  breakingChange: boolean;
  requiresRestart: boolean;
  
  // Metadata
  documentationUrl?: string;
  owner: string;
  tags: string[];
  
  createdAt: Date;
  updatedAt: Date;
}

export interface PlatformAnnouncement {
  id: string;
  title: string;
  message: string;
  type: 'maintenance' | 'feature' | 'security' | 'policy' | 'incident' | 'general';
  
  // Priority
  priority: 'info' | 'warning' | 'critical';
  requiresAcknowledgment: boolean;
  
  // Targeting
  targetAudience: 'all' | 'tier_specific' | 'school_specific';
  targetSchools?: string[];
  targetTiers?: ('free' | 'basic' | 'premium' | 'enterprise')[];
  
  // Scheduling
  publishAt: Date;
  expiresAt?: Date;
  
  // Status
  status: 'draft' | 'scheduled' | 'published' | 'expired';
  publishedAt?: Date;
  
  // Delivery
  channels: ('in_app' | 'email' | 'sms')[];
  emailSent: boolean;
  emailSentAt?: Date;
  
  // Engagement
  views: number;
  acknowledgments: number;
  acknowledgedBy: {
    schoolId: string;
    userId: string;
    acknowledgedAt: Date;
  }[];
  
  // Links
  actionUrl?: string;
  actionLabel?: string;
  
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  schoolId: string;
  schoolName: string;
  
  // Reporter
  reportedBy: string; // user ID
  reporterName: string;
  reporterEmail: string;
  reporterRole: string;
  
  // Issue
  subject: string;
  description: string;
  category: 'technical' | 'billing' | 'feature_request' | 'bug' | 'question' | 'other';
  priority: 'low' | 'medium' | 'high' | 'critical';
  
  // Status
  status: 'open' | 'in_progress' | 'waiting_on_customer' | 'waiting_on_support' | 'resolved' | 'closed';
  
  // Assignment
  assignedTo?: string; // support agent ID
  assignedAt?: Date;
  
  // SLA
  slaLevel: 'standard' | 'priority' | 'enterprise';
  slaResponseTimeHours: number;
  slaResolutionTimeHours: number;
  firstResponseAt?: Date;
  resolvedAt?: Date;
  slaMet: boolean;
  
  // Communication
  messages: {
    id: string;
    from: string;
    fromType: 'customer' | 'support' | 'system';
    message: string;
    timestamp: Date;
    attachments?: string[];
  }[];
  
  // Escalation
  escalated: boolean;
  escalatedAt?: Date;
  escalatedTo?: string;
  escalationReason?: string;
  
  // Resolution
  resolution?: string;
  satisfactionRating?: 1 | 2 | 3 | 4 | 5;
  satisfactionComment?: string;
  
  // Tags
  tags: string[];
  
  createdAt: Date;
  updatedAt: Date;
  closedAt?: Date;
}

export interface OnboardingCampaign {
  id: string;
  name: string;
  description: string;
  
  // Trigger
  triggerEvent: 'school_created' | 'first_login' | 'feature_enabled' | 'trial_start';
  
  // Steps
  steps: {
    step: number;
    title: string;
    content: string;
    channels: ('in_app' | 'email')[];
    delayDays: number;
    completionRequired: boolean;
    completionAction?: string;
  }[];
  
  // Targeting
  targetTiers?: ('free' | 'basic' | 'premium' | 'enterprise')[];
  targetRegions?: string[];
  
  // Status
  active: boolean;
  
  // Metrics
  totalEnrolled: number;
  totalCompleted: number;
  averageCompletionDays: number;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface KnowledgeBaseArticle {
  id: string;
  title: string;
  slug: string;
  content: string;
  
  // Organization
  category: string;
  subcategory?: string;
  tags: string[];
  
  // Targeting
  audience: 'all' | 'admin' | 'teacher' | 'parent' | 'student' | 'super_admin';
  tier?: ('free' | 'basic' | 'premium' | 'enterprise')[];
  
  // Status
  status: 'draft' | 'published' | 'archived';
  publishedAt?: Date;
  
  // Content
  excerpt: string;
  contentType: 'article' | 'tutorial' | 'video' | 'faq';
  videoUrl?: string;
  attachments?: string[];
  
  // SEO
  metaDescription?: string;
  keywords?: string[];
  
  // Engagement
  views: number;
  helpful: number;
  notHelpful: number;
  
  // Related
  relatedArticles?: string[]; // article IDs
  
  // Versioning
  version: number;
  previousVersionId?: string;
  
  author: string;
  createdAt: Date;
  updatedAt: Date;
}
