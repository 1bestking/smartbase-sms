/**
 * Fee and Payment Management Service
 * Provides Firebase-integrated functions for managing fees, payments, and invoices
 */

import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { notifyPaymentReceived } from './paymentNotificationService';

// ============= INTERFACES =============

export interface FeeDefinition {
  id?: string;
  schoolId: string;
  name: string;
  description?: string;
  amount: number;
  currency: string;
  type: 'tuition' | 'transport' | 'meal' | 'exam' | 'uniform' | 'activity' | 'laboratory' | 'library' | 'sports' | 'other';
  frequency: 'one-time' | 'monthly' | 'quarterly' | 'termly' | 'annually';
  applicableGrades?: number[];
  applicableClasses?: string[];
  mandatory: boolean;
  dueDay?: number; // Day of month for recurring fees
  status: 'active' | 'inactive' | 'archived';
  createdAt?: any;
  updatedAt?: any;
  createdBy?: string;
}

export interface Payment {
  id?: string;
  schoolId: string;
  studentId: string;
  studentName: string;
  grade?: number;
  className?: string;
  classId?: string;
  feeDefinitionId?: string;
  feeName: string;
  feeCategory?: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'partial' | 'failed' | 'refunded' | 'cancelled';
  method?: 'cash' | 'card' | 'bank_transfer' | 'mobile_money' | 'cheque' | 'online';
  paymentMethod?: 'cash' | 'card' | 'bank_transfer' | 'mobile_money' | 'cheque' | 'online';
  referenceNumber?: string;
  transactionId?: string;
  receiptNumber?: string;
  description?: string;
  dueDate?: string;
  paidDate?: string;
  paidAmount?: number;
  remainingAmount?: number;
  processedBy?: string;
  processedByName?: string;
  notes?: string;
  type?: string;  // For backward compatibility with student payments page
  academicYear?: string;
  term?: string;
  semester?: string;
  parentId?: string;
  parentName?: string;
  parentEmail?: string;
  parentPhone?: string;
  completedAt?: any;
  createdAt?: any;
  updatedAt?: any;
}

export interface PaymentHistory {
  paymentId: string;
  action: 'created' | 'updated' | 'completed' | 'refunded' | 'cancelled';
  amount: number;
  performedBy: string;
  performedByName: string;
  timestamp: any;
  notes?: string;
}

export interface Invoice {
  id?: string;
  schoolId: string;
  studentId: string;
  studentName: string;
  invoiceNumber: string;
  items: InvoiceItem[];
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  currency: string;
  dueDate: string;
  status: 'draft' | 'sent' | 'paid' | 'partial' | 'overdue' | 'cancelled';
  generatedBy: string;
  generatedByName: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface InvoiceItem {
  feeDefinitionId: string;
  feeName: string;
  description?: string;
  amount: number;
  quantity: number;
}

// ============= FEE DEFINITION FUNCTIONS =============

/**
 * Create a new fee definition
 */
export const createFeeDefinition = async (
  feeData: Omit<FeeDefinition, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> => {
  try {
    const feesRef = collection(db, 'feeDefinitions');
    const newFee: FeeDefinition = {
      ...feeData,
      status: feeData.status || 'active',
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    const docRef = await addDoc(feesRef, newFee);
    console.log('Fee definition created with ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error creating fee definition:', error);
    throw error;
  }
};

/**
 * Get all fee definitions for a school
 */
export const getFeeDefinitions = async (
  schoolId: string,
  status?: 'active' | 'inactive' | 'archived'
): Promise<FeeDefinition[]> => {
  try {
    const feesRef = collection(db, 'feeDefinitions');
    let q = query(feesRef, where('schoolId', '==', schoolId));

    if (status) {
      q = query(q, where('status', '==', status));
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as FeeDefinition[];
  } catch (error) {
    console.error('Error fetching fee definitions:', error);
    throw error;
  }
};

/**
 * Get a single fee definition by ID
 */
export const getFeeDefinition = async (feeId: string): Promise<FeeDefinition | null> => {
  try {
    const feeRef = doc(db, 'feeDefinitions', feeId);
    const feeDoc = await getDoc(feeRef);
    
    if (feeDoc.exists()) {
      return { id: feeDoc.id, ...feeDoc.data() } as FeeDefinition;
    }
    return null;
  } catch (error) {
    console.error('Error fetching fee definition:', error);
    throw error;
  }
};

/**
 * Update a fee definition
 */
export const updateFeeDefinition = async (
  feeId: string,
  updates: Partial<FeeDefinition>
): Promise<void> => {
  try {
    const feeRef = doc(db, 'feeDefinitions', feeId);
    await updateDoc(feeRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    });
    console.log('Fee definition updated:', feeId);
  } catch (error) {
    console.error('Error updating fee definition:', error);
    throw error;
  }
};

/**
 * Delete a fee definition (soft delete by setting status to archived)
 */
export const deleteFeeDefinition = async (feeId: string): Promise<void> => {
  try {
    const feeRef = doc(db, 'feeDefinitions', feeId);
    await updateDoc(feeRef, {
      status: 'archived',
      updatedAt: Timestamp.now(),
    });
    console.log('Fee definition archived:', feeId);
  } catch (error) {
    console.error('Error deleting fee definition:', error);
    throw error;
  }
};

/**
 * Hard delete a fee definition (permanent)
 */
export const hardDeleteFeeDefinition = async (feeId: string): Promise<void> => {
  try {
    const feeRef = doc(db, 'feeDefinitions', feeId);
    await deleteDoc(feeRef);
    console.log('Fee definition permanently deleted:', feeId);
  } catch (error) {
    console.error('Error hard deleting fee definition:', error);
    throw error;
  }
};

// ============= PAYMENT FUNCTIONS =============

/**
 * Create a new payment record
 */
export const createPayment = async (
  paymentData: Omit<Payment, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> => {
  try {
    const paymentsRef = collection(db, 'payments');
    
    // Generate receipt number if payment is completed
    let receiptNumber = paymentData.receiptNumber;
    if (!receiptNumber && paymentData.status === 'completed') {
      receiptNumber = await generateReceiptNumber(paymentData.schoolId);
    }

    const newPayment: Payment = {
      ...paymentData,
      receiptNumber,
      remainingAmount: paymentData.amount - (paymentData.paidAmount || 0),
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    const docRef = await addDoc(paymentsRef, newPayment);
    console.log('Payment created with ID:', docRef.id);

    // Log payment history
    await logPaymentHistory({
      paymentId: docRef.id,
      action: 'created',
      amount: paymentData.amount,
      performedBy: paymentData.processedBy || 'system',
      performedByName: paymentData.processedByName || 'System',
      timestamp: Timestamp.now(),
      notes: paymentData.notes,
    });

    // Send notification to student if payment has been made
    if (paymentData.paidAmount && paymentData.paidAmount > 0) {
      try {
        await notifyPaymentReceived({
          schoolId: paymentData.schoolId,
          studentId: paymentData.studentId,
          studentName: paymentData.studentName,
          paymentId: docRef.id,
          amount: paymentData.amount,
          paidAmount: paymentData.paidAmount,
          feeName: paymentData.feeName,
          status: paymentData.status,
        });
      } catch (notifError) {
        console.error('Error sending payment notification:', notifError);
        // Don't fail the payment creation if notification fails
      }
    }

    // Auto-generate official receipt if payment is completed
    if (paymentData.status === 'completed' && paymentData.paidAmount && paymentData.paidAmount > 0) {
      try {
        const { generateReceiptForPayment } = await import('./receiptTemplateService');
        
        // Get school details if needed
        const schoolDoc = await getDoc(doc(db, 'schools', paymentData.schoolId));
        const schoolData = schoolDoc.data();
        
        const receipt = await generateReceiptForPayment({
          paymentId: docRef.id,
          schoolId: paymentData.schoolId,
          studentId: paymentData.studentId,
          studentName: paymentData.studentName,
          grade: paymentData.grade || '',
          amount: paymentData.paidAmount,
          currency: paymentData.currency || 'USD',
          paymentMethod: paymentData.paymentMethod || 'cash',
          feeCategory: paymentData.feeCategory || 'tuition',
          feeName: paymentData.feeName,
          description: paymentData.notes || paymentData.description || '',
          issuedBy: paymentData.processedBy || 'system',
          issuedByName: paymentData.processedByName || 'System',
          schoolName: schoolData?.name || '',
          schoolLogo: schoolData?.logoUrl || '',
          schoolAddress: schoolData?.address || '',
          schoolContact: schoolData?.contact || '',
        });
        
        console.log(`✅ Official receipt auto-generated: ${receipt.receiptNumber}`);
      } catch (receiptError) {
        console.error('Error generating official receipt:', receiptError);
        // Don't fail the payment creation if receipt generation fails
      }
    }

    return docRef.id;
  } catch (error) {
    console.error('Error creating payment:', error);
    throw error;
  }
};

/**
 * Get all payments for a school
 */
export const getPayments = async (
  schoolId: string,
  filters?: {
    studentId?: string;
    status?: string;
    dateFrom?: string;
    dateTo?: string;
  }
): Promise<Payment[]> => {
  try {
    const paymentsRef = collection(db, 'payments');
    let q = query(
      paymentsRef,
      where('schoolId', '==', schoolId),
      orderBy('createdAt', 'desc')
    );

    if (filters?.studentId) {
      q = query(q, where('studentId', '==', filters.studentId));
    }

    if (filters?.status) {
      q = query(q, where('status', '==', filters.status));
    }

    const snapshot = await getDocs(q);
    let payments = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Payment[];

    // Filter by date in memory (to avoid complex indexes)
    if (filters?.dateFrom || filters?.dateTo) {
      payments = payments.filter((payment) => {
        const paymentDate = payment.paidDate || payment.createdAt?.toDate?.()?.toISOString();
        if (filters.dateFrom && paymentDate < filters.dateFrom) return false;
        if (filters.dateTo && paymentDate > filters.dateTo) return false;
        return true;
      });
    }

    return payments;
  } catch (error) {
    console.error('Error fetching payments:', error);
    throw error;
  }
};

/**
 * Get payments for a specific student
 */
export const getStudentPayments = async (
  schoolId: string,
  studentId: string
): Promise<Payment[]> => {
  return getPayments(schoolId, { studentId });
};

/**
 * Update a payment
 */
export const updatePayment = async (
  paymentId: string,
  updates: Partial<Payment>,
  performedBy?: string,
  performedByName?: string
): Promise<void> => {
  try {
    const paymentRef = doc(db, 'payments', paymentId);
    
    // Calculate remaining amount if paidAmount is updated
    if (updates.paidAmount !== undefined) {
      const paymentDoc = await getDoc(paymentRef);
      const paymentData = paymentDoc.data() as Payment;
      updates.remainingAmount = paymentData.amount - updates.paidAmount;
      
      // Update status based on payment
      if (updates.paidAmount >= paymentData.amount) {
        updates.status = 'completed';
      } else if (updates.paidAmount > 0) {
        updates.status = 'partial';
      }
    }

    await updateDoc(paymentRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    });

    // Log payment history
    if (performedBy) {
      await logPaymentHistory({
        paymentId,
        action: 'updated',
        amount: updates.paidAmount || 0,
        performedBy,
        performedByName: performedByName || 'Unknown',
        timestamp: Timestamp.now(),
        notes: updates.notes,
      });
    }

    // Send notification to student if paidAmount was updated
    if (updates.paidAmount !== undefined && updates.paidAmount > 0) {
      try {
        const paymentDoc = await getDoc(paymentRef);
        const paymentData = paymentDoc.data() as Payment;
        
        await notifyPaymentReceived({
          schoolId: paymentData.schoolId,
          studentId: paymentData.studentId,
          studentName: paymentData.studentName,
          paymentId,
          amount: paymentData.amount,
          paidAmount: updates.paidAmount,
          feeName: paymentData.feeName,
          status: updates.status || paymentData.status,
        });
      } catch (notifError) {
        console.error('Error sending payment notification:', notifError);
        // Don't fail the payment update if notification fails
      }
    }

    console.log('Payment updated:', paymentId);
  } catch (error) {
    console.error('Error updating payment:', error);
    throw error;
  }
};

/**
 * Complete a payment
 */
export const completePayment = async (
  paymentId: string,
  paymentDetails: {
    method: Payment['method'];
    referenceNumber?: string;
    transactionId?: string;
    paidAmount: number;
    processedBy: string;
    processedByName: string;
    notes?: string;
  }
): Promise<void> => {
  try {
    const paymentRef = doc(db, 'payments', paymentId);
    
    // Get the payment data first
    const paymentDoc = await getDoc(paymentRef);
    if (!paymentDoc.exists()) {
      throw new Error('Payment not found');
    }
    const paymentData = paymentDoc.data() as Payment;
    
    const receiptNumber = await generateReceiptNumber('');

    await updateDoc(paymentRef, {
      status: 'completed',
      method: paymentDetails.method,
      referenceNumber: paymentDetails.referenceNumber,
      transactionId: paymentDetails.transactionId,
      paidAmount: paymentDetails.paidAmount,
      paidDate: new Date().toISOString().split('T')[0],
      receiptNumber,
      processedBy: paymentDetails.processedBy,
      processedByName: paymentDetails.processedByName,
      notes: paymentDetails.notes,
      updatedAt: Timestamp.now(),
    });

    // Log payment history
    await logPaymentHistory({
      paymentId,
      action: 'completed',
      amount: paymentDetails.paidAmount,
      performedBy: paymentDetails.processedBy,
      performedByName: paymentDetails.processedByName,
      timestamp: Timestamp.now(),
      notes: paymentDetails.notes,
    });

    // Auto-generate receipt using the receipt generation service
    console.log('\n📧 ATTEMPTING AUTO-RECEIPT GENERATION...');
    console.log('Payment ID:', paymentId);
    console.log('School ID:', paymentData.schoolId);
    console.log('Student ID:', paymentData.studentId);
    console.log('Student Name:', paymentData.studentName);
    
    try {
      const { generateReceiptFromPayment } = await import('./receiptGenerationService');
      const { getReceiptSettings } = await import('./receiptSettingsService');
      
      // Check if auto-generation is enabled
      const settings = await getReceiptSettings(paymentData.schoolId);
      
      console.log('🔧 Receipt Settings:', {
        exists: !!settings,
        autoGenerateEnabled: settings?.autoGenerateEnabled,
        selectedTemplateId: settings?.selectedTemplateId,
        selectedTemplateName: settings?.selectedTemplateName,
      });
      
      if (settings && settings.autoGenerateEnabled && settings.selectedTemplateId) {
        // Prepare payment data for receipt generation
        const receiptPaymentData = {
          id: paymentId,
          studentId: paymentData.studentId,
          studentName: paymentData.studentName,
          grade: paymentData.grade,
          classId: paymentData.classId,
          className: paymentData.className,
          feeId: paymentData.feeDefinitionId,
          feeName: paymentData.feeName,
          feeCategory: paymentData.feeCategory || 'General',
          amount: paymentData.amount,
          amountPaid: paymentDetails.paidAmount,
          paymentMethod: paymentDetails.method,
          transactionRef: paymentDetails.transactionId || paymentDetails.referenceNumber,
          paymentDate: new Date(),
          isPartialPayment: paymentDetails.paidAmount < paymentData.amount,
          schoolId: paymentData.schoolId,
          academicYear: paymentData.academicYear || new Date().getFullYear().toString(),
          term: paymentData.term,
          semester: paymentData.semester,
          currency: paymentData.currency || 'USD',
          parentId: paymentData.parentId,
          parentName: paymentData.parentName,
          parentEmail: paymentData.parentEmail,
          parentPhone: paymentData.parentPhone,
          processedBy: paymentDetails.processedBy,
          processedByName: paymentDetails.processedByName,
          notes: paymentDetails.notes,
        };
        
        console.log('⚡ Generating receipt now...');
        
        // Generate the receipt
        const receipt = await generateReceiptFromPayment(
          receiptPaymentData,
          paymentDetails.processedBy
        );
        
        console.log('\n🎉 🎉 🎉 RECEIPT AUTO-GENERATED SUCCESSFULLY! 🎉 🎉 🎉');
        console.log('Receipt Number:', receipt.receiptNumber);
        console.log('Receipt ID:', receipt.id);
        console.log('Student will see this receipt in their "My Receipts" page NOW!');
        console.log('Real-time listener will detect this receipt within 1-2 seconds\n');
      } else {
        console.error('\n❌ RECEIPT AUTO-GENERATION BLOCKED!');
        console.error('Reason: Auto-generation disabled or no template selected');
        console.error('To fix:');
        console.error('1. Go to Admin Dashboard → Receipts → Settings (gear icon)');
        console.error('2. Enable "Auto Generate Receipts"');
        console.error('3. Select a receipt template');
        console.error('4. Save settings\n');
      }
    } catch (receiptError) {
      // Don't fail payment completion if receipt generation fails
      console.error('\n❌❌❌ ERROR GENERATING RECEIPT ❌❌❌');
      console.error('Payment was completed successfully, but receipt generation failed!');
      console.error('Error details:', receiptError);
      console.error('Stack trace:', (receiptError as Error).stack);
      console.error('\n');
    }

    console.log('Payment completed:', paymentId);
  } catch (error) {
    console.error('Error completing payment:', error);
    throw error;
  }
};

/**
 * Refund a payment
 */
export const refundPayment = async (
  paymentId: string,
  refundDetails: {
    reason: string;
    processedBy: string;
    processedByName: string;
  }
): Promise<void> => {
  try {
    const paymentRef = doc(db, 'payments', paymentId);
    const paymentDoc = await getDoc(paymentRef);
    const paymentData = paymentDoc.data() as Payment;

    await updateDoc(paymentRef, {
      status: 'refunded',
      notes: `Refunded: ${refundDetails.reason}`,
      updatedAt: Timestamp.now(),
    });

    // Log payment history
    await logPaymentHistory({
      paymentId,
      action: 'refunded',
      amount: paymentData.paidAmount || paymentData.amount,
      performedBy: refundDetails.processedBy,
      performedByName: refundDetails.processedByName,
      timestamp: Timestamp.now(),
      notes: refundDetails.reason,
    });

    console.log('Payment refunded:', paymentId);
  } catch (error) {
    console.error('Error refunding payment:', error);
    throw error;
  }
};

/**
 * Cancel a payment
 */
export const cancelPayment = async (
  paymentId: string,
  cancelDetails: {
    reason: string;
    processedBy: string;
    processedByName: string;
  }
): Promise<void> => {
  try {
    const paymentRef = doc(db, 'payments', paymentId);

    await updateDoc(paymentRef, {
      status: 'cancelled',
      notes: `Cancelled: ${cancelDetails.reason}`,
      updatedAt: Timestamp.now(),
    });

    // Log payment history
    await logPaymentHistory({
      paymentId,
      action: 'cancelled',
      amount: 0,
      performedBy: cancelDetails.processedBy,
      performedByName: cancelDetails.processedByName,
      timestamp: Timestamp.now(),
      notes: cancelDetails.reason,
    });

    console.log('Payment cancelled:', paymentId);
  } catch (error) {
    console.error('Error cancelling payment:', error);
    throw error;
  }
};

/**
 * Get payment history for a payment
 */
export const getPaymentHistory = async (paymentId: string): Promise<PaymentHistory[]> => {
  try {
    const historyRef = collection(db, 'paymentHistory');
    const q = query(
      historyRef,
      where('paymentId', '==', paymentId),
      orderBy('timestamp', 'desc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      ...doc.data(),
    })) as PaymentHistory[];
  } catch (error) {
    console.error('Error fetching payment history:', error);
    throw error;
  }
};

/**
 * Log payment history
 */
const logPaymentHistory = async (history: PaymentHistory): Promise<void> => {
  try {
    const historyRef = collection(db, 'paymentHistory');
    await addDoc(historyRef, history);
  } catch (error) {
    console.error('Error logging payment history:', error);
  }
};

/**
 * Generate receipt number
 */
const generateReceiptNumber = async (schoolId: string): Promise<string> => {
  const prefix = 'RCP';
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${prefix}-${timestamp}-${random}`;
};

// ============= PAYMENT STATISTICS =============

/**
 * Get payment summary for a school
 */
export const getPaymentSummary = async (
  schoolId: string,
  dateFrom?: string,
  dateTo?: string
): Promise<{
  total: number;
  paid: number;
  pending: number;
  overdue: number;
  completionRate: number;
}> => {
  try {
    const payments = await getPayments(schoolId, { dateFrom, dateTo });

    const total = payments.reduce((sum, p) => sum + p.amount, 0);
    const paid = payments
      .filter((p) => p.status === 'completed')
      .reduce((sum, p) => sum + (p.paidAmount || p.amount), 0);
    const pending = payments
      .filter((p) => p.status === 'pending')
      .reduce((sum, p) => sum + p.amount, 0);

    const today = new Date().toISOString().split('T')[0];
    const overdue = payments
      .filter((p) => p.status === 'pending' && p.dueDate && p.dueDate < today)
      .reduce((sum, p) => sum + p.amount, 0);

    return {
      total,
      paid,
      pending,
      overdue,
      completionRate: total > 0 ? (paid / total) * 100 : 0,
    };
  } catch (error) {
    console.error('Error calculating payment summary:', error);
    throw error;
  }
};

/**
 * Get payment statistics by type
 */
export const getPaymentStatsByType = async (
  schoolId: string
): Promise<Record<string, number>> => {
  try {
    const feeDefinitions = await getFeeDefinitions(schoolId, 'active');
    const payments = await getPayments(schoolId);

    const statsByType: Record<string, number> = {};

    payments.forEach((payment) => {
      const fee = feeDefinitions.find((f) => f.id === payment.feeDefinitionId);
      const type = fee?.type || 'other';
      statsByType[type] = (statsByType[type] || 0) + (payment.paidAmount || 0);
    });

    return statsByType;
  } catch (error) {
    console.error('Error calculating payment stats by type:', error);
    throw error;
  }
};

// ============= BULK OPERATIONS =============

/**
 * Create bulk payments for multiple students
 */
export const createBulkPayments = async (
  paymentsData: Omit<Payment, 'id' | 'createdAt' | 'updatedAt'>[]
): Promise<string[]> => {
  try {
    const batch = writeBatch(db);
    const paymentIds: string[] = [];

    for (const paymentData of paymentsData) {
      const paymentRef = doc(collection(db, 'payments'));
      const newPayment: Payment = {
        ...paymentData,
        remainingAmount: paymentData.amount - (paymentData.paidAmount || 0),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };
      batch.set(paymentRef, newPayment);
      paymentIds.push(paymentRef.id);
    }

    await batch.commit();
    console.log('Bulk payments created:', paymentIds.length);
    return paymentIds;
  } catch (error) {
    console.error('Error creating bulk payments:', error);
    throw error;
  }
};

export default {
  createFeeDefinition,
  getFeeDefinitions,
  getFeeDefinition,
  updateFeeDefinition,
  deleteFeeDefinition,
  hardDeleteFeeDefinition,
  createPayment,
  getPayments,
  getStudentPayments,
  updatePayment,
  completePayment,
  refundPayment,
  cancelPayment,
  getPaymentHistory,
  getPaymentSummary,
  getPaymentStatsByType,
  createBulkPayments,
};
