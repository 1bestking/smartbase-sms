import { 
  collection, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  query, 
  where, 
  getDocs,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { ReceiptSettings, DEFAULT_RECEIPT_SETTINGS } from '../types/receiptSettings';

const SETTINGS_COLLECTION = 'receiptSettings';

/**
 * Get receipt settings for a school
 */
export const getReceiptSettings = async (schoolId: string): Promise<ReceiptSettings | null> => {
  try {
    const settingsRef = collection(db, SETTINGS_COLLECTION);
    const q = query(settingsRef, where('schoolId', '==', schoolId), where('isActive', '==', true));
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      return null;
    }
    
    const doc = snapshot.docs[0];
    return {
      id: doc.id,
      ...doc.data(),
    } as ReceiptSettings;
  } catch (error) {
    console.error('Error fetching receipt settings:', error);
    throw error;
  }
};

/**
 * Create or update receipt settings
 */
export const saveReceiptSettings = async (
  settings: Partial<ReceiptSettings>,
  userId: string
): Promise<void> => {
  try {
    if (!settings.schoolId) {
      throw new Error('School ID is required');
    }
    
    // Check if settings already exist
    const existing = await getReceiptSettings(settings.schoolId);
    
    if (existing && existing.id) {
      // Update existing settings
      const settingsRef = doc(db, SETTINGS_COLLECTION, existing.id);
      await updateDoc(settingsRef, {
        ...settings,
        updatedAt: new Date().toISOString(),
        updatedBy: userId,
      });
    } else {
      // Create new settings
      const settingsRef = doc(collection(db, SETTINGS_COLLECTION));
      await setDoc(settingsRef, {
        ...DEFAULT_RECEIPT_SETTINGS,
        ...settings,
        schoolId: settings.schoolId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: userId,
        updatedBy: userId,
      });
    }
  } catch (error) {
    console.error('Error saving receipt settings:', error);
    throw error;
  }
};

/**
 * Update selected template
 */
export const updateSelectedTemplate = async (
  schoolId: string,
  templateId: string,
  templateName: string,
  userId: string
): Promise<void> => {
  try {
    const existing = await getReceiptSettings(schoolId);
    
    if (existing && existing.id) {
      const settingsRef = doc(db, SETTINGS_COLLECTION, existing.id);
      await updateDoc(settingsRef, {
        selectedTemplateId: templateId,
        selectedTemplateName: templateName,
        updatedAt: new Date().toISOString(),
        updatedBy: userId,
      });
    } else {
      // Create new settings with template
      await saveReceiptSettings({
        schoolId,
        selectedTemplateId: templateId,
        selectedTemplateName: templateName,
      }, userId);
    }
  } catch (error) {
    console.error('Error updating selected template:', error);
    throw error;
  }
};

/**
 * Increment receipt number
 */
export const incrementReceiptNumber = async (schoolId: string): Promise<number> => {
  try {
    const existing = await getReceiptSettings(schoolId);
    
    if (!existing || !existing.id) {
      throw new Error('Receipt settings not found');
    }
    
    const newNumber = (existing.receiptNumberCurrent || 1) + 1;
    
    const settingsRef = doc(db, SETTINGS_COLLECTION, existing.id);
    await updateDoc(settingsRef, {
      receiptNumberCurrent: newNumber,
      updatedAt: new Date().toISOString(),
    });
    
    return newNumber;
  } catch (error) {
    console.error('Error incrementing receipt number:', error);
    throw error;
  }
};

/**
 * Check if receipt should be generated based on settings
 */
export const shouldGenerateReceipt = (
  settings: ReceiptSettings,
  paymentData: {
    amount: number;
    grade?: number;
    className?: string;
    feeCategory: string;
    paymentMethod: string;
    collectorId: string;
    studentId: string;
  }
): boolean => {
  console.log('\n📊 CHECKING RECEIPT GENERATION CRITERIA');
  console.log('Settings:', {
    autoGenerateEnabled: settings.autoGenerateEnabled,
    selectedTemplateId: settings.selectedTemplateId,
    generationMode: settings.generationMode,
  });
  console.log('Payment Data:', paymentData);
  
  // If auto-generation is disabled, don't generate
  if (!settings.autoGenerateEnabled) {
    console.error('❌ BLOCKED: Auto-generation is DISABLED');
    console.log('To fix: Go to Receipts → Settings → Enable "Auto Generate Receipts"\n');
    return false;
  }
  
  // If no template is selected, don't generate
  if (!settings.selectedTemplateId) {
    console.error('❌ BLOCKED: No template selected');
    console.log('To fix: Go to Receipts → Select Receipt Template\n');
    return false;
  }
  
  // Check generation mode
  if (settings.generationMode === 'all') {
    return true;
  }
  
  // Check amount threshold mode
  if (settings.generationMode === 'threshold') {
    if (settings.minimumAmount && paymentData.amount < settings.minimumAmount) {
      return false;
    }
    if (settings.maximumAmount && paymentData.amount > settings.maximumAmount) {
      return false;
    }
  }
  
  // Check selective mode filters
  if (settings.generationMode === 'selective') {
    // Check grade filter
    if (settings.enableGradeFilter && settings.selectedGrades.length > 0) {
      if (!paymentData.grade || !settings.selectedGrades.includes(paymentData.grade)) {
        return false;
      }
    }
    
    // Check class filter
    if (settings.enableGradeFilter && settings.selectedClasses.length > 0) {
      if (!paymentData.className || !settings.selectedClasses.includes(paymentData.className)) {
        return false;
      }
    }
    
    // Check fee category filter
    if (settings.enableCategoryFilter && settings.selectedCategories.length > 0) {
      if (!settings.selectedCategories.includes(paymentData.feeCategory)) {
        return false;
      }
    }
    
    // Check payment method filter
    if (settings.enablePaymentMethodFilter && settings.selectedPaymentMethods.length > 0) {
      if (!settings.selectedPaymentMethods.includes(paymentData.paymentMethod as any)) {
        return false;
      }
    }
    
    // Check personnel filter
    if (settings.enablePersonnelFilter && settings.selectedPersonnelIds.length > 0) {
      if (!settings.selectedPersonnelIds.includes(paymentData.collectorId)) {
        return false;
      }
    }
    
    // Check student filter
    if (settings.enableStudentFilter && settings.selectedStudentIds.length > 0) {
      if (!settings.selectedStudentIds.includes(paymentData.studentId)) {
        return false;
      }
    }
  }
  
  console.log('✅ PASSED: Payment meets all criteria for receipt generation\n');
  return true;
};

/**
 * Generate receipt number
 */
export const generateReceiptNumber = (settings: ReceiptSettings, number: number): string => {
  const prefix = settings.receiptNumberPrefix || 'REC-';
  const paddedNumber = number.toString().padStart(6, '0');
  return `${prefix}${paddedNumber}`;
};
