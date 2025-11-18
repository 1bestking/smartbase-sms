export interface Invoice {
  id: string;
  invoiceNumber: string;
  schoolId: string;
  schoolName: string;
  
  // Billing period
  billingPeriodStart: Date;
  billingPeriodEnd: Date;
  
  // Amount
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  currency: string;
  
  // Items
  items: {
    description: string;
    quantity: number;
    unitPrice: number;
    amount: number;
    subscriptionTier?: string;
  }[];
  
  // Discount details
  discountCode?: string;
  discountType?: 'percentage' | 'fixed';
  discountAmount?: number;
  
  // Status
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled' | 'refunded';
  dueDate: Date;
  paidDate?: Date;
  
  // Payment
  paymentMethod?: string;
  transactionId?: string;
  
  // Communication
  sentDate?: Date;
  remindersSent: number;
  lastReminderDate?: Date;
  
  // Metadata
  notes?: string;
  metadata?: Record<string, any>;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface Payment {
  id: string;
  invoiceId: string;
  schoolId: string;
  
  // Amount
  amount: number;
  currency: string;
  
  // Payment details
  paymentMethod: 'credit_card' | 'debit_card' | 'bank_transfer' | 'paypal' | 'stripe' | 'check';
  transactionId: string;
  
  // Status
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
  
  // Card details (masked)
  cardLast4?: string;
  cardBrand?: string;
  
  // Processing
  processedAt?: Date;
  failureReason?: string;
  refundedAt?: Date;
  refundAmount?: number;
  refundReason?: string;
  
  // Receipt
  receiptUrl?: string;
  receiptNumber?: string;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface PromoCode {
  id: string;
  code: string;
  description: string;
  
  // Discount
  discountType: 'percentage' | 'fixed' | 'free_trial';
  discountValue: number; // percentage or amount
  durationMonths?: number; // null = one-time
  
  // Validity
  validFrom: Date;
  validUntil: Date;
  maxUses: number;
  currentUses: number;
  
  // Restrictions
  allowedTiers?: ('free' | 'basic' | 'premium' | 'enterprise')[];
  newCustomersOnly: boolean;
  minimumSubscriptionMonths?: number;
  
  // Status
  active: boolean;
  
  // Tracking
  usedBy: {
    schoolId: string;
    usedAt: Date;
    discountApplied: number;
  }[];
  
  createdAt: Date;
  updatedAt: Date;
}

export interface RevenueAnalytics {
  id: string;
  period: 'daily' | 'weekly' | 'monthly' | 'yearly';
  startDate: Date;
  endDate: Date;
  
  // Revenue
  totalRevenue: number;
  mrr: number; // Monthly Recurring Revenue
  arr: number; // Annual Recurring Revenue
  
  // Breakdown by tier
  revenueByTier: {
    tier: 'free' | 'basic' | 'premium' | 'enterprise';
    revenue: number;
    schoolCount: number;
    averageRevenuePerSchool: number;
  }[];
  
  // Customer metrics
  newSchools: number;
  cancelledSchools: number;
  upgrades: number;
  downgrades: number;
  churnRate: number; // percentage
  
  // Growth metrics
  growthRate: number; // percentage
  netRevenue: number; // after refunds
  expansionRevenue: number; // from upgrades
  contractionRevenue: number; // from downgrades
  
  // Lifetime value
  averageLTV: number;
  averageCustomerLifetimeMonths: number;
  
  // Payment metrics
  successfulPayments: number;
  failedPayments: number;
  paymentSuccessRate: number; // percentage
  
  calculatedAt: Date;
}

export interface Referral {
  id: string;
  referrerSchoolId: string;
  referrerSchoolName: string;
  
  // Referred school
  referredSchoolId?: string; // null until signup
  referredSchoolEmail: string;
  
  // Status
  status: 'invited' | 'signed_up' | 'active' | 'expired';
  invitedAt: Date;
  signedUpAt?: Date;
  activatedAt?: Date;
  
  // Rewards
  referrerReward: number; // credit amount or months free
  referrerRewardType: 'credit' | 'free_months' | 'discount';
  referrerRewardApplied: boolean;
  referrerRewardAppliedAt?: Date;
  
  referredReward: number;
  referredRewardType: 'credit' | 'free_months' | 'discount';
  referredRewardApplied: boolean;
  referredRewardAppliedAt?: Date;
  
  // Expiry
  expiresAt: Date;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface Discount {
  id: string;
  schoolId: string;
  type: 'promo_code' | 'referral' | 'non_profit' | 'volume' | 'loyalty' | 'manual';
  
  // Discount details
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  description: string;
  
  // Application
  appliedTo: 'subscription' | 'invoice';
  appliedAt: Date;
  expiresAt?: Date;
  
  // Reference
  promoCodeId?: string;
  referralId?: string;
  approvedBy?: string;
  reason?: string;
  
  // Status
  active: boolean;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface DunningManagement {
  id: string;
  schoolId: string;
  invoiceId: string;
  
  // Payment failure
  failureCount: number;
  firstFailureDate: Date;
  lastFailureDate: Date;
  
  // Dunning state
  state: 'first_failure' | 'second_failure' | 'third_failure' | 'suspended' | 'resolved';
  
  // Actions taken
  remindersSent: number;
  lastReminderDate?: Date;
  featuresRestricted: boolean;
  restrictedAt?: Date;
  accountSuspended: boolean;
  suspendedAt?: Date;
  
  // Resolution
  resolved: boolean;
  resolvedAt?: Date;
  resolutionMethod?: 'payment_received' | 'manual_override' | 'subscription_cancelled';
  
  // Next action
  nextActionDate: Date;
  nextActionType: 'send_reminder' | 'restrict_features' | 'suspend_account' | 'cancel_subscription';
  
  createdAt: Date;
  updatedAt: Date;
}
