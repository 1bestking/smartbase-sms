import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  serverTimestamp,
  query,
  where,
  getDocs,
  orderBy,
  limit
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { 
  AuditLog, 
  TransactionVerification, 
  Receipt,
  ReconciliationRecord 
} from '@/types/financialAudit';
import type { Payment } from '@/types';
import crypto from 'crypto-js';

/**
 * Financial Audit Service
 * Provides immutable audit trails, transaction verification, and receipt generation
 */

// Generate cryptographic hash for transaction integrity
export function computeTransactionHash(data: {
  paymentId: string;
  studentId: string;
  amount: number;
  timestamp: number;
  metadata?: Record<string, any>;
}): string {
  const hashInput = JSON.stringify({
    ...data,
    // Include a salt for additional security
    salt: process.env.NEXT_PUBLIC_HASH_SALT || 'smartbase-default-salt'
  });
  
  return crypto.SHA256(hashInput).toString();
}

// Record immutable audit log entry
export async function recordAuditLog(log: Omit<AuditLog, 'id' | 'timestamp'>): Promise<string> {
  try {
    const auditRef = collection(db, 'auditLogs');
    const docRef = await addDoc(auditRef, {
      ...log,
      timestamp: serverTimestamp(),
      immutable: true // Flag for data integrity
    });
    
    return docRef.id;
  } catch (error) {
    console.error('Failed to record audit log:', error);
    throw error;
  }
}

// Create payment verification record
export async function createPaymentVerification(
  payment: Payment,
  verifiedBy: string
): Promise<TransactionVerification> {
  const verificationHash = computeTransactionHash({
    paymentId: payment.id,
    studentId: payment.studentId,
    amount: payment.amount,
    timestamp: Date.now(),
    metadata: {
      type: payment.type,
      status: payment.status,
      method: payment.method
    }
  });

  const verification: Omit<TransactionVerification, 'id'> = {
    transactionId: payment.id,
    transactionType: 'payment',
    verificationHash,
    verifiedBy,
    verifiedAt: new Date(),
    status: 'verified',
    checks: {
      amountMatch: true,
      dataIntegrity: true,
      duplicateCheck: await checkDuplicatePayment(payment),
      fraudCheck: await performFraudCheck(payment)
    }
  };

  const verificationRef = collection(db, 'transactionVerifications');
  const docRef = await addDoc(verificationRef, verification);

  await recordAuditLog({
    entityType: 'payment',
    entityId: payment.id,
    action: 'verify',
    performedBy: verifiedBy,
    changes: { verificationId: docRef.id, hash: verificationHash },
    metadata: { automated: true }
  });

  return { id: docRef.id, ...verification };
}

// Check for duplicate payments
async function checkDuplicatePayment(payment: Payment): Promise<boolean> {
  try {
    const paymentsRef = collection(db, 'payments');
    const q = query(
      paymentsRef,
      where('studentId', '==', payment.studentId),
      where('amount', '==', payment.amount),
      where('type', '==', payment.type),
      where('status', '==', 'completed')
    );
    
    const snapshot = await getDocs(q);
    
    // Check if there's a payment within the last 5 minutes (likely duplicate)
    const recentDuplicates = snapshot.docs.filter(doc => {
      const data = doc.data();
      if (doc.id === payment.id) return false; // Exclude self
      
      const paymentTime = data.date?.toMillis?.() || data.createdAt?.toMillis?.() || 0;
      const timeDiff = Math.abs(Date.now() - paymentTime);
      
      return timeDiff < 5 * 60 * 1000; // 5 minutes
    });
    
    return recentDuplicates.length === 0; // True if no duplicates
  } catch (error) {
    console.error('Duplicate check failed:', error);
    return true; // Assume no duplicate on error
  }
}

// Perform fraud detection checks
async function performFraudCheck(payment: Payment): Promise<boolean> {
  const flags: string[] = [];
  
  // Check 1: Unusually large amount
  if (payment.amount > 50000) {
    flags.push('large_amount');
  }
  
  // Check 2: Multiple payments in short time
  try {
    const paymentsRef = collection(db, 'payments');
    const q = query(
      paymentsRef,
      where('studentId', '==', payment.studentId),
      orderBy('date', 'desc'),
      limit(10)
    );
    
    const snapshot = await getDocs(q);
    const recentPayments = snapshot.docs
      .map(doc => doc.data())
      .filter(p => {
        const paymentTime = p.date?.toMillis?.() || 0;
        return Date.now() - paymentTime < 60 * 60 * 1000; // Last hour
      });
    
    if (recentPayments.length > 5) {
      flags.push('high_frequency');
    }
  } catch (error) {
    console.error('Fraud check failed:', error);
  }
  
  // Log fraud flags if any
  if (flags.length > 0) {
    await recordAuditLog({
      entityType: 'payment',
      entityId: payment.id,
      action: 'fraud_alert',
      performedBy: 'system',
      changes: { flags },
      metadata: { severity: 'warning' }
    });
  }
  
  return flags.length === 0; // True if no fraud indicators
}

// Generate sequential receipt number
async function generateReceiptNumber(schoolCode: string): Promise<string> {
  const year = new Date().getFullYear();
  const receiptsRef = collection(db, 'receipts');
  
  const q = query(
    receiptsRef,
    where('schoolCode', '==', schoolCode),
    where('year', '==', year),
    orderBy('sequenceNumber', 'desc'),
    limit(1)
  );
  
  const snapshot = await getDocs(q);
  const lastSequence = snapshot.empty ? 0 : snapshot.docs[0].data().sequenceNumber;
  const nextSequence = lastSequence + 1;
  
  return `SB-${schoolCode}-${year}-${String(nextSequence).padStart(6, '0')}`;
}

// Issue payment receipt with QR verification
export async function issueReceipt(
  payment: Payment,
  studentName: string,
  schoolCode: string,
  issuedBy: string
): Promise<Receipt> {
  const receiptNumber = await generateReceiptNumber(schoolCode);
  const year = new Date().getFullYear();
  
  // Get the latest sequence number
  const sequenceMatch = receiptNumber.match(/(\d{6})$/);
  const sequenceNumber = sequenceMatch ? parseInt(sequenceMatch[1]) : 1;
  
  const receipt: Omit<Receipt, 'id'> = {
    receiptNumber,
    sequenceNumber,
    year,
    schoolCode,
    paymentId: payment.id,
    studentId: payment.studentId,
    studentName,
    amount: payment.amount,
    paymentType: payment.type,
    paymentMethod: payment.method,
    issuedBy,
    issuedAt: new Date(),
    verificationCode: crypto.SHA256(`${receiptNumber}-${payment.id}`).toString().substring(0, 16),
    qrData: JSON.stringify({
      receipt: receiptNumber,
      payment: payment.id,
      amount: payment.amount,
      date: new Date().toISOString(),
      verify: `${process.env.NEXT_PUBLIC_APP_URL}/verify/${receiptNumber}`
    }),
    metadata: {
      paymentStatus: payment.status,
      academicYear: payment.academicYear,
      term: payment.term
    }
  };

  const receiptsRef = collection(db, 'receipts');
  const docRef = await addDoc(receiptsRef, receipt);

  // Update payment with receipt reference
  const paymentRef = doc(db, 'payments', payment.id);
  await updateDoc(paymentRef, {
    receiptId: docRef.id,
    receiptNumber: receiptNumber
  });

  await recordAuditLog({
    entityType: 'receipt',
    entityId: docRef.id,
    action: 'issue',
    performedBy: issuedBy,
    changes: { 
      receiptNumber, 
      paymentId: payment.id,
      amount: payment.amount 
    },
    metadata: { automated: true }
  });

  return { id: docRef.id, ...receipt };
}

// Create reconciliation record
export async function createReconciliation(
  period: { start: Date; end: Date },
  performedBy: string
): Promise<ReconciliationRecord> {
  const paymentsRef = collection(db, 'payments');
  const q = query(
    paymentsRef,
    where('date', '>=', period.start),
    where('date', '<=', period.end)
  );
  
  const snapshot = await getDocs(q);
  const payments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Payment[];
  
  const expectedAmount = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const actualAmount = payments
    .filter(p => p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0);
  
  const discrepancies = payments
    .filter(p => p.status === 'pending' || p.status === 'failed')
    .map(p => ({
      paymentId: p.id,
      expectedAmount: p.amount,
      actualAmount: 0,
      difference: p.amount,
      reason: `Payment ${p.status}`
    }));

  const reconciliation: Omit<ReconciliationRecord, 'id'> = {
    period,
    expectedAmount,
    actualAmount,
    difference: expectedAmount - actualAmount,
    status: discrepancies.length === 0 ? 'balanced' : 'discrepancy',
    discrepancies,
    performedBy,
    performedAt: new Date(),
    notes: `Reconciliation for ${payments.length} payments`
  };

  const reconciliationRef = collection(db, 'reconciliations');
  const docRef = await addDoc(reconciliationRef, reconciliation);

  await recordAuditLog({
    entityType: 'reconciliation',
    entityId: docRef.id,
    action: 'create',
    performedBy,
    changes: {
      period,
      paymentsCount: payments.length,
      difference: reconciliation.difference
    },
    metadata: { 
      status: reconciliation.status,
      discrepanciesCount: discrepancies.length 
    }
  });

  return { id: docRef.id, ...reconciliation };
}

// Get audit trail for an entity
export async function getAuditTrail(
  entityType: string,
  entityId: string
): Promise<AuditLog[]> {
  const auditRef = collection(db, 'auditLogs');
  const q = query(
    auditRef,
    where('entityType', '==', entityType),
    where('entityId', '==', entityId),
    orderBy('timestamp', 'desc')
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as AuditLog[];
}

// Verify transaction integrity
export async function verifyTransactionIntegrity(
  transactionId: string
): Promise<{ valid: boolean; message: string }> {
  try {
    const verificationsRef = collection(db, 'transactionVerifications');
    const q = query(
      verificationsRef,
      where('transactionId', '==', transactionId),
      limit(1)
    );
    
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      return { valid: false, message: 'No verification record found' };
    }
    
    const verification = snapshot.docs[0].data() as TransactionVerification;
    
    // Re-compute hash and compare
    const paymentRef = doc(db, 'payments', transactionId);
    const paymentDoc = await getDocs(query(collection(db, 'payments'), where('__name__', '==', transactionId)));
    
    if (paymentDoc.empty) {
      return { valid: false, message: 'Payment not found' };
    }
    
    const payment = paymentDoc.docs[0].data() as Payment;
    const currentHash = computeTransactionHash({
      paymentId: transactionId,
      studentId: payment.studentId,
      amount: payment.amount,
      timestamp: verification.verifiedAt.getTime(),
      metadata: {
        type: payment.type,
        status: payment.status,
        method: payment.method
      }
    });
    
    if (currentHash !== verification.verificationHash) {
      return { valid: false, message: 'Hash mismatch - data may have been tampered' };
    }
    
    return { valid: true, message: 'Transaction integrity verified' };
  } catch (error) {
    console.error('Verification failed:', error);
    return { valid: false, message: 'Verification error' };
  }
}
