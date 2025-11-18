import { doc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

/**
 * Report Card Keyword structure from grade settings
 */
export interface ReportCardKeyword {
  id: string;
  keyword: string;
  fieldName: string;
  description: string;
  example: string;
  isActive: boolean;
  createdAt: string;
}

/**
 * Grade Settings structure containing report card keywords
 */
export interface GradeSettings {
  keywords?: any[];
  formulas?: any[];
  globalColorRanges?: any[];
  reportCardKeywords?: ReportCardKeyword[];
  subjectKeywords?: any[];
}

/**
 * Default report card keywords that are always available
 */
export const DEFAULT_REPORT_CARD_KEYWORDS: ReportCardKeyword[] = [
  {
    id: 'rck_studentName',
    keyword: '{{studentName}}',
    fieldName: 'studentName',
    description: "Student's Full Name",
    example: 'John Doe',
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'rck_studentId',
    keyword: '{{studentId}}',
    fieldName: 'studentIdNumber',
    description: "Student's ID Number",
    example: 'STU-001',
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'rck_class',
    keyword: '{{class}}',
    fieldName: 'className',
    description: 'Student Class Name',
    example: 'Grade 5 A',
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'rck_grade',
    keyword: '{{grade}}',
    fieldName: 'gradeLevel',
    description: 'Student Grade Level',
    example: 'Grade 5',
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'rck_idNumber',
    keyword: '{{idNumber}}',
    fieldName: 'studentIdNumber',
    description: "Student's ID (Alternative)",
    example: 'STU-001',
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'rck_parentName',
    keyword: '{{parentName}}',
    fieldName: 'parentName',
    description: "Parent/Guardian's Name",
    example: 'Jane Doe',
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'rck_parentEmail',
    keyword: '{{parentEmail}}',
    fieldName: 'parentEmail',
    description: "Parent's Email Address",
    example: 'jane.doe@email.com',
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'rck_parentPhone',
    keyword: '{{parentPhone}}',
    fieldName: 'parentPhone',
    description: "Parent's Phone Number",
    example: '+1234567890',
    isActive: true,
    createdAt: new Date().toISOString()
  }
];

/**
 * Receipt-specific keywords for payment data
 */
export const RECEIPT_SPECIFIC_KEYWORDS: ReportCardKeyword[] = [
  {
    id: 'rck_receiptNumber',
    keyword: '{{receiptNumber}}',
    fieldName: 'receiptNumber',
    description: 'Receipt Number',
    example: 'REC-000001',
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'rck_receiptDate',
    keyword: '{{receiptDate}}',
    fieldName: 'receiptDate',
    description: 'Receipt Issue Date',
    example: '01/15/2024',
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'rck_receiptTime',
    keyword: '{{receiptTime}}',
    fieldName: 'receiptTime',
    description: 'Receipt Issue Time',
    example: '10:30 AM',
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'rck_verificationCode',
    keyword: '{{verificationCode}}',
    fieldName: 'verificationCode',
    description: 'Receipt Verification Code',
    example: 'A7B2-K9M4-P1Q6',
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'rck_feeName',
    keyword: '{{feeName}}',
    fieldName: 'feeName',
    description: 'Fee/Payment Name',
    example: 'Tuition Fee - Term 1',
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'rck_feeCategory',
    keyword: '{{feeCategory}}',
    fieldName: 'feeCategory',
    description: 'Fee Category',
    example: 'Tuition',
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'rck_amount',
    keyword: '{{amount}}',
    fieldName: 'amount',
    description: 'Payment Amount with Currency',
    example: 'USD 500.00',
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'rck_paymentMethod',
    keyword: '{{paymentMethod}}',
    fieldName: 'paymentMethod',
    description: 'Payment Method',
    example: 'Cash',
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'rck_paymentReference',
    keyword: '{{paymentReference}}',
    fieldName: 'transactionRef',
    description: 'Payment Reference/Transaction ID',
    example: 'TXN-123456',
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'rck_paymentType',
    keyword: '{{paymentType}}',
    fieldName: 'paymentType',
    description: 'Full or Partial Payment',
    example: 'Full Payment',
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'rck_issuedBy',
    keyword: '{{issuedBy}}',
    fieldName: 'issuedByName',
    description: 'Receipt Issued By',
    example: 'John Smith',
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'rck_academicYear',
    keyword: '{{academicYear}}',
    fieldName: 'academicYear',
    description: 'Academic Year',
    example: '2023-2024',
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'rck_term',
    keyword: '{{term}}',
    fieldName: 'term',
    description: 'Term/Semester',
    example: 'Term 1',
    isActive: true,
    createdAt: new Date().toISOString()
  }
];

/**
 * Loads report card keywords from grade settings for a school
 * 
 * @param schoolId - The school ID
 * @returns Array of active report card keywords
 */
export async function loadReportCardKeywords(schoolId: string): Promise<ReportCardKeyword[]> {
  try {
    const settingsRef = doc(db, 'schools', schoolId, 'gradeSettings', 'default');
    const settingsSnap = await getDoc(settingsRef);
    
    if (settingsSnap.exists()) {
      const data = settingsSnap.data() as GradeSettings;
      const customKeywords = (data.reportCardKeywords || []).filter(k => k.isActive);
      
      // Combine default keywords with custom keywords from grade settings
      const allKeywords = [...DEFAULT_REPORT_CARD_KEYWORDS, ...customKeywords];
      
      // Remove duplicates based on keyword (case insensitive)
      const uniqueKeywords = allKeywords.reduce((acc, current) => {
        const exists = acc.find(k => 
          k.keyword.toLowerCase() === current.keyword.toLowerCase()
        );
        if (!exists) {
          acc.push(current);
        }
        return acc;
      }, [] as ReportCardKeyword[]);
      
      return uniqueKeywords;
    }
    
    // If no settings exist, return default keywords
    return DEFAULT_REPORT_CARD_KEYWORDS;
  } catch (error) {
    console.error('Error loading report card keywords:', error);
    return DEFAULT_REPORT_CARD_KEYWORDS;
  }
}

/**
 * Gets all available keywords for receipts (grade settings + receipt-specific)
 * 
 * @param schoolId - The school ID
 * @returns Combined array of all available keywords
 */
export async function getAllReceiptKeywords(schoolId: string): Promise<ReportCardKeyword[]> {
  const gradeKeywords = await loadReportCardKeywords(schoolId);
  const allKeywords = [...gradeKeywords, ...RECEIPT_SPECIFIC_KEYWORDS];
  
  // Remove duplicates
  const uniqueKeywords = allKeywords.reduce((acc, current) => {
    const exists = acc.find(k => 
      k.keyword.toLowerCase() === current.keyword.toLowerCase()
    );
    if (!exists) {
      acc.push(current);
    }
    return acc;
  }, [] as ReportCardKeyword[]);
  
  return uniqueKeywords;
}

/**
 * Creates a data mapping object from payment data for keyword replacement
 * 
 * @param paymentData - Payment data object
 * @param keywords - Array of keywords to map
 * @returns Object mapping field names to values
 */
export function createDataMapping(
  paymentData: Record<string, any>,
  keywords: ReportCardKeyword[]
): Record<string, string> {
  const mapping: Record<string, string> = {};
  
  keywords.forEach(keyword => {
    const fieldName = keyword.fieldName;
    let value = paymentData[fieldName];
    
    // Handle special cases and formatting
    if (value !== undefined && value !== null) {
      // Format dates
      if (fieldName.toLowerCase().includes('date') && value instanceof Date) {
        value = value.toLocaleDateString();
      } else if (fieldName.toLowerCase().includes('date') && value.toDate) {
        value = value.toDate().toLocaleDateString();
      }
      
      // Format times
      if (fieldName.toLowerCase().includes('time') && value instanceof Date) {
        value = value.toLocaleTimeString();
      } else if (fieldName.toLowerCase().includes('time') && value.toDate) {
        value = value.toDate().toLocaleTimeString();
      }
      
      // Format amounts with currency
      if (fieldName === 'amount' && typeof value === 'number') {
        const currency = paymentData.currency || 'USD';
        value = `${currency} ${value.toFixed(2)}`;
      }
      
      // Format payment methods (replace underscores with spaces, capitalize)
      if (fieldName === 'paymentMethod' && typeof value === 'string') {
        value = value.replace(/_/g, ' ').split(' ').map(w => 
          w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
        ).join(' ');
      }
      
      mapping[fieldName] = String(value);
    } else {
      mapping[fieldName] = '';
    }
  });
  
  return mapping;
}

/**
 * Replaces keywords in text with actual values
 * 
 * @param text - Text containing keywords like {{studentName}}
 * @param dataMapping - Object mapping field names to values
 * @param keywords - Array of keywords
 * @returns Text with keywords replaced by values
 */
export function replaceKeywords(
  text: string,
  dataMapping: Record<string, string>,
  keywords: ReportCardKeyword[]
): string {
  let result = text;
  
  keywords.forEach(keyword => {
    const regex = new RegExp(keyword.keyword.replace(/[{}]/g, '\\$&'), 'gi');
    const value = dataMapping[keyword.fieldName] || '';
    result = result.replace(regex, value);
  });
  
  return result;
}
