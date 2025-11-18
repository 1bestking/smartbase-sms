import { Timestamp } from 'firebase/firestore';

// ============================================
// AUDIT LOG TYPES
// ============================================

export interface FinancialAuditLog {
  id?: string;
  schoolId: string;
  transactionType: 'payment' | 'refund' | 'adjustment' | 'clearance' | 'fee_definition' | 'balance_update';
  action: 'create' | 'update' | 'delete' | 'approve' | 'reject' | 'verify';
  entityId: string; // ID of the payment/fee/balance being modified
  entityType: 'payment' | 'feeDefinition' | 'studentBalance' | 'feeThreshold';
  
  // Who performed the action
  performedBy: string; // User ID
  performedByName: string;
  performedByRole: string;
  performedByEmail?: string;
  
  // What changed
  previousData?: any; // Snapshot of data before change
  newData?: any; // Snapshot of data after change
  changes?: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
  
  // Why it happened
  reason?: string;
  notes?: string;
  
  // Verification & Integrity
  transactionHash?: string; // SHA-256 hash of transaction data
  previousHash?: string; // Hash of previous audit log (blockchain-style)
  verified: boolean;
  verificationStatus: 'pending' | 'verified' | 'flagged' | 'rejected';
  
  // Metadata
  ipAddress?: string;
  userAgent?: string;
  sessionId?: string;
  
  // Amount tracking (for payment-related actions)
  amountBefore?: number;
  amountAfter?: number;
  amountChanged?: number;
  currency?: string;
  
  // Approval tracking
  requiresApproval: boolean;
  approvalStatus?: 'pending' | 'approved' | 'rejected';
  approvedBy?: string[];
  approvedByNames?: string[];
  approvalNotes?: string[];
  
  // Timestamps
  createdAt: Timestamp;
  timestamp: number; // Unix timestamp for easy sorting
  
  // Flags
  isFlagged: boolean;
  flagReason?: string;
  flaggedBy?: string;
  flaggedAt?: Timestamp;
  
  // Immutability marker
  immutable: true; // Ensures this record cannot be modified
}

// ============================================
// PAYMENT VERIFICATION TYPES
// ============================================

export interface PaymentVerification {
  id?: string;
  paymentId: string;
  schoolId: string;
  studentId: string;
  
  // Verification details
  verificationHash: string; // Hash of payment data for integrity check
  referenceNumber: string; // Unique reference for this payment
  receiptNumber: string; // Official receipt number
  
  // Financial details
  amount: number;
  currency: string;
  paymentMethod: 'cash' | 'bank_transfer' | 'cheque' | 'mobile_money' | 'card' | 'online';
  
  // Verification status
  status: 'pending' | 'verified' | 'reconciled' | 'disputed' | 'reversed';
  verifiedBy?: string;
  verifiedByName?: string;
  verifiedAt?: Timestamp;
  
  // Reconciliation
  reconciledWith?: string; // Bank statement ID or external reference
  reconciledBy?: string;
  reconciledAt?: Timestamp;
  reconciliationNotes?: string;
  
  // Dispute tracking
  isDisputed: boolean;
  disputeReason?: string;
  disputedBy?: string;
  disputedAt?: Timestamp;
  disputeResolution?: string;
  disputeResolvedAt?: Timestamp;
  
  // Receipt data
  receiptGenerated: boolean;
  receiptGeneratedAt?: Timestamp;
  receiptUrl?: string;
  receiptQrCode?: string; // For verification via QR scan
  
  // Timestamps
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// ============================================
// FINANCIAL RECONCILIATION TYPES
// ============================================

export interface ReconciliationReport {
  id?: string;
  schoolId: string;
  reportType: 'daily' | 'weekly' | 'monthly' | 'custom' | 'on_demand';
  
  // Period
  startDate: Timestamp;
  endDate: Timestamp;
  periodLabel: string; // e.g., "January 2025"
  
  // Summary
  totalExpected: number;
  totalReceived: number;
  totalOutstanding: number;
  discrepancy: number; // Difference between expected and received
  
  // Transaction counts
  totalTransactions: number;
  verifiedTransactions: number;
  pendingTransactions: number;
  disputedTransactions: number;
  
  // Payment method breakdown
  cashPayments: number;
  bankTransfers: number;
  mobileMoneyPayments: number;
  cardPayments: number;
  chequePayments: number;
  
  // Discrepancies
  discrepancies: {
    type: 'missing_payment' | 'duplicate' | 'amount_mismatch' | 'unauthorized' | 'other';
    description: string;
    amount: number;
    transactionId?: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
  }[];
  
  // Status
  status: 'in_progress' | 'completed' | 'flagged' | 'approved';
  flaggedIssues: number;
  
  // Metadata
  generatedBy: string;
  generatedByName: string;
  generatedAt: Timestamp;
  approvedBy?: string;
  approvedAt?: Timestamp;
  
  // Export
  exportedAt?: Timestamp;
  exportFormat?: 'pdf' | 'excel' | 'csv' | 'json';
  exportUrl?: string;
}

// ============================================
// APPROVAL WORKFLOW TYPES
// ============================================

export interface ApprovalWorkflow {
  id?: string;
  schoolId: string;
  workflowType: 'payment_clearance' | 'refund' | 'fee_adjustment' | 'bulk_operation' | 'large_transaction';
  
  // Transaction details
  entityId: string; // Payment ID, etc.
  entityType: 'payment' | 'refund' | 'adjustment' | 'bulk_clearance';
  amount: number;
  currency: string;
  description: string;
  
  // Requester
  requestedBy: string;
  requestedByName: string;
  requestedByRole: string;
  requestedAt: Timestamp;
  requestReason: string;
  
  // Approval chain
  requiredApprovals: number; // Number of approvals needed
  currentApprovals: number;
  approvers: {
    userId: string;
    userName: string;
    role: string;
    status: 'pending' | 'approved' | 'rejected';
    decision?: 'approve' | 'reject';
    notes?: string;
    decidedAt?: Timestamp;
  }[];
  
  // Status
  status: 'pending' | 'approved' | 'rejected' | 'cancelled' | 'executed';
  finalDecision?: 'approved' | 'rejected';
  finalDecisionAt?: Timestamp;
  
  // Execution
  executedBy?: string;
  executedAt?: Timestamp;
  executionResult?: 'success' | 'failed';
  executionNotes?: string;
  
  // Timestamps
  createdAt: Timestamp;
  updatedAt: Timestamp;
  expiresAt?: Timestamp; // Auto-reject if not approved by this time
}

// ============================================
// FRAUD DETECTION TYPES
// ============================================

export interface FraudAlert {
  id?: string;
  schoolId: string;
  alertType: 'duplicate_payment' | 'unusual_amount' | 'unusual_frequency' | 'unauthorized_access' | 'data_manipulation' | 'suspicious_pattern';
  severity: 'low' | 'medium' | 'high' | 'critical';
  
  // Related entities
  entityType: 'payment' | 'user' | 'session' | 'transaction';
  entityId: string;
  relatedEntityIds?: string[];
  
  // Detection details
  detectedAt: Timestamp;
  detectionMethod: 'automated' | 'manual' | 'reported';
  confidenceScore: number; // 0-100, how confident we are this is fraud
  
  // Description
  title: string;
  description: string;
  evidence: string[];
  riskFactors: string[];
  
  // Status
  status: 'new' | 'investigating' | 'resolved' | 'false_positive' | 'confirmed_fraud';
  investigatedBy?: string;
  investigatedAt?: Timestamp;
  investigationNotes?: string;
  resolution?: string;
  resolvedAt?: Timestamp;
  
  // Actions taken
  actionsTaken: string[];
  preventiveMeasures?: string[];
  
  // Notifications
  notifiedUsers: string[];
  notifiedAt?: Timestamp;
  
  // Timestamps
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// ============================================
// RECEIPT TYPES
// ============================================

export interface OfficialReceipt {
  id?: string;
  receiptNumber: string; // Unique sequential number
  schoolId: string;
  
  // Payment details
  paymentId: string;
  studentId: string;
  studentName: string;
  grade?: number;
  
  // Financial details
  amount: number;
  currency: string;
  paymentMethod: string;
  feeCategory: string;
  feeName: string;
  description?: string;
  
  // Official stamps
  issuedBy: string;
  issuedByName: string;
  issuedAt: Timestamp;
  
  // Digital signature
  digitalSignature?: string; // Cryptographic signature
  verificationCode: string; // For manual verification
  qrCodeData: string; // Data encoded in QR code
  qrCodeUrl?: string; // URL to QR code image
  
  // School details
  schoolName: string;
  schoolLogo?: string;
  schoolAddress?: string;
  schoolContact?: string;
  
  // Status
  status: 'valid' | 'voided' | 'replaced';
  voidedBy?: string;
  voidedAt?: Timestamp;
  voidReason?: string;
  replacedBy?: string; // New receipt ID if replaced
  
  // PDF generation
  pdfGenerated: boolean;
  pdfUrl?: string;
  pdfGeneratedAt?: Timestamp;
  
  // Timestamps
  createdAt: Timestamp;
  lastVerifiedAt?: Timestamp;
  
  // Immutability
  immutable: true;
}

// ============================================
// UTILITY TYPES
// ============================================

export interface FinancialIntegrityCheck {
  status: 'passed' | 'failed' | 'warning';
  checks: {
    name: string;
    passed: boolean;
    message: string;
    severity: 'info' | 'warning' | 'error' | 'critical';
  }[];
  performedAt: Timestamp;
  performedBy: string;
}

export interface TransactionHash {
  entityId: string;
  entityType: string;
  data: any;
  hash: string;
  timestamp: number;
}
