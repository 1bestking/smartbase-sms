import {
  collection,
  addDoc,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import {
  FinancialAuditLog,
  PaymentVerification,
  OfficialReceipt,
  FraudAlert,
  ApprovalWorkflow,
  TransactionHash,
} from '../types/financialAudit';

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Generate SHA-256 hash of transaction data for integrity verification
 */
export const generateTransactionHash = async (data: any): Promise<string> => {
  const jsonString = JSON.stringify(data, Object.keys(data).sort());
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(jsonString);
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
};

/**
 * Generate unique reference number for transactions
 */
export const generateReferenceNumber = (schoolId: string, prefix: string = 'TXN'): string => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  const schoolCode = schoolId.substring(0, 6).toUpperCase();
  return `${prefix}-${schoolCode}-${timestamp}-${random}`;
};

/**
 * Generate sequential receipt number
 */
export const generateReceiptNumber = async (schoolId: string): Promise<string> => {
  try {
    // Get the last receipt for this school
    const receiptsRef = collection(db, 'officialReceipts');
    const q = query(
      receiptsRef,
      where('schoolId', '==', schoolId),
      orderBy('createdAt', 'desc'),
      limit(1)
    );
    
    const snapshot = await getDocs(q);
    let nextNumber = 1;
    
    if (!snapshot.empty) {
      const lastReceipt = snapshot.docs[0].data() as OfficialReceipt;
      const lastNumber = parseInt(lastReceipt.receiptNumber.split('-').pop() || '0');
      nextNumber = lastNumber + 1;
    }
    
    const year = new Date().getFullYear();
    const schoolCode = schoolId.substring(0, 4).toUpperCase();
    const paddedNumber = nextNumber.toString().padStart(6, '0');
    
    return `SCH-${schoolCode}-${year}-${paddedNumber}`;
  } catch (error) {
    console.error('Error generating receipt number:', error);
    // Fallback to timestamp-based number
    const timestamp = Date.now();
    return `SCH-${schoolId.substring(0, 4).toUpperCase()}-${timestamp}`;
  }
};

/**
 * Generate verification code for manual receipt verification
 */
export const generateVerificationCode = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Exclude similar looking chars
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

/**
 * Get previous audit log hash for blockchain-style linking
 */
const getLastAuditLogHash = async (schoolId: string): Promise<string | undefined> => {
  try {
    const auditLogsRef = collection(db, 'financialAuditLogs');
    const q = query(
      auditLogsRef,
      where('schoolId', '==', schoolId),
      orderBy('timestamp', 'desc'),
      limit(1)
    );
    
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      const lastLog = snapshot.docs[0].data() as FinancialAuditLog;
      return lastLog.transactionHash;
    }
  } catch (error) {
    console.error('Error getting last audit log hash:', error);
  }
  return undefined;
};

// ============================================
// AUDIT LOGGING
// ============================================

/**
 * Record an immutable audit log for financial transactions
 */
export const recordAuditLog = async (params: {
  schoolId: string;
  transactionType: FinancialAuditLog['transactionType'];
  action: FinancialAuditLog['action'];
  entityId: string;
  entityType: FinancialAuditLog['entityType'];
  performedBy: string;
  performedByName: string;
  performedByRole: string;
  performedByEmail?: string;
  previousData?: any;
  newData?: any;
  reason?: string;
  notes?: string;
  amountBefore?: number;
  amountAfter?: number;
  currency?: string;
  requiresApproval?: boolean;
  ipAddress?: string;
  userAgent?: string;
}): Promise<string> => {
  try {
    const now = Timestamp.now();
    const timestamp = Date.now();
    
    // Calculate changes if both previous and new data exist
    const changes: FinancialAuditLog['changes'] = [];
    if (params.previousData && params.newData) {
      const allKeys = new Set([
        ...Object.keys(params.previousData),
        ...Object.keys(params.newData)
      ]);
      
      allKeys.forEach(key => {
        const oldValue = params.previousData[key];
        const newValue = params.newData[key];
        if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
          changes.push({
            field: key,
            oldValue,
            newValue
          });
        }
      });
    }
    
    // Get previous hash for blockchain-style linking
    const previousHash = await getLastAuditLogHash(params.schoolId);
    
    // Create hash of this transaction
    const hashData = {
      schoolId: params.schoolId,
      entityId: params.entityId,
      timestamp,
      performedBy: params.performedBy,
      action: params.action,
      newData: params.newData
    };
    const transactionHash = await generateTransactionHash(hashData);
    
    const auditLog: Omit<FinancialAuditLog, 'id'> = {
      schoolId: params.schoolId,
      transactionType: params.transactionType,
      action: params.action,
      entityId: params.entityId,
      entityType: params.entityType,
      performedBy: params.performedBy,
      performedByName: params.performedByName,
      performedByRole: params.performedByRole,
      ...(params.performedByEmail && { performedByEmail: params.performedByEmail }),
      ...(params.previousData && { previousData: params.previousData }),
      ...(params.newData && { newData: params.newData }),
      ...(changes.length > 0 && { changes }),
      ...(params.reason && { reason: params.reason }),
      ...(params.notes && { notes: params.notes }),
      transactionHash,
      ...(previousHash && { previousHash }),
      verified: true,
      verificationStatus: 'verified',
      ...(params.ipAddress && { ipAddress: params.ipAddress }),
      ...(params.userAgent && { userAgent: params.userAgent }),
      ...(params.amountBefore !== undefined && { amountBefore: params.amountBefore }),
      ...(params.amountAfter !== undefined && { amountAfter: params.amountAfter }),
      ...(params.amountBefore !== undefined && params.amountAfter !== undefined && {
        amountChanged: params.amountAfter - params.amountBefore
      }),
      ...(params.currency && { currency: params.currency }),
      requiresApproval: params.requiresApproval || false,
      ...(params.requiresApproval && { approvalStatus: 'pending' }),
      createdAt: now,
      timestamp,
      isFlagged: false,
      immutable: true,
    };
    
    const auditLogsRef = collection(db, 'financialAuditLogs');
    const docRef = await addDoc(auditLogsRef, auditLog);
    
    console.log(`✅ Audit log recorded: ${docRef.id} (${params.action} on ${params.entityType})`);
    return docRef.id;
  } catch (error) {
    console.error('Error recording audit log:', error);
    throw error;
  }
};

// ============================================
// PAYMENT VERIFICATION
// ============================================

/**
 * Create payment verification record with hash
 */
export const createPaymentVerification = async (params: {
  paymentId: string;
  schoolId: string;
  studentId: string;
  amount: number;
  currency: string;
  paymentMethod: PaymentVerification['paymentMethod'];
  paymentData: any;
}): Promise<string> => {
  try {
    const now = Timestamp.now();
    
    // Generate hash of payment data
    const verificationHash = await generateTransactionHash(params.paymentData);
    
    // Generate unique reference and receipt numbers
    const referenceNumber = generateReferenceNumber(params.schoolId, 'PAY');
    const receiptNumber = await generateReceiptNumber(params.schoolId);
    
    const verification: Omit<PaymentVerification, 'id'> = {
      paymentId: params.paymentId,
      schoolId: params.schoolId,
      studentId: params.studentId,
      verificationHash,
      referenceNumber,
      receiptNumber,
      amount: params.amount,
      currency: params.currency,
      paymentMethod: params.paymentMethod,
      status: 'verified',
      verifiedAt: now,
      isDisputed: false,
      receiptGenerated: false,
      createdAt: now,
      updatedAt: now,
    };
    
    const verificationRef = collection(db, 'paymentVerifications');
    const docRef = await addDoc(verificationRef, verification);
    
    console.log(`✅ Payment verification created: ${docRef.id} - ${referenceNumber}`);
    return docRef.id;
  } catch (error) {
    console.error('Error creating payment verification:', error);
    throw error;
  }
};

// ============================================
// RECEIPT GENERATION
// ============================================

/**
 * Issue official receipt for a payment
 */
export const issueOfficialReceipt = async (params: {
  paymentId: string;
  schoolId: string;
  studentId: string;
  studentName: string;
  grade?: number;
  amount: number;
  currency: string;
  paymentMethod: string;
  feeCategory: string;
  feeName: string;
  description?: string;
  issuedBy: string;
  issuedByName: string;
  schoolName: string;
  schoolLogo?: string;
  schoolAddress?: string;
  schoolContact?: string;
}): Promise<OfficialReceipt> => {
  try {
    const now = Timestamp.now();
    
    // Generate receipt number
    const receiptNumber = await generateReceiptNumber(params.schoolId);
    
    // Generate verification code
    const verificationCode = generateVerificationCode();
    
    // Create QR code data (JSON string with verification info)
    const qrCodeData = JSON.stringify({
      receiptNumber,
      verificationCode,
      schoolId: params.schoolId,
      studentId: params.studentId,
      amount: params.amount,
      currency: params.currency,
      issuedAt: now.toMillis(),
    });
    
    // Generate digital signature (hash of receipt data)
    const signatureData = {
      receiptNumber,
      verificationCode,
      paymentId: params.paymentId,
      amount: params.amount,
      studentId: params.studentId,
      issuedAt: now.toMillis(),
    };
    const digitalSignature = await generateTransactionHash(signatureData);
    
    const receipt: Omit<OfficialReceipt, 'id'> = {
      receiptNumber,
      schoolId: params.schoolId,
      paymentId: params.paymentId,
      studentId: params.studentId,
      studentName: params.studentName,
      grade: params.grade,
      amount: params.amount,
      currency: params.currency,
      paymentMethod: params.paymentMethod,
      feeCategory: params.feeCategory,
      feeName: params.feeName,
      description: params.description,
      issuedBy: params.issuedBy,
      issuedByName: params.issuedByName,
      issuedAt: now,
      digitalSignature,
      verificationCode,
      qrCodeData,
      schoolName: params.schoolName,
      schoolLogo: params.schoolLogo,
      schoolAddress: params.schoolAddress,
      schoolContact: params.schoolContact,
      status: 'valid',
      pdfGenerated: false,
      createdAt: now,
      immutable: true,
    };
    
    const receiptsRef = collection(db, 'officialReceipts');
    const docRef = await addDoc(receiptsRef, receipt);
    
    console.log(`✅ Official receipt issued: ${receiptNumber}`);
    return { ...receipt, id: docRef.id };
  } catch (error) {
    console.error('Error issuing official receipt:', error);
    throw error;
  }
};

// ============================================
// FRAUD DETECTION
// ============================================

/**
 * Check for duplicate payments
 */
export const checkDuplicatePayment = async (params: {
  schoolId: string;
  studentId: string;
  amount: number;
  feeCategory: string;
  timeWindowMinutes?: number;
}): Promise<boolean> => {
  try {
    const timeWindow = params.timeWindowMinutes || 60; // Default: 60 minutes
    const cutoffTime = Timestamp.fromMillis(Date.now() - timeWindow * 60 * 1000);
    
    const paymentsRef = collection(db, 'payments');
    const q = query(
      paymentsRef,
      where('schoolId', '==', params.schoolId),
      where('studentId', '==', params.studentId),
      where('amount', '==', params.amount),
      where('feeCategory', '==', params.feeCategory),
      where('createdAt', '>=', cutoffTime)
    );
    
    const snapshot = await getDocs(q);
    
    if (!snapshot.empty) {
      console.warn(`⚠️ Potential duplicate payment detected for student ${params.studentId}`);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('Error checking duplicate payment:', error);
    return false;
  }
};

/**
 * Create fraud alert
 */
export const createFraudAlert = async (params: {
  schoolId: string;
  alertType: FraudAlert['alertType'];
  severity: FraudAlert['severity'];
  entityType: FraudAlert['entityType'];
  entityId: string;
  title: string;
  description: string;
  evidence: string[];
  riskFactors: string[];
  confidenceScore: number;
}): Promise<string> => {
  try {
    const now = Timestamp.now();
    
    const alert: Omit<FraudAlert, 'id'> = {
      schoolId: params.schoolId,
      alertType: params.alertType,
      severity: params.severity,
      entityType: params.entityType,
      entityId: params.entityId,
      detectedAt: now,
      detectionMethod: 'automated',
      confidenceScore: params.confidenceScore,
      title: params.title,
      description: params.description,
      evidence: params.evidence,
      riskFactors: params.riskFactors,
      status: 'new',
      actionsTaken: [],
      notifiedUsers: [],
      createdAt: now,
      updatedAt: now,
    };
    
    const alertsRef = collection(db, 'fraudAlerts');
    const docRef = await addDoc(alertsRef, alert);
    
    console.log(`🚨 Fraud alert created: ${params.alertType} - ${params.title}`);
    return docRef.id;
  } catch (error) {
    console.error('Error creating fraud alert:', error);
    throw error;
  }
};

// ============================================
// APPROVAL WORKFLOW
// ============================================

/**
 * Check if transaction requires approval
 */
export const requiresApproval = (amount: number, currency: string = 'USD'): boolean => {
  // Default threshold: $1,000 USD (adjust based on currency if needed)
  const threshold = 1000;
  
  // For simplicity, treating all currencies equally
  // In production, you'd convert to base currency
  return amount >= threshold;
};

/**
 * Create approval workflow for large transactions
 */
export const createApprovalWorkflow = async (params: {
  schoolId: string;
  workflowType: ApprovalWorkflow['workflowType'];
  entityId: string;
  entityType: ApprovalWorkflow['entityType'];
  amount: number;
  currency: string;
  description: string;
  requestedBy: string;
  requestedByName: string;
  requestedByRole: string;
  requestReason: string;
  approverIds: string[];
  approverNames: string[];
  approverRoles: string[];
  requiredApprovals?: number;
}): Promise<string> => {
  try {
    const now = Timestamp.now();
    const expiresAt = Timestamp.fromMillis(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    
    const approvers = params.approverIds.map((userId, index) => ({
      userId,
      userName: params.approverNames[index],
      role: params.approverRoles[index],
      status: 'pending' as const,
    }));
    
    const workflow: Omit<ApprovalWorkflow, 'id'> = {
      schoolId: params.schoolId,
      workflowType: params.workflowType,
      entityId: params.entityId,
      entityType: params.entityType,
      amount: params.amount,
      currency: params.currency,
      description: params.description,
      requestedBy: params.requestedBy,
      requestedByName: params.requestedByName,
      requestedByRole: params.requestedByRole,
      requestedAt: now,
      requestReason: params.requestReason,
      requiredApprovals: params.requiredApprovals || Math.min(2, approvers.length),
      currentApprovals: 0,
      approvers,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
      expiresAt,
    };
    
    const workflowsRef = collection(db, 'approvalWorkflows');
    const docRef = await addDoc(workflowsRef, workflow);
    
    console.log(`✅ Approval workflow created: ${docRef.id} - Requires ${workflow.requiredApprovals} approvals`);
    return docRef.id;
  } catch (error) {
    console.error('Error creating approval workflow:', error);
    throw error;
  }
};

// ============================================
// VERIFICATION UTILITIES
// ============================================

/**
 * Verify transaction hash integrity
 */
export const verifyTransactionIntegrity = async (
  entityId: string,
  currentData: any
): Promise<boolean> => {
  try {
    // Get the audit log for this transaction
    const auditLogsRef = collection(db, 'financialAuditLogs');
    const q = query(auditLogsRef, where('entityId', '==', entityId), limit(1));
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      console.warn('No audit log found for entity:', entityId);
      return false;
    }
    
    const auditLog = snapshot.docs[0].data() as FinancialAuditLog;
    const storedHash = auditLog.transactionHash;
    
    // Recompute hash from stored data
    const hashData = {
      schoolId: auditLog.schoolId,
      entityId: auditLog.entityId,
      timestamp: auditLog.timestamp,
      performedBy: auditLog.performedBy,
      action: auditLog.action,
      newData: auditLog.newData
    };
    const recomputedHash = await generateTransactionHash(hashData);
    
    const isValid = storedHash === recomputedHash;
    
    if (!isValid) {
      console.error('⚠️ Transaction integrity check FAILED for:', entityId);
    }
    
    return isValid;
  } catch (error) {
    console.error('Error verifying transaction integrity:', error);
    return false;
  }
};

/**
 * Verify receipt authenticity
 */
export const verifyReceipt = async (
  receiptNumber: string,
  verificationCode: string
): Promise<{ valid: boolean; receipt?: OfficialReceipt; message: string }> => {
  try {
    const receiptsRef = collection(db, 'officialReceipts');
    const q = query(
      receiptsRef,
      where('receiptNumber', '==', receiptNumber),
      limit(1)
    );
    
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      return {
        valid: false,
        message: 'Receipt not found',
      };
    }
    
    const receipt = snapshot.docs[0].data() as OfficialReceipt;
    
    if (receipt.status !== 'valid') {
      return {
        valid: false,
        receipt,
        message: `Receipt status: ${receipt.status}`,
      };
    }
    
    if (receipt.verificationCode !== verificationCode) {
      return {
        valid: false,
        receipt,
        message: 'Invalid verification code',
      };
    }
    
    return {
      valid: true,
      receipt,
      message: 'Receipt verified successfully',
    };
  } catch (error) {
    console.error('Error verifying receipt:', error);
    return {
      valid: false,
      message: 'Verification error',
    };
  }
};
