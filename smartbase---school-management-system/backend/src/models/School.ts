export interface School {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  contactEmail: string;
  contactPhone: string;
  
  // Admin account
  adminEmail: string;
  adminName: string;
  adminPhone: string;
  
  // Licensing
  subscriptionTier: 'free' | 'basic' | 'premium' | 'enterprise';
  maxStudents: number;
  maxTeachers: number;
  maxParents: number;
  maxOperators: number;
  storageQuotaGB: number;
  
  // Trial & billing
  trialStartDate?: Date;
  trialEndDate?: Date;
  subscriptionStartDate?: Date;
  subscriptionEndDate?: Date;
  billingStatus: 'active' | 'trial' | 'overdue' | 'suspended' | 'cancelled';
  lastPaymentDate?: Date;
  nextBillingDate?: Date;
  
  // Status
  status: 'active' | 'suspended' | 'archived';
  activatedAt?: Date;
  suspendedAt?: Date;
  suspensionReason?: string;
  
  // Features
  enabledFeatures: string[];
  disabledFeatures: string[];
  
  // Multi-school management
  districtId?: string;
  districtName?: string;
  
  // Usage stats
  currentStudents: number;
  currentTeachers: number;
  currentParents: number;
  currentOperators: number;
  storageUsedGB: number;
  lastLoginDate?: Date;
  
  // API & integration
  apiKey?: string;
  apiRateLimit: number; // requests per hour
  webhooksEnabled: boolean;
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  
  // Metadata
  metadata?: Record<string, any>;
}

export interface District {
  id: string;
  name: string;
  description?: string;
  schoolIds: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface SchoolTransfer {
  id: string;
  studentId: string;
  fromSchoolId: string;
  toSchoolId: string;
  transferDate: Date;
  status: 'pending' | 'approved' | 'completed' | 'rejected';
  reason?: string;
  approvedBy?: string;
  createdAt: Date;
  updatedAt: Date;
  auditTrail: {
    action: string;
    performedBy: string;
    timestamp: Date;
    details?: string;
  }[];
}

export interface SubscriptionTier {
  name: 'free' | 'basic' | 'premium' | 'enterprise';
  maxStudents: number;
  maxTeachers: number;
  storageQuotaGB: number;
  priceMonthly: number;
  priceYearly: number;
  features: string[];
  apiRateLimit: number;
}

export const subscriptionTiers: SubscriptionTier[] = [
  {
    name: 'free',
    maxStudents: 100,
    maxTeachers: 10,
    storageQuotaGB: 5,
    priceMonthly: 0,
    priceYearly: 0,
    features: ['basic_grading', 'attendance', 'announcements'],
    apiRateLimit: 100
  },
  {
    name: 'basic',
    maxStudents: 500,
    maxTeachers: 50,
    storageQuotaGB: 50,
    priceMonthly: 99,
    priceYearly: 990,
    features: ['basic_grading', 'attendance', 'announcements', 'payments', 'documents', 'library'],
    apiRateLimit: 500
  },
  {
    name: 'premium',
    maxStudents: -1, // unlimited
    maxTeachers: -1,
    storageQuotaGB: 500,
    priceMonthly: 299,
    priceYearly: 2990,
    features: ['all_features', 'ai_tools', 'grade_designer', 'custom_branding', 'api_access', 'priority_support'],
    apiRateLimit: 2000
  },
  {
    name: 'enterprise',
    maxStudents: -1,
    maxTeachers: -1,
    storageQuotaGB: -1, // unlimited
    priceMonthly: 999,
    priceYearly: 9990,
    features: ['all_features', 'white_label', 'sso', 'dedicated_support', 'custom_integrations', 'sla_guarantee'],
    apiRateLimit: 10000
  }
];
