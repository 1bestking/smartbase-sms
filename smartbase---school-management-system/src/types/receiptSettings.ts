/**
 * Receipt Settings Types
 * Defines configuration for automatic receipt generation
 */

export interface ReceiptSettings {
  id?: string;
  schoolId: string;
  
  // Template Configuration
  selectedTemplateId: string | null;
  selectedTemplateName: string | null;
  
  // Auto-Generation Rules
  autoGenerateEnabled: boolean;
  generationMode: 'all' | 'threshold' | 'selective';
  
  // Amount Threshold Settings (for 'threshold' mode)
  minimumAmount?: number;
  maximumAmount?: number;
  
  // Grade/Class Filters (for 'selective' mode)
  enableGradeFilter: boolean;
  selectedGrades: number[];
  selectedClasses: string[];
  
  // Fee Category Filters
  enableCategoryFilter: boolean;
  selectedCategories: string[];
  
  // Payment Method Filters
  enablePaymentMethodFilter: boolean;
  selectedPaymentMethods: ('cash' | 'bank_transfer' | 'cheque' | 'mobile_money' | 'card')[];
  
  // Personnel Filters (cashiers/collectors who trigger receipt generation)
  enablePersonnelFilter: boolean;
  selectedPersonnelIds: string[];
  
  // Student Filters
  enableStudentFilter: boolean;
  selectedStudentIds: string[];
  
  // Additional Settings
  generateOnPartialPayment: boolean;
  generateDuplicateForParent: boolean;
  emailReceiptToParent: boolean;
  smsReceiptToParent: boolean;
  
  // Numbering Settings
  receiptNumberPrefix: string;
  receiptNumberStarting: number;
  receiptNumberCurrent: number;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
  isActive: boolean;
}

export interface ReceiptGenerationRequest {
  schoolId: string;
  studentId: string;
  studentName: string;
  paymentId: string;
  amount: number;
  currency: string;
  feeCategory: string;
  feeName: string;
  paymentMethod: string;
  paymentDate: Date;
  academicYear?: string;
  term?: string;
  grade?: number;
  className?: string;
  collectorId: string;
  collectorName: string;
  parentEmail?: string;
  parentPhone?: string;
  notes?: string;
}

export interface ReceiptGenerationResult {
  success: boolean;
  receiptId?: string;
  receiptNumber?: string;
  receiptUrl?: string;
  error?: string;
  generatedAt: Date;
}

export const DEFAULT_RECEIPT_SETTINGS: Partial<ReceiptSettings> = {
  autoGenerateEnabled: true,
  generationMode: 'all',
  enableGradeFilter: false,
  selectedGrades: [],
  selectedClasses: [],
  enableCategoryFilter: false,
  selectedCategories: [],
  enablePaymentMethodFilter: false,
  selectedPaymentMethods: [],
  enablePersonnelFilter: false,
  selectedPersonnelIds: [],
  enableStudentFilter: false,
  selectedStudentIds: [],
  generateOnPartialPayment: false,
  generateDuplicateForParent: false,
  emailReceiptToParent: false,
  smsReceiptToParent: false,
  receiptNumberPrefix: 'REC-',
  receiptNumberStarting: 1,
  receiptNumberCurrent: 1,
  isActive: true,
};

export const FEE_CATEGORIES = [
  'tuition',
  'exam',
  'uniform',
  'transport',
  'library',
  'sports',
  'laboratory',
  'meals',
  'accommodation',
  'other',
] as const;

export const PAYMENT_METHODS = [
  'cash',
  'bank_transfer',
  'cheque',
  'mobile_money',
  'card',
] as const;

export type FeeCategory = typeof FEE_CATEGORIES[number];
export type PaymentMethod = typeof PAYMENT_METHODS[number];
