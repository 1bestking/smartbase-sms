import { 
  collection, 
  query, 
  where, 
  getDocs,
  doc,
  getDoc
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { generateReceiptFromPayment, PaymentData } from './receiptGenerationService';
import { getReceiptSettings } from './receiptSettingsService';

interface BulkGenerationResult {
  totalPayments: number;
  receiptsGenerated: number;
  receiptsSkipped: number;
  errors: Array<{ paymentId: string; error: string }>;
  generatedReceipts: Array<{ paymentId: string; receiptNumber: string }>;
}

/**
 * Generate receipts for ALL past payments that don't have receipts yet
 * This is crucial for ensuring all students/parents can see their payment receipts
 */
export async function generateReceiptsForPastPayments(
  schoolId: string,
  userId: string,
  options: {
    dateFrom?: Date;
    dateTo?: Date;
    studentId?: string;
    onProgress?: (current: number, total: number, status: string) => void;
  } = {}
): Promise<BulkGenerationResult> {
  console.log('🔄 Starting bulk receipt generation for past payments...');
  console.log('School ID:', schoolId);
  
  const result: BulkGenerationResult = {
    totalPayments: 0,
    receiptsGenerated: 0,
    receiptsSkipped: 0,
    errors: [],
    generatedReceipts: [],
  };

  try {
    // 1. Load receipt settings
    const settings = await getReceiptSettings(schoolId);
    
    if (!settings || !settings.selectedTemplateId) {
      throw new Error('Receipt template not configured. Please select a template in receipt settings.');
    }

    console.log('✅ Receipt settings loaded. Template:', settings.selectedTemplateName);

    // 2. Query ALL completed payments for this school
    const paymentsRef = collection(db, 'payments');
    let paymentsQuery = query(
      paymentsRef,
      where('schoolId', '==', schoolId),
      where('status', '==', 'completed')
    );

    // Add optional filters
    if (options.studentId) {
      paymentsQuery = query(paymentsQuery, where('studentId', '==', options.studentId));
    }

    const paymentsSnapshot = await getDocs(paymentsQuery);
    result.totalPayments = paymentsSnapshot.size;

    console.log(`📊 Found ${result.totalPayments} completed payments`);

    if (result.totalPayments === 0) {
      console.log('ℹ️ No completed payments found');
      return result;
    }

    // 3. Check which payments already have receipts
    const receiptsRef = collection(db, 'officialReceipts');
    const receiptsQuery = query(
      receiptsRef,
      where('schoolId', '==', schoolId),
      where('status', '==', 'valid')
    );
    const receiptsSnapshot = await getDocs(receiptsQuery);
    
    // Create a Set of payment IDs that already have receipts
    const paymentsWithReceipts = new Set<string>();
    receiptsSnapshot.forEach(doc => {
      const receiptData = doc.data();
      if (receiptData.paymentId) {
        paymentsWithReceipts.add(receiptData.paymentId);
      }
    });

    console.log(`📋 ${paymentsWithReceipts.size} payments already have receipts`);

    // 4. Process each payment
    let current = 0;
    for (const paymentDoc of paymentsSnapshot.docs) {
      current++;
      const paymentId = paymentDoc.id;
      const payment = paymentDoc.data();

      // Update progress
      if (options.onProgress) {
        options.onProgress(
          current, 
          result.totalPayments, 
          `Processing payment ${current}/${result.totalPayments}...`
        );
      }

      // Skip if receipt already exists
      if (paymentsWithReceipts.has(paymentId)) {
        result.receiptsSkipped++;
        console.log(`⏭️ Skipping payment ${paymentId} - receipt already exists`);
        continue;
      }

      // Skip if date filters don't match
      if (options.dateFrom || options.dateTo) {
        const paymentDate = payment.paidDate ? new Date(payment.paidDate) : null;
        if (paymentDate) {
          if (options.dateFrom && paymentDate < options.dateFrom) {
            result.receiptsSkipped++;
            continue;
          }
          if (options.dateTo && paymentDate > options.dateTo) {
            result.receiptsSkipped++;
            continue;
          }
        }
      }

      try {
        // Fetch complete student data
        const studentDoc = payment.studentId 
          ? await getDoc(doc(db, 'users', payment.studentId))
          : null;

        const studentData = studentDoc?.exists() ? studentDoc.data() : null;

        // Prepare payment data for receipt generation
        const paymentData: Partial<PaymentData> & { 
          id: string; 
          studentId: string;
          studentName: string;
          feeId: string;
          feeName: string;
          feeCategory: string;
          amount: number;
          amountPaid: number;
          paymentMethod: string;
          paymentDate: Date;
          isPartialPayment: boolean;
          schoolId: string;
          academicYear: string;
          currency: string;
          processedBy: string;
          processedByName: string;
        } = {
          id: paymentId,
          studentId: payment.studentId || '',
          studentName: studentData?.firstName && studentData?.lastName
            ? `${studentData.firstName} ${studentData.lastName}`
            : payment.studentName || 'Unknown Student',
          grade: studentData?.grade || payment.grade,
          classId: studentData?.classId || payment.classId,
          className: studentData?.className || payment.className,
          feeId: payment.feeDefinitionId || payment.feeId || 'unknown',
          feeName: payment.feeName || 'Payment',
          feeCategory: payment.feeCategory || 'General',
          amount: payment.amount || 0,
          amountPaid: payment.paidAmount || payment.amount || 0,
          paymentMethod: payment.method || payment.paymentMethod || 'cash',
          transactionRef: payment.transactionId || payment.referenceNumber,
          paymentDate: payment.paidDate ? new Date(payment.paidDate) : new Date(),
          isPartialPayment: (payment.paidAmount || payment.amount) < payment.amount,
          schoolId: payment.schoolId,
          academicYear: payment.academicYear || new Date().getFullYear().toString(),
          term: payment.term,
          semester: payment.semester,
          currency: payment.currency || 'USD',
          parentId: studentData?.parentIds?.[0] || payment.parentId,
          parentName: studentData?.parentName || payment.parentName,
          parentEmail: studentData?.parentEmail || payment.parentEmail,
          parentPhone: studentData?.parentPhone || studentData?.phoneNumber || payment.parentPhone,
          processedBy: payment.processedBy || userId,
          processedByName: payment.processedByName || 'Admin',
          notes: payment.notes,
        };

        // Generate receipt
        console.log(`⚡ Generating receipt for payment ${paymentId}...`);
        const receipt = await generateReceiptFromPayment(paymentData as PaymentData, userId);
        
        result.receiptsGenerated++;
        result.generatedReceipts.push({
          paymentId,
          receiptNumber: receipt.receiptNumber,
        });

        console.log(`✅ Receipt generated: ${receipt.receiptNumber}`);

      } catch (error) {
        console.error(`❌ Error generating receipt for payment ${paymentId}:`, error);
        result.errors.push({
          paymentId,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }

      // Add small delay to avoid overwhelming Firestore
      if (current % 10 === 0) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }

    console.log('\n🎉 BULK RECEIPT GENERATION COMPLETE');
    console.log(`   Total Payments: ${result.totalPayments}`);
    console.log(`   ✅ Generated: ${result.receiptsGenerated}`);
    console.log(`   ⏭️ Skipped: ${result.receiptsSkipped}`);
    console.log(`   ❌ Errors: ${result.errors.length}`);

    return result;

  } catch (error) {
    console.error('❌ Fatal error in bulk receipt generation:', error);
    throw error;
  }
}

/**
 * Generate receipts for a specific student's past payments
 */
export async function generateReceiptsForStudent(
  schoolId: string,
  studentId: string,
  userId: string
): Promise<BulkGenerationResult> {
  console.log(`🔄 Generating receipts for student: ${studentId}`);
  
  return generateReceiptsForPastPayments(schoolId, userId, {
    studentId,
  });
}

/**
 * Check how many payments are missing receipts
 */
export async function countPaymentsMissingReceipts(
  schoolId: string
): Promise<{
  totalCompletedPayments: number;
  paymentsWithReceipts: number;
  paymentsMissingReceipts: number;
}> {
  try {
    // Count completed payments
    const paymentsRef = collection(db, 'payments');
    const paymentsQuery = query(
      paymentsRef,
      where('schoolId', '==', schoolId),
      where('status', '==', 'completed')
    );
    const paymentsSnapshot = await getDocs(paymentsQuery);
    const totalCompletedPayments = paymentsSnapshot.size;

    // Count valid receipts
    const receiptsRef = collection(db, 'officialReceipts');
    const receiptsQuery = query(
      receiptsRef,
      where('schoolId', '==', schoolId),
      where('status', '==', 'valid')
    );
    const receiptsSnapshot = await getDocs(receiptsQuery);
    
    // Create a Set of unique payment IDs that have receipts
    const paymentsWithReceiptsSet = new Set<string>();
    receiptsSnapshot.forEach(doc => {
      const receiptData = doc.data();
      if (receiptData.paymentId) {
        paymentsWithReceiptsSet.add(receiptData.paymentId);
      }
    });

    const paymentsWithReceipts = paymentsWithReceiptsSet.size;
    const paymentsMissingReceipts = totalCompletedPayments - paymentsWithReceipts;

    return {
      totalCompletedPayments,
      paymentsWithReceipts,
      paymentsMissingReceipts,
    };
  } catch (error) {
    console.error('Error counting payments missing receipts:', error);
    throw error;
  }
}
