import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  generateReceiptFromPayment, 
  PaymentData,
  GeneratedReceipt 
} from '../services/receiptGenerationService';
import { getReceiptSettings } from '../services/receiptSettingsService';
import toast from 'react-hot-toast';

/**
 * Hook to process payments with automatic receipt generation
 * 
 * Usage:
 * ```tsx
 * const { processPayment, isProcessing, error } = usePaymentWithReceipt();
 * 
 * const handlePayment = async () => {
 *   const receipt = await processPayment(paymentData);
 *   if (receipt) {
 *     console.log('Receipt generated:', receipt.receiptNumber);
 *   }
 * };
 * ```
 */
export function usePaymentWithReceipt() {
  const { user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastReceipt, setLastReceipt] = useState<GeneratedReceipt | null>(null);

  /**
   * Process a payment and automatically generate receipt if conditions are met
   * 
   * @param paymentData - The payment information
   * @returns Generated receipt or null if receipt generation was skipped
   */
  const processPayment = async (
    paymentData: PaymentData
  ): Promise<GeneratedReceipt | null> => {
    try {
      setIsProcessing(true);
      setError(null);

      if (!user?.id) {
        throw new Error('User not authenticated');
      }

      // Check if auto-generation is enabled
      const settings = await getReceiptSettings(paymentData.schoolId);
      
      if (!settings.autoGenerateEnabled) {
        console.log('Auto-generation disabled. Skipping receipt generation.');
        return null;
      }

      // Generate receipt
      const receipt = await generateReceiptFromPayment(paymentData, user.id);
      
      setLastReceipt(receipt);
      toast.success(`Receipt ${receipt.receiptNumber} generated successfully`);
      
      return receipt;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to process payment';
      setError(errorMessage);
      console.error('Error processing payment with receipt:', err);
      
      // Don't show error toast if auto-generation is simply not configured
      if (!errorMessage.includes('No receipt template selected')) {
        toast.error(errorMessage);
      }
      
      return null;
    } finally {
      setIsProcessing(false);
    }
  };

  /**
   * Clear the last generated receipt from state
   */
  const clearLastReceipt = () => {
    setLastReceipt(null);
  };

  /**
   * Clear error state
   */
  const clearError = () => {
    setError(null);
  };

  return {
    processPayment,
    isProcessing,
    error,
    lastReceipt,
    clearLastReceipt,
    clearError,
  };
}

/**
 * Example integration with existing payment flow
 * 
 * This shows how to integrate automatic receipt generation into an existing
 * payment processing component.
 * 
 * @example
 * ```tsx
 * // In your payment component:
 * import { usePaymentWithReceipt } from '../hooks/usePaymentWithReceipt';
 * 
 * function PaymentForm() {
 *   const { processPayment, isProcessing, lastReceipt } = usePaymentWithReceipt();
 *   
 *   const handleSubmit = async (formData) => {
 *     // 1. First, save the payment to your database
 *     const payment = await savePaymentToDatabase(formData);
 *     
 *     // 2. Prepare payment data for receipt generation
 *     const paymentData: PaymentData = {
 *       id: payment.id,
 *       studentId: formData.studentId,
 *       studentName: formData.studentName,
 *       grade: formData.grade,
 *       classId: formData.classId,
 *       className: formData.className,
 *       feeId: formData.feeId,
 *       feeName: formData.feeName,
 *       feeCategory: formData.feeCategory,
 *       amount: formData.amount,
 *       amountPaid: formData.amountPaid,
 *       paymentMethod: formData.paymentMethod,
 *       transactionRef: formData.transactionRef,
 *       paymentDate: new Date(),
 *       isPartialPayment: formData.amountPaid < formData.amount,
 *       schoolId: user.schoolId,
 *       academicYear: formData.academicYear,
 *       term: formData.term,
 *       currency: formData.currency,
 *       parentId: formData.parentId,
 *       parentName: formData.parentName,
 *       parentEmail: formData.parentEmail,
 *       parentPhone: formData.parentPhone,
 *       processedBy: user.id,
 *       processedByName: user.name,
 *     };
 *     
 *     // 3. Automatically generate receipt if configured
 *     const receipt = await processPayment(paymentData);
 *     
 *     // 4. Show success message
 *     if (receipt) {
 *       toast.success(`Payment recorded. Receipt ${receipt.receiptNumber} generated.`);
 *     } else {
 *       toast.success('Payment recorded successfully.');
 *     }
 *   };
 *   
 *   return (
 *     <form onSubmit={handleSubmit}>
 *       {/* Your payment form fields *\/}
 *       
 *       {lastReceipt && (
 *         <div className="success-message">
 *           Receipt generated: {lastReceipt.receiptNumber}
 *           <button onClick={() => printReceipt(lastReceipt)}>Print</button>
 *         </div>
 *       )}
 *       
 *       <button type="submit" disabled={isProcessing}>
 *         {isProcessing ? 'Processing...' : 'Submit Payment'}
 *       </button>
 *     </form>
 *   );
 * }
 * ```
 */
