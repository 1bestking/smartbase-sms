import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  doc, 
  updateDoc,
  addDoc,
  Timestamp,
  orderBy 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import toast from 'react-hot-toast';

interface Payment {
  id: string;
  studentId: string;
  studentName: string;
  schoolId: string;
  grade?: number;
  className?: string;
  classId?: string;
  amount: number;
  currency: string;
  paidAmount?: number;
  remainingAmount?: number;
  type: 'tuition' | 'transport' | 'meal' | 'exam' | 'uniform' | 'activity' | 'other';
  feeName?: string;
  feeCategory?: string;
  feeDefinitionId?: string;
  status: 'pending' | 'completed' | 'partial' | 'failed' | 'refunded' | 'cancelled';
  method?: 'cash' | 'card' | 'bank_transfer' | 'mobile_money' | 'cheque' | 'online';
  paymentMethod?: 'cash' | 'card' | 'bank_transfer' | 'mobile_money' | 'cheque' | 'online';
  referenceNumber?: string;
  transactionId?: string;
  receiptNumber?: string;
  description?: string;
  dueDate?: string;
  paidDate?: string;
  processedBy?: string;
  processedByName?: string;
  notes?: string;
  academicYear?: string;
  term?: string;
  semester?: string;
  parentId?: string;
  parentName?: string;
  parentEmail?: string;
  parentPhone?: string;
  completedAt?: any;
  createdAt: any;
  updatedAt: any;
}

interface FeeDefinition {
  id: string;
  schoolId: string;
  name: string;
  amount: number;
  currency: string;
  type: string;
  frequency: 'one-time' | 'monthly' | 'quarterly' | 'annually';
  applicableGrades?: number[];
  mandatory: boolean;
  dueDate?: string;
  description?: string;
  status: 'active' | 'inactive';
  createdAt: any;
}

interface UsePaymentsOptions {
  schoolId: string;
  studentId?: string;
  grade?: number;
  status?: Payment['status'];
  realtime?: boolean;
}

export const usePayments = (options: UsePaymentsOptions) => {
  const { schoolId, studentId, grade, status, realtime = true } = options;
  const [payments, setPayments] = useState<Payment[]>([]);
  const [feeDefinitions, setFeeDefinitions] = useState<FeeDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch payments
  useEffect(() => {
    if (!realtime) {
      setLoading(false);
      return;
    }

    const paymentsRef = collection(db, 'payments');
    let q = query(
      paymentsRef,
      where('schoolId', '==', schoolId)
      // Removed orderBy to avoid composite index requirement
      // Results will be sorted in memory if needed
    );

    // Note: We filter studentId and status in memory to avoid needing composite indexes

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        let paymentsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Payment[];

        // Filter by studentId in memory if specified (to avoid complex indexes)
        if (studentId) {
          paymentsData = paymentsData.filter((p) => p.studentId === studentId);
        }

        // Filter by status in memory if specified (to avoid complex indexes)
        if (status) {
          paymentsData = paymentsData.filter((p) => p.status === status);
        }

        // Filter by grade in memory if specified (to avoid complex indexes)
        if (grade !== undefined) {
          paymentsData = paymentsData.filter((p) => p.grade === grade);
        }

        // Sort by createdAt desc in memory (since we removed orderBy from query)
        paymentsData.sort((a, b) => {
          const aTime = a.createdAt?.toMillis?.() || 0;
          const bTime = b.createdAt?.toMillis?.() || 0;
          return bTime - aTime; // Descending order (newest first)
        });

        console.log(`📊 Payments loaded: ${paymentsData.length} records`);
        setPayments(paymentsData);
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching payments:', err);
        setError(err.message);
        setLoading(false);
        toast.error('Failed to load payments');
      }
    );

    return () => unsubscribe();
  }, [schoolId, studentId, grade, status, realtime]);

  // Fetch fee definitions
  useEffect(() => {
    if (!realtime) return;

    const feesRef = collection(db, 'feeDefinitions');
    const q = query(
      feesRef,
      where('schoolId', '==', schoolId),
      where('status', '==', 'active')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const feesData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as FeeDefinition[];

        setFeeDefinitions(feesData);
      },
      (err) => {
        console.error('Error fetching fee definitions:', err);
      }
    );

    return () => unsubscribe();
  }, [schoolId, realtime]);

  const createPayment = async (
    paymentData: Omit<Payment, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    try {
      const paymentsRef = collection(db, 'payments');
      
      // Remove undefined values to avoid Firestore errors
      const cleanedData = Object.fromEntries(
        Object.entries(paymentData).filter(([_, value]) => value !== undefined)
      );
      
      const newPayment = {
        ...cleanedData,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      const docRef = await addDoc(paymentsRef, newPayment);
      toast.success('Payment record created successfully');
      return { id: docRef.id, ...newPayment };
    } catch (err: any) {
      console.error('Error creating payment:', err);
      toast.error('Failed to create payment record');
      throw err;
    }
  };

  const updatePayment = async (
    paymentId: string,
    updates: Partial<Payment>
  ) => {
    try {
      const paymentRef = doc(db, 'payments', paymentId);
      await updateDoc(paymentRef, {
        ...updates,
        updatedAt: Timestamp.now(),
      });

      toast.success('Payment updated successfully');
      
      setPayments((prev) =>
        prev.map((payment) =>
          payment.id === paymentId ? { ...payment, ...updates } : payment
        )
      );
    } catch (err: any) {
      console.error('Error updating payment:', err);
      toast.error('Failed to update payment');
      throw err;
    }
  };

  const completePayment = async (
    paymentId: string,
    method: Payment['method'],
    referenceNumber?: string
  ) => {
    try {
      await updatePayment(paymentId, {
        status: 'completed',
        method,
        referenceNumber,
        paidDate: new Date().toISOString().split('T')[0],
      });
      toast.success('Payment marked as completed');
    } catch (err: any) {
      console.error('Error completing payment:', err);
      toast.error('Failed to complete payment');
      throw err;
    }
  };

  const refundPayment = async (paymentId: string, reason?: string) => {
    try {
      await updatePayment(paymentId, {
        status: 'refunded',
        description: reason ? `Refunded: ${reason}` : 'Refunded',
      });
      toast.success('Payment refunded successfully');
    } catch (err: any) {
      console.error('Error refunding payment:', err);
      toast.error('Failed to refund payment');
      throw err;
    }
  };

  const getPaymentSummary = (studentId?: string) => {
    const relevantPayments = studentId
      ? payments.filter((p) => p.studentId === studentId)
      : payments;

    const total = relevantPayments.reduce((sum, p) => sum + p.amount, 0);
    const paid = relevantPayments
      .filter((p) => p.status === 'completed')
      .reduce((sum, p) => sum + (p.paidAmount || p.amount), 0);
    const pending = relevantPayments
      .filter((p) => p.status === 'pending' || p.status === 'partial')
      .reduce((sum, p) => sum + (p.remainingAmount || p.amount), 0);

    const today = new Date().toISOString().split('T')[0];
    const overdue = relevantPayments
      .filter((p) => (p.status === 'pending' || p.status === 'partial') && p.dueDate && p.dueDate < today)
      .reduce((sum, p) => sum + (p.remainingAmount || p.amount), 0);

    return {
      total,
      paid,
      pending,
      overdue,
      balance: total - paid,
      completionRate: total > 0 ? (paid / total) * 100 : 0,
    };
  };

  return {
    payments,
    feeDefinitions,
    loading,
    error,
    createPayment,
    updatePayment,
    completePayment,
    refundPayment,
    getPaymentSummary,
  };
};

export default usePayments;
