// Fee Category Threshold Types

export type FeeCategory = 
  | 'tuition'
  | 'uniform'
  | 'transport'
  | 'meal'
  | 'exam'
  | 'activity'
  | 'library'
  | 'sports'
  | 'other';

export interface FeeCategoryThreshold {
  id: string;
  schoolId: string;
  category: FeeCategory;
  categoryLabel: string; // Display name like "Tuition Fees"
  maximumAmount: number;
  currency: string;
  description?: string;
  
  // Applicability
  applicableToGrades?: number[]; // If empty, applies to all grades
  applicableToClasses?: string[]; // Specific class IDs
  academicYear?: string; // e.g., "2024-2025"
  term?: string; // e.g., "Fall", "Spring", "Semester 1"
  
  // Tracking
  mandatory: boolean;
  dueDate?: string; // Optional due date for the full amount
  allowPartialPayment: boolean;
  
  // Status
  status: 'active' | 'inactive' | 'archived';
  
  // Metadata
  createdAt: any;
  updatedAt: any;
  createdBy: string;
}

export interface StudentFeeBalance {
  id: string; // Format: {schoolId}_{studentId}_{categoryThresholdId}
  schoolId: string;
  studentId: string;
  studentName: string;
  grade?: number;
  classId?: string;
  
  // Fee Category Reference
  categoryThresholdId: string;
  category: FeeCategory;
  categoryLabel: string;
  
  // Amounts
  maximumAmount: number; // The threshold set by admin
  totalPaid: number; // Sum of all payments for this category
  balance: number; // maximumAmount - totalPaid
  currency: string;
  
  // Status
  status: 'unpaid' | 'partial' | 'completed' | 'overpaid';
  completionPercentage: number; // (totalPaid / maximumAmount) * 100
  isFullyPaid: boolean; // totalPaid >= maximumAmount
  
  // Payment tracking
  paymentIds: string[]; // IDs of payments applied to this category
  lastPaymentDate?: string;
  dueDate?: string;
  
  // Metadata
  createdAt: any;
  updatedAt: any;
}

export interface PaymentAllocation {
  paymentId: string;
  categoryThresholdId: string;
  category: FeeCategory;
  allocatedAmount: number;
  appliedAt: any;
}

// Helper function to get category display info
export const FEE_CATEGORY_INFO: Record<FeeCategory, { label: string; description: string; icon: string }> = {
  tuition: {
    label: 'Tuition Fees',
    description: 'Academic tuition and instruction fees',
    icon: '📚'
  },
  uniform: {
    label: 'Uniform',
    description: 'School uniform and dress code items',
    icon: '👔'
  },
  transport: {
    label: 'Transportation',
    description: 'School bus and transportation services',
    icon: '🚌'
  },
  meal: {
    label: 'Meals',
    description: 'Cafeteria and meal plan fees',
    icon: '🍽️'
  },
  exam: {
    label: 'Examination',
    description: 'Exam registration and materials',
    icon: '📝'
  },
  activity: {
    label: 'Activities',
    description: 'Extracurricular activities and clubs',
    icon: '⚽'
  },
  library: {
    label: 'Library',
    description: 'Library fees and book deposits',
    icon: '📖'
  },
  sports: {
    label: 'Sports',
    description: 'Sports equipment and facilities',
    icon: '🏃'
  },
  other: {
    label: 'Other Fees',
    description: 'Miscellaneous fees',
    icon: '💰'
  }
};

// Helper function to calculate balance status
export const calculateBalanceStatus = (
  paid: number,
  maximum: number
): StudentFeeBalance['status'] => {
  if (paid === 0) return 'unpaid';
  if (paid >= maximum) return 'completed';
  if (paid > maximum) return 'overpaid';
  return 'partial';
};

// Helper function to calculate completion percentage
export const calculateCompletionPercentage = (
  paid: number,
  maximum: number
): number => {
  if (maximum === 0) return 0;
  return Math.min((paid / maximum) * 100, 100);
};
