import { useState, useEffect } from 'react';
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  updateDoc,
  doc,
  getDoc,
  Timestamp,
  getDocs,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import toast from 'react-hot-toast';
import {
  FeeCategoryThreshold,
  StudentFeeBalance,
  FeeCategory,
  FEE_CATEGORY_INFO,
  calculateBalanceStatus,
  calculateCompletionPercentage,
} from '../types/feeThreshold';

interface UseFeeThresholdsOptions {
  schoolId: string;
  realtime?: boolean;
}

export const useFeeThresholds = (options: UseFeeThresholdsOptions) => {
  const { schoolId, realtime = true } = options;
  const [thresholds, setThresholds] = useState<FeeCategoryThreshold[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch fee thresholds
  useEffect(() => {
    if (!realtime || !schoolId) {
      setLoading(false);
      return;
    }

    const thresholdsRef = collection(db, 'schools', schoolId, 'feeThresholds');
    const q = query(
      thresholdsRef,
      where('status', '==', 'active')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const thresholdsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as FeeCategoryThreshold[];

        console.log(`💰 Fee thresholds loaded: ${thresholdsData.length} categories`);
        setThresholds(thresholdsData);
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching fee thresholds:', err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [schoolId, realtime]);

  // Create new fee threshold
  const createThreshold = async (
    thresholdData: Omit<FeeCategoryThreshold, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    try {
      const thresholdsRef = collection(db, 'schools', schoolId, 'feeThresholds');
      const newThreshold = {
        ...thresholdData,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      const docRef = await addDoc(thresholdsRef, newThreshold);
      toast.success(`Fee threshold created: ${thresholdData.categoryLabel}`);
      
      // Create student fee balances for applicable students
      await initializeStudentBalances(docRef.id, thresholdData);
      
      return { id: docRef.id, ...newThreshold };
    } catch (err: any) {
      console.error('Error creating fee threshold:', err);
      toast.error('Failed to create fee threshold');
      throw err;
    }
  };

  // Update fee threshold
  const updateThreshold = async (
    thresholdId: string,
    updates: Partial<FeeCategoryThreshold>
  ) => {
    try {
      const thresholdRef = doc(db, 'schools', schoolId, 'feeThresholds', thresholdId);
      await updateDoc(thresholdRef, {
        ...updates,
        updatedAt: Timestamp.now(),
      });

      toast.success('Fee threshold updated successfully');
    } catch (err: any) {
      console.error('Error updating fee threshold:', err);
      toast.error('Failed to update fee threshold');
      throw err;
    }
  };

  // Initialize student balances when a threshold is created
  const initializeStudentBalances = async (
    thresholdId: string,
    thresholdData: Omit<FeeCategoryThreshold, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    try {
      // Get all students in the school
      const usersRef = collection(db, 'users');
      let q = query(
        usersRef,
        where('schoolId', '==', thresholdData.schoolId),
        where('role', '==', 'student')
      );

      const snapshot = await getDocs(q);
      const batch = writeBatch(db);
      
      snapshot.docs.forEach((studentDoc) => {
        const student = studentDoc.data();
        
        // Check if threshold applies to this student
        const appliesToStudent = 
          !thresholdData.applicableToGrades || 
          thresholdData.applicableToGrades.length === 0 ||
          thresholdData.applicableToGrades.includes(student.grade);

        if (appliesToStudent) {
          const balanceId = `${thresholdData.schoolId}_${studentDoc.id}_${thresholdId}`;
          const balanceRef = doc(db, 'studentFeeBalances', balanceId);
          
          const balanceData: StudentFeeBalance = {
            id: balanceId,
            schoolId: thresholdData.schoolId,
            studentId: studentDoc.id,
            studentName: student.firstName + ' ' + student.lastName || student.name || 'Unknown',
            grade: student.grade,
            classId: student.classId,
            categoryThresholdId: thresholdId,
            category: thresholdData.category,
            categoryLabel: thresholdData.categoryLabel,
            maximumAmount: thresholdData.maximumAmount,
            totalPaid: 0,
            balance: thresholdData.maximumAmount,
            currency: thresholdData.currency,
            status: 'unpaid',
            completionPercentage: 0,
            isFullyPaid: false,
            paymentIds: [],
            dueDate: thresholdData.dueDate,
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now(),
          };
          
          batch.set(balanceRef, balanceData);
        }
      });

      await batch.commit();
      console.log(`✅ Initialized student balances for threshold: ${thresholdData.categoryLabel}`);
    } catch (err: any) {
      console.error('Error initializing student balances:', err);
    }
  };

  // Initialize balance for a single student
  const initializeStudentBalance = async (studentId: string) => {
    try {
      if (!schoolId) throw new Error('School ID is required');

      // Get all active thresholds for this school
      const thresholdsRef = collection(db, 'schools', schoolId, 'feeThresholds');
      const qThresholds = query(thresholdsRef, where('status', '==', 'active'));
      const thresholdsSnapshot = await getDocs(qThresholds);

      // Get student info
      const userRef = doc(db, 'users', studentId);
      const userDoc = await getDoc(userRef);
      if (!userDoc.exists()) throw new Error('Student not found');
      const student = userDoc.data() as any;

      const balancesRef = collection(db, 'schools', schoolId, 'studentFeeBalances');

      // Build category balances from thresholds
      const categoryBalances = thresholdsSnapshot.docs.map((t) => {
        const threshold = t.data() as FeeCategoryThreshold;
        return {
          category: threshold.category,
          categoryLabel: threshold.categoryLabel,
          maximumAmount: threshold.maximumAmount,
          paidAmount: 0,
          balance: threshold.maximumAmount,
        };
      });

      const totalMaximum = categoryBalances.reduce((sum, cb) => sum + cb.maximumAmount, 0);

      const balanceDoc = {
        schoolId,
        studentId,
        studentName: `${student.firstName ?? ''} ${student.lastName ?? ''}`.trim() || student.name || 'Unknown',
        grade: student.grade,
        className: student.className,
        categoryBalances,
        totalMaximum,
        totalPaid: 0,
        totalBalance: totalMaximum,
        academicYear: new Date().getFullYear().toString(),
        lastUpdated: Timestamp.now(),
      } as StudentFeeBalance;

      await addDoc(balancesRef, balanceDoc);
      console.log(`✅ Initialized balance for student: ${balanceDoc.studentName}`);
    } catch (err: any) {
      console.error('Error initializing student balance:', err);
      throw err;
    }
  };

  // Update balance when a payment is made
  const updateBalanceOnPayment = async (
    balanceId: string,
    category: FeeCategory,
    paidAmount: number,
    paymentId?: string
  ) => {
    try {
      if (!schoolId) throw new Error('School ID is required');

      const balanceRef = doc(db, 'schools', schoolId, 'studentFeeBalances', balanceId);
      const balanceSnap = await getDoc(balanceRef);
      if (!balanceSnap.exists()) throw new Error('Balance not found');

      const balance = balanceSnap.data() as StudentFeeBalance;
      const categoryBalances = [...(balance.categoryBalances as any[])];
      const idx = categoryBalances.findIndex((cb) => cb.category === category);
      if (idx === -1) throw new Error(`Category ${category} not in balance`);

      categoryBalances[idx] = {
        ...categoryBalances[idx],
        paidAmount: categoryBalances[idx].paidAmount + paidAmount,
        balance: Math.max(0, categoryBalances[idx].balance - paidAmount),
        lastPaymentDate: new Date().toISOString(),
        lastPaymentId: paymentId,
      };

      const totalPaid = categoryBalances.reduce((s, cb) => s + cb.paidAmount, 0);
      const totalBalance = Math.max(0, (balance.totalMaximum || 0) - totalPaid);

      await updateDoc(balanceRef, {
        categoryBalances,
        totalPaid,
        totalBalance,
        lastUpdated: Timestamp.now(),
      });

      console.log(`✅ Updated balance for category: ${category}`);
    } catch (err: any) {
      console.error('Error updating balance on payment:', err);
      throw err;
    }
  };

  /**
   * Process a payment and update student balance
   */
  const processPayment = async (payment: {
    studentId: string;
    category: FeeCategory;
    amount: number;
    paymentId?: string;
  }): Promise<void> => {
    if (!schoolId) {
      throw new Error('School ID is required');
    }

    try {
      const balancesRef = collection(db, 'schools', schoolId, 'studentFeeBalances');
      const q = query(balancesRef, where('studentId', '==', payment.studentId));
      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        // Initialize balance if it doesn't exist
        await initializeStudentBalance(payment.studentId);
        // Retry after initialization
        return processPayment(payment);
      }

      const balanceDoc = snapshot.docs[0];
      const balanceData = balanceDoc.data() as StudentFeeBalance;

      // Update the category balance
      await updateBalanceOnPayment(
        balanceData.id!,
        payment.category,
        payment.amount,
        payment.paymentId
      );

      toast.success(`Balance updated for ${FEE_CATEGORY_INFO[payment.category].label}`);
    } catch (err: any) {
      console.error('Error processing payment:', err);
      toast.error(`Failed to update balance: ${err.message}`);
      throw err;
    }
  };

  return {
    thresholds,
    loading,
    error,
    createThreshold,
    updateThreshold,
    initializeStudentBalance,
    updateBalanceOnPayment,
    processPayment,
  };
};
// Hook for fetching student-specific balances
export const useStudentFeeBalances = (schoolId: string, studentId: string) => {
  const [balances, setBalances] = useState<StudentFeeBalance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!schoolId || !studentId) {
      setLoading(false);
      return;
    }

    const balancesRef = collection(db, 'studentFeeBalances');
    const q = query(
      balancesRef,
      where('schoolId', '==', schoolId),
      where('studentId', '==', studentId)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const balancesData = snapshot.docs.map((doc) => ({
          ...doc.data(),
        })) as StudentFeeBalance[];

        // Sort by status (unpaid/partial first, then completed)
        balancesData.sort((a, b) => {
          if (a.isFullyPaid === b.isFullyPaid) return 0;
          return a.isFullyPaid ? 1 : -1;
        });

        console.log(`💳 Student balances loaded: ${balancesData.length} categories`);
        setBalances(balancesData);
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching student balances:', err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [schoolId, studentId]);

  // Calculate totals across all categories
  const getTotals = () => {
    const totalMaximum = balances.reduce((sum, b) => sum + b.maximumAmount, 0);
    const totalPaid = balances.reduce((sum, b) => sum + b.totalPaid, 0);
    const totalBalance = balances.reduce((sum, b) => sum + b.balance, 0);
    const completedCount = balances.filter((b) => b.isFullyPaid).length;
    const pendingCount = balances.length - completedCount;
    
    return {
      totalMaximum,
      totalPaid,
      totalBalance,
      completedCount,
      pendingCount,
      overallCompletion: totalMaximum > 0 ? (totalPaid / totalMaximum) * 100 : 0,
    };
  };

  return {
    balances,
    loading,
    error,
    getTotals,
  };
};
