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
  limit,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import {
  ReceiptTemplate,
  ReceiptData,
  GenerateReceiptRequest,
  GenerateReceiptResponse,
  ReceiptTemplateElement,
} from '../types/receiptTemplate';
import { OfficialReceipt } from '../types/financialAudit';
import { issueOfficialReceipt, generateReceiptNumber, generateVerificationCode } from './financialAuditService';

// ============================================
// TEMPLATE CRUD OPERATIONS
// ============================================

/**
 * Create a new receipt template
 */
export const createReceiptTemplate = async (
  template: Omit<ReceiptTemplate, 'id' | 'createdAt' | 'updatedAt' | 'usageCount' | 'version'>
): Promise<string> => {
  try {
    const now = Timestamp.now();
    
    const newTemplate: Omit<ReceiptTemplate, 'id'> = {
      ...template,
      createdAt: now,
      updatedAt: now,
      usageCount: 0,
      version: 1,
      isArchived: false,
    };
    
    const templatesRef = collection(db, 'receiptTemplates');
    const docRef = await addDoc(templatesRef, newTemplate);
    
    console.log(`✅ Receipt template created: ${docRef.id}`);
    return docRef.id;
  } catch (error) {
    console.error('Error creating receipt template:', error);
    throw error;
  }
};

/**
 * Get receipt template by ID
 */
export const getReceiptTemplate = async (templateId: string): Promise<ReceiptTemplate | null> => {
  try {
    const templateRef = doc(db, 'receiptTemplates', templateId);
    const templateSnap = await getDoc(templateRef);
    
    if (templateSnap.exists()) {
      return { id: templateSnap.id, ...templateSnap.data() } as ReceiptTemplate;
    }
    
    return null;
  } catch (error) {
    console.error('Error getting receipt template:', error);
    throw error;
  }
};

/**
 * Get all templates for a school
 */
export const getSchoolReceiptTemplates = async (
  schoolId: string,
  includeArchived: boolean = false
): Promise<ReceiptTemplate[]> => {
  try {
    const templatesRef = collection(db, 'receiptTemplates');
    let q = query(
      templatesRef,
      where('schoolId', '==', schoolId),
      orderBy('createdAt', 'desc')
    );
    
    const snapshot = await getDocs(q);
    let templates = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as ReceiptTemplate[];
    
    if (!includeArchived) {
      templates = templates.filter(t => !t.isArchived);
    }
    
    return templates;
  } catch (error) {
    console.error('Error getting school receipt templates:', error);
    throw error;
  }
};

/**
 * Get default template for a school and category
 */
export const getDefaultTemplate = async (
  schoolId: string,
  category?: string
): Promise<ReceiptTemplate | null> => {
  try {
    const templatesRef = collection(db, 'receiptTemplates');
    
    let q;
    if (category) {
      q = query(
        templatesRef,
        where('schoolId', '==', schoolId),
        where('isDefault', '==', true),
        where('isActive', '==', true),
        where('category', '==', category),
        limit(1)
      );
    } else {
      q = query(
        templatesRef,
        where('schoolId', '==', schoolId),
        where('isDefault', '==', true),
        where('isActive', '==', true),
        limit(1)
      );
    }
    
    const snapshot = await getDocs(q);
    
    if (!snapshot.empty) {
      return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as ReceiptTemplate;
    }
    
    return null;
  } catch (error) {
    console.error('Error getting default template:', error);
    throw error;
  }
};

/**
 * Update receipt template
 */
export const updateReceiptTemplate = async (
  templateId: string,
  updates: Partial<ReceiptTemplate>
): Promise<void> => {
  try {
    const templateRef = doc(db, 'receiptTemplates', templateId);
    
    await updateDoc(templateRef, {
      ...updates,
      updatedAt: Timestamp.now(),
      version: (updates.version || 1) + 1,
    });
    
    console.log(`✅ Receipt template updated: ${templateId}`);
  } catch (error) {
    console.error('Error updating receipt template:', error);
    throw error;
  }
};

/**
 * Set template as default (unset others)
 */
export const setDefaultTemplate = async (
  templateId: string,
  schoolId: string,
  category?: string
): Promise<void> => {
  try {
    const batch = writeBatch(db);
    
    // Unset all other default templates for this school and category
    const templatesRef = collection(db, 'receiptTemplates');
    let q;
    
    if (category) {
      q = query(
        templatesRef,
        where('schoolId', '==', schoolId),
        where('category', '==', category),
        where('isDefault', '==', true)
      );
    } else {
      q = query(
        templatesRef,
        where('schoolId', '==', schoolId),
        where('isDefault', '==', true)
      );
    }
    
    const snapshot = await getDocs(q);
    snapshot.docs.forEach(doc => {
      batch.update(doc.ref, { isDefault: false });
    });
    
    // Set the new default
    const templateRef = doc(db, 'receiptTemplates', templateId);
    batch.update(templateRef, { 
      isDefault: true,
      isActive: true,
      updatedAt: Timestamp.now(),
    });
    
    await batch.commit();
    console.log(`✅ Template ${templateId} set as default`);
  } catch (error) {
    console.error('Error setting default template:', error);
    throw error;
  }
};

/**
 * Archive template
 */
export const archiveReceiptTemplate = async (templateId: string): Promise<void> => {
  try {
    const templateRef = doc(db, 'receiptTemplates', templateId);
    
    await updateDoc(templateRef, {
      isArchived: true,
      archivedAt: Timestamp.now(),
      isActive: false,
      isDefault: false,
    });
    
    console.log(`✅ Receipt template archived: ${templateId}`);
  } catch (error) {
    console.error('Error archiving receipt template:', error);
    throw error;
  }
};

/**
 * Delete template (soft delete - archive it)
 */
export const deleteReceiptTemplate = async (templateId: string): Promise<void> => {
  await archiveReceiptTemplate(templateId);
};

// ============================================
// AUTOMATIC RECEIPT GENERATION
// ============================================

/**
 * Convert number to words (for amount in words)
 */
const numberToWords = (num: number): string => {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  
  if (num === 0) return 'Zero';
  
  const convert = (n: number): string => {
    if (n < 10) return ones[n];
    if (n < 20) return teens[n - 10];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + ones[n % 10] : '');
    if (n < 1000) return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 !== 0 ? ' and ' + convert(n % 100) : '');
    if (n < 1000000) return convert(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 !== 0 ? ' ' + convert(n % 1000) : '');
    return convert(Math.floor(n / 1000000)) + ' Million' + (n % 1000000 !== 0 ? ' ' + convert(n % 1000000) : '');
  };
  
  const dollars = Math.floor(num);
  const cents = Math.round((num - dollars) * 100);
  
  let result = convert(dollars);
  if (cents > 0) {
    result += ' and ' + cents + '/100';
  }
  
  return result;
};

/**
 * Generate receipt automatically when payment is recorded
 */
export const generateReceiptForPayment = async (params: {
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
  schoolEmail?: string;
  templateId?: string; // Optional: use specific template
  previousBalance?: number;
  totalPaid?: number;
}): Promise<OfficialReceipt> => {
  try {
    // Get template (default if not specified)
    let template: ReceiptTemplate | null = null;
    
    if (params.templateId) {
      template = await getReceiptTemplate(params.templateId);
    } else {
      template = await getDefaultTemplate(params.schoolId, params.feeCategory);
      
      // If no category-specific template, get general default
      if (!template) {
        template = await getDefaultTemplate(params.schoolId);
      }
    }
    
    // Generate receipt using the official function
    const receipt = await issueOfficialReceipt({
      paymentId: params.paymentId,
      schoolId: params.schoolId,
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
      schoolName: params.schoolName,
      schoolLogo: params.schoolLogo,
      schoolAddress: params.schoolAddress,
      schoolContact: params.schoolContact,
    });
    
    // Update template usage count
    if (template && template.id) {
      const templateRef = doc(db, 'receiptTemplates', template.id);
      await updateDoc(templateRef, {
        usageCount: (template.usageCount || 0) + 1,
        lastUsedAt: Timestamp.now(),
      });
    }
    
    console.log(`✅ Receipt generated automatically: ${receipt.receiptNumber}`);
    return receipt;
  } catch (error) {
    console.error('Error generating receipt for payment:', error);
    throw error;
  }
};

// ============================================
// RECEIPT SEARCH AND FILTERING
// ============================================

/**
 * Search receipts by various criteria
 */
export const searchReceipts = async (params: {
  schoolId: string;
  searchTerm?: string;
  studentId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  feeCategory?: string;
  paymentMethod?: string;
  status?: 'valid' | 'voided' | 'replaced';
  minAmount?: number;
  maxAmount?: number;
  limitResults?: number;
}): Promise<OfficialReceipt[]> => {
  try {
    const receiptsRef = collection(db, 'officialReceipts');
    let constraints: any[] = [where('schoolId', '==', params.schoolId)];
    
    if (params.studentId) {
      constraints.push(where('studentId', '==', params.studentId));
    }
    
    if (params.feeCategory) {
      constraints.push(where('feeCategory', '==', params.feeCategory));
    }
    
    if (params.paymentMethod) {
      constraints.push(where('paymentMethod', '==', params.paymentMethod));
    }
    
    if (params.status) {
      constraints.push(where('status', '==', params.status));
    }
    
    constraints.push(orderBy('issuedAt', 'desc'));
    
    if (params.limitResults) {
      constraints.push(limit(params.limitResults));
    }
    
    const q = query(receiptsRef, ...constraints);
    const snapshot = await getDocs(q);
    
    let receipts = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as OfficialReceipt[];
    
    // Client-side filtering for complex queries
    if (params.searchTerm) {
      const term = params.searchTerm.toLowerCase();
      receipts = receipts.filter(r =>
        r.receiptNumber.toLowerCase().includes(term) ||
        r.studentName.toLowerCase().includes(term) ||
        r.feeName.toLowerCase().includes(term)
      );
    }
    
    if (params.dateFrom) {
      const fromTimestamp = params.dateFrom.getTime();
      receipts = receipts.filter(r => r.issuedAt.toMillis() >= fromTimestamp);
    }
    
    if (params.dateTo) {
      const toTimestamp = params.dateTo.getTime();
      receipts = receipts.filter(r => r.issuedAt.toMillis() <= toTimestamp);
    }
    
    if (params.minAmount !== undefined) {
      receipts = receipts.filter(r => r.amount >= params.minAmount!);
    }
    
    if (params.maxAmount !== undefined) {
      receipts = receipts.filter(r => r.amount <= params.maxAmount!);
    }
    
    return receipts;
  } catch (error) {
    console.error('Error searching receipts:', error);
    throw error;
  }
};

/**
 * Get receipts for a student
 */
export const getStudentReceipts = async (
  schoolId: string,
  studentId: string
): Promise<OfficialReceipt[]> => {
  try {
    const receiptsRef = collection(db, 'officialReceipts');
    const q = query(
      receiptsRef,
      where('schoolId', '==', schoolId),
      where('studentId', '==', studentId),
      orderBy('issuedAt', 'desc')
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as OfficialReceipt[];
  } catch (error) {
    console.error('Error getting student receipts:', error);
    throw error;
  }
};

/**
 * Void a receipt
 */
export const voidReceipt = async (
  receiptId: string,
  voidedBy: string,
  voidReason: string
): Promise<void> => {
  try {
    const receiptRef = doc(db, 'officialReceipts', receiptId);
    
    await updateDoc(receiptRef, {
      status: 'voided',
      voidedBy,
      voidedAt: Timestamp.now(),
      voidReason,
    });
    
    console.log(`✅ Receipt voided: ${receiptId}`);
  } catch (error) {
    console.error('Error voiding receipt:', error);
    throw error;
  }
};

/**
 * Get receipt by receipt number
 */
export const getReceiptByNumber = async (
  schoolId: string,
  receiptNumber: string
): Promise<OfficialReceipt | null> => {
  try {
    const receiptsRef = collection(db, 'officialReceipts');
    const q = query(
      receiptsRef,
      where('schoolId', '==', schoolId),
      where('receiptNumber', '==', receiptNumber),
      limit(1)
    );
    
    const snapshot = await getDocs(q);
    
    if (!snapshot.empty) {
      return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as OfficialReceipt;
    }
    
    return null;
  } catch (error) {
    console.error('Error getting receipt by number:', error);
    throw error;
  }
};
