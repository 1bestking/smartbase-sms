// Payment Security & Audit Types

export type AuditAction = 
  | 'payment_created'
  | 'payment_edited'
  | 'payment_deleted'
  | 'payment_viewed'
  | 'refund_initiated'
  | 'refund_approved'
  | 'refund_rejected'
  | 'payment_voided'
  | 'receipt_generated'
  | 'receipt_resent'
  | 'approval_requested'
  | 'approval_granted'
  | 'approval_denied'
  | 'session_opened'
  | 'session_closed'
  | 'reconciliation_started'
  | 'reconciliation_completed';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: AuditAction;
  entityType: 'payment' | 'refund' | 'session' | 'approval';
  entityId: string;
  performedBy: {
    userId: string;
    userName: string;
    userRole: string;
  };
  details: {
    description: string;
    oldValue?: any;
    newValue?: any;
    reason?: string;
    ipAddress?: string;
    userAgent?: string;
  };
  metadata?: {
    studentId?: string;
    studentName?: string;
    amount?: number;
    method?: string;
    [key: string]: any;
  };
}

export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';
export type ApprovalType = 'large_payment' | 'refund' | 'void' | 'backdated_payment' | 'override';

export interface PaymentApproval {
  id: string;
  type: ApprovalType;
  status: ApprovalStatus;
  paymentId?: string;
  amount: number;
  studentId: string;
  studentName: string;
  requestedBy: {
    userId: string;
    userName: string;
    userRole: string;
  };
  requestedAt: string;
  reason: string;
  approvers: Array<{
    userId: string;
    userName: string;
    userRole: string;
    decision: 'approved' | 'rejected';
    decidedAt: string;
    notes?: string;
  }>;
  requiredApprovals: number;
  currentApprovals: number;
  metadata?: any;
}

export interface DuplicatePaymentWarning {
  isDuplicate: boolean;
  confidence: 'high' | 'medium' | 'low';
  matchingPayments: Array<{
    paymentId: string;
    studentId: string;
    amount: number;
    method: string;
    timestamp: string;
    timeDifferenceMinutes: number;
  }>;
  message: string;
}

export interface PaymentReceipt {
  id: string;
  receiptNumber: string; // Sequential, unique
  paymentId: string;
  studentId: string;
  studentName: string;
  amount: number;
  paymentMethod: string;
  feeType: string;
  timestamp: string;
  issuedBy: {
    userId: string;
    userName: string;
  };
  qrCode: string; // For verification
  status: 'issued' | 'voided' | 'resent';
  pdfUrl?: string;
  emailSent?: boolean;
  emailSentAt?: string;
}

export interface PaymentSession {
  id: string;
  operatorId: string;
  operatorName: string;
  startTime: string;
  endTime?: string;
  status: 'open' | 'closed' | 'reconciled';
  openingBalance: number;
  expectedClosingBalance: number;
  actualClosingBalance?: number;
  variance?: number;
  transactionCount: number;
  totalCash: number;
  totalDigital: number;
  reconciliationNotes?: string;
  reconciledBy?: {
    userId: string;
    userName: string;
  };
  reconciledAt?: string;
}

export interface PaymentLimits {
  operatorMaxSingleTransaction: number;
  operatorDailyLimit: number;
  requireApprovalAbove: number;
  refundRequiresApproval: boolean;
  voidRequiresApproval: boolean;
  backdatingAllowed: boolean;
  backdatingMaxDays: number;
}

// Utility type for extended PaymentRecord
export interface SecurePaymentRecord {
  id: string;
  studentId: string;
  title: string;
  amount: number;
  method: 'Cash' | 'Card' | 'Bank Transfer' | 'Mobile Money' | 'Check';
  time: string;
  status: 'completed' | 'pending_approval' | 'voided' | 'refunded';
  createdBy: {
    userId: string;
    userName: string;
  };
  approvalId?: string;
  receiptNumber?: string;
  receiptId?: string;
  sessionId?: string;
  locked: boolean; // Cannot edit after 24hrs
  voidReason?: string;
  voidedBy?: {
    userId: string;
    userName: string;
  };
  voidedAt?: string;
  refundAmount?: number;
  refundReason?: string;
  refundedBy?: {
    userId: string;
    userName: string;
  };
  refundedAt?: string;
  notes?: string;
}
