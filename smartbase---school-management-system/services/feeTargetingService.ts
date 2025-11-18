import { db } from '../src/config/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { Payment } from '../src/services/feeService';

export interface StudentFeeInfo {
  studentId: string;
  studentName: string;
  grade?: number;
  className?: string;
  feeDefinitionId: string;
  feeName: string;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  status: string;
  dueDate?: string;
}

/**
 * Get all students who owe a specific fee
 */
export const getStudentsOwingFee = async (
  schoolId: string,
  feeDefinitionId?: string,
  feeName?: string
): Promise<StudentFeeInfo[]> => {
  try {
    console.log('Fetching students owing fees:', { schoolId, feeDefinitionId, feeName });
    
    const paymentsRef = collection(db, 'payments');
    let q = query(paymentsRef, where('schoolId', '==', schoolId));

    // Filter by fee if specified
    if (feeDefinitionId) {
      q = query(q, where('feeDefinitionId', '==', feeDefinitionId));
    } else if (feeName) {
      q = query(q, where('feeName', '==', feeName));
    }

    const snapshot = await getDocs(q);
    const payments = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as Payment[];

    // Filter to only include students with outstanding amounts
    const studentsWithDebt: StudentFeeInfo[] = [];
    const studentMap = new Map<string, StudentFeeInfo>();

    for (const payment of payments) {
      const remaining = payment.remainingAmount || (payment.amount - (payment.paidAmount || 0));
      
      // Only include if there's an outstanding balance
      if (remaining > 0 && (payment.status === 'pending' || payment.status === 'partial')) {
        const key = `${payment.studentId}-${payment.feeDefinitionId || payment.feeName}`;
        
        // Aggregate if student has multiple payment records for same fee
        if (studentMap.has(key)) {
          const existing = studentMap.get(key)!;
          existing.totalAmount += payment.amount;
          existing.paidAmount += payment.paidAmount || 0;
          existing.remainingAmount += remaining;
        } else {
          studentMap.set(key, {
            studentId: payment.studentId,
            studentName: payment.studentName,
            grade: payment.grade,
            className: payment.className,
            feeDefinitionId: payment.feeDefinitionId || '',
            feeName: payment.feeName,
            totalAmount: payment.amount,
            paidAmount: payment.paidAmount || 0,
            remainingAmount: remaining,
            status: payment.status,
            dueDate: payment.dueDate,
          });
        }
      }
    }

    studentsWithDebt.push(...studentMap.values());
    
    console.log(`Found ${studentsWithDebt.length} students with outstanding fees`);
    return studentsWithDebt;
  } catch (error) {
    console.error('Error fetching students owing fees:', error);
    throw error;
  }
};

/**
 * Get unique student IDs who owe a specific fee
 */
export const getStudentIdsOwingFee = async (
  schoolId: string,
  feeDefinitionId?: string,
  feeName?: string
): Promise<string[]> => {
  try {
    const studentsOwingFee = await getStudentsOwingFee(schoolId, feeDefinitionId, feeName);
    const uniqueStudentIds = [...new Set(studentsOwingFee.map(s => s.studentId))];
    return uniqueStudentIds;
  } catch (error) {
    console.error('Error getting student IDs owing fees:', error);
    throw error;
  }
};

/**
 * Get fee summary for all students
 */
export const getFeesSummaryByStudent = async (
  schoolId: string
): Promise<Map<string, { studentName: string; totalOwed: number; feeCount: number }>> => {
  try {
    const paymentsRef = collection(db, 'payments');
    const q = query(paymentsRef, where('schoolId', '==', schoolId));

    const snapshot = await getDocs(q);
    const payments = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as Payment[];

    const summaryMap = new Map<string, { studentName: string; totalOwed: number; feeCount: number }>();

    for (const payment of payments) {
      const remaining = payment.remainingAmount || (payment.amount - (payment.paidAmount || 0));
      
      if (remaining > 0 && (payment.status === 'pending' || payment.status === 'partial')) {
        if (summaryMap.has(payment.studentId)) {
          const existing = summaryMap.get(payment.studentId)!;
          existing.totalOwed += remaining;
          existing.feeCount += 1;
        } else {
          summaryMap.set(payment.studentId, {
            studentName: payment.studentName,
            totalOwed: remaining,
            feeCount: 1,
          });
        }
      }
    }

    return summaryMap;
  } catch (error) {
    console.error('Error getting fees summary:', error);
    throw error;
  }
};

/**
 * Get all unique fee names/types that have outstanding payments
 */
export const getFeesWithOutstandingPayments = async (
  schoolId: string
): Promise<Array<{ feeDefinitionId?: string; feeName: string; studentCount: number; totalOwed: number }>> => {
  try {
    const studentsOwingFee = await getStudentsOwingFee(schoolId);
    
    const feeMap = new Map<string, { feeDefinitionId?: string; feeName: string; studentCount: number; totalOwed: number }>();
    
    for (const student of studentsOwingFee) {
      const key = student.feeDefinitionId || student.feeName;
      
      if (feeMap.has(key)) {
        const existing = feeMap.get(key)!;
        existing.studentCount += 1;
        existing.totalOwed += student.remainingAmount;
      } else {
        feeMap.set(key, {
          feeDefinitionId: student.feeDefinitionId,
          feeName: student.feeName,
          studentCount: 1,
          totalOwed: student.remainingAmount,
        });
      }
    }

    return Array.from(feeMap.values()).sort((a, b) => b.studentCount - a.studentCount);
  } catch (error) {
    console.error('Error getting fees with outstanding payments:', error);
    throw error;
  }
};
