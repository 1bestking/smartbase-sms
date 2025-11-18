/**
 * Payment Processor Service
 * Integrates with fee thresholds to automatically update student balances
 */

import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDoc,
  getDocs,
  query,
  where,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { FeeCategory, StudentFeeBalance } from '../types/feeThreshold';
import { Payment } from './feeService';
import { notifyPaymentReceived } from './paymentNotificationService';

/**
 * Map payment type to FeeCategory
 */
const mapPaymentTypeToCategory = (
  paymentType: string
): FeeCategory | null => {
  const mapping: Record<string, FeeCategory> = {
    tuition: 'tuition',
    transport: 'transport',
    meal: 'meal',
    exam: 'exam',
    uniform: 'uniform',
    activity: 'activity',
    laboratory: 'laboratory',
    library: 'library',
    sports: 'sports',
    technology: 'technology',
    other: 'miscellaneous',
  };

  return mapping[paymentType] || null;
};

/**
 * Process payment and update student fee balance
 */
export const processPaymentWithBalance = async (
  paymentData: Omit<Payment, 'id' | 'createdAt' | 'updatedAt'>,
  feeCategory?: FeeCategory
): Promise<string> => {
  try {
    // Create the payment record
    const paymentsRef = collection(db, 'payments');
    const newPayment: Payment = {
      ...paymentData,
      remainingAmount: paymentData.amount - (paymentData.paidAmount || 0),
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    const docRef = await addDoc(paymentsRef, newPayment);
    console.log('Payment created with ID:', docRef.id);

    // Determine fee category
    const category =
      feeCategory ||
      mapPaymentTypeToCategory(paymentData.feeName.toLowerCase());

    // Update student balance if category is mapped and payment amount > 0
    if (category && paymentData.paidAmount && paymentData.paidAmount > 0) {
      try {
        await updateStudentBalanceForPayment({
          schoolId: paymentData.schoolId,
          studentId: paymentData.studentId,
          category,
          paidAmount: paymentData.paidAmount,
          paymentId: docRef.id,
        });
      } catch (balanceError) {
        console.error('Error updating student balance:', balanceError);
        // Don't fail payment if balance update fails
      }
    }

    // Send notification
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
      }
    }

    return docRef.id;
  } catch (error) {
    console.error('Error processing payment with balance:', error);
    throw error;
  }
};

/**
 * Update student balance when payment is made
 */
export const updateStudentBalanceForPayment = async (params: {
  schoolId: string;
  studentId: string;
  category: FeeCategory;
  paidAmount: number;
  paymentId: string;
}): Promise<void> => {
  const { schoolId, studentId, category, paidAmount, paymentId } = params;

  try {
    // Get student balance
    const balancesRef = collection(db, 'schools', schoolId, 'studentFeeBalances');
    const q = query(balancesRef, where('studentId', '==', studentId));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      console.warn(
        `No balance record found for student ${studentId}. Balance update skipped.`
      );
      return;
    }

    const balanceDoc = snapshot.docs[0];
    const balanceData = balanceDoc.data() as StudentFeeBalance;

    // Find or create category balance
    const categoryIndex = balanceData.categoryBalances.findIndex(
      (cb) => cb.category === category
    );

    if (categoryIndex === -1) {
      console.warn(
        `Category ${category} not found in student balance. Balance update skipped.`
      );
      return;
    }

    // Update the category balance
    const updatedCategoryBalances = [...balanceData.categoryBalances];
    updatedCategoryBalances[categoryIndex] = {
      ...updatedCategoryBalances[categoryIndex],
      paidAmount:
        updatedCategoryBalances[categoryIndex].paidAmount + paidAmount,
      lastPaymentDate: new Date().toISOString(),
      lastPaymentId: paymentId,
    };

    // Calculate total balance
    const totalPaid = updatedCategoryBalances.reduce(
      (sum, cb) => sum + cb.paidAmount,
      0
    );
    const totalMaximum = updatedCategoryBalances.reduce(
      (sum, cb) => sum + cb.maximumAmount,
      0
    );
    const totalBalance = Math.max(0, totalMaximum - totalPaid);

    // Update Firestore
    const balanceRef = doc(
      db,
      'schools',
      schoolId,
      'studentFeeBalances',
      balanceDoc.id
    );
    await updateDoc(balanceRef, {
      categoryBalances: updatedCategoryBalances,
      totalPaid,
      totalBalance,
      lastUpdated: Timestamp.now(),
    });

    console.log(
      `Balance updated for student ${studentId}, category ${category}: +${paidAmount}`
    );
  } catch (error) {
    console.error('Error updating student balance for payment:', error);
    throw error;
  }
};

/**
 * Update payment and corresponding balance
 */
export const updatePaymentWithBalance = async (
  paymentId: string,
  updates: Partial<Payment>,
  feeCategory?: FeeCategory,
  performedBy?: string,
  performedByName?: string
): Promise<void> => {
  try {
    const paymentRef = doc(db, 'payments', paymentId);
    const paymentDoc = await getDoc(paymentRef);

    if (!paymentDoc.exists()) {
      throw new Error('Payment not found');
    }

    const existingPayment = paymentDoc.data() as Payment;
    const previousPaidAmount = existingPayment.paidAmount || 0;

    // Calculate remaining amount if paidAmount is updated
    if (updates.paidAmount !== undefined) {
      updates.remainingAmount = existingPayment.amount - updates.paidAmount;

      // Update status based on payment
      if (updates.paidAmount >= existingPayment.amount) {
        updates.status = 'completed';
      } else if (updates.paidAmount > 0) {
        updates.status = 'partial';
      }
    }

    // Update payment
    await updateDoc(paymentRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    });

    // Update balance if paidAmount changed
    if (
      updates.paidAmount !== undefined &&
      updates.paidAmount !== previousPaidAmount
    ) {
      const amountDifference = updates.paidAmount - previousPaidAmount;

      if (amountDifference > 0) {
        const category =
          feeCategory ||
          mapPaymentTypeToCategory(existingPayment.feeName.toLowerCase());

        if (category) {
          try {
            await updateStudentBalanceForPayment({
              schoolId: existingPayment.schoolId,
              studentId: existingPayment.studentId,
              category,
              paidAmount: amountDifference,
              paymentId,
            });
          } catch (balanceError) {
            console.error('Error updating balance on payment update:', balanceError);
          }
        }
      }
    }

    // Send notification if paidAmount was updated
    if (updates.paidAmount !== undefined && updates.paidAmount > 0) {
      try {
        await notifyPaymentReceived({
          schoolId: existingPayment.schoolId,
          studentId: existingPayment.studentId,
          studentName: existingPayment.studentName,
          paymentId,
          amount: existingPayment.amount,
          paidAmount: updates.paidAmount,
          feeName: existingPayment.feeName,
          status: updates.status || existingPayment.status,
        });
      } catch (notifError) {
        console.error('Error sending payment notification:', notifError);
      }
    }

    console.log('Payment and balance updated:', paymentId);
  } catch (error) {
    console.error('Error updating payment with balance:', error);
    throw error;
  }
};

export default {
  processPaymentWithBalance,
  updateStudentBalanceForPayment,
  updatePaymentWithBalance,
  mapPaymentTypeToCategory,
};
