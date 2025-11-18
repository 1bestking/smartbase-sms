/**
 * Receipt Service
 * Handles generation and management of payment receipts
 */

import { Payment } from './feeService';

export interface ReceiptData {
  receiptNumber: string;
  schoolName: string;
  schoolAddress?: string;
  schoolContact?: string;
  studentName: string;
  studentId: string;
  grade?: number;
  className?: string;
  feeName: string;
  amount: number;
  paidAmount: number;
  currency: string;
  paymentMethod?: string;
  referenceNumber?: string;
  transactionId?: string;
  paidDate: string;
  processedByName?: string;
  notes?: string;
}

/**
 * Generate receipt HTML for printing or PDF conversion
 */
export const generateReceiptHTML = (receipt: ReceiptData): string => {
  const balance = receipt.amount - receipt.paidAmount;
  const paymentStatus = balance > 0 ? 'PARTIAL PAYMENT' : 'PAID IN FULL';
  
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Payment Receipt - ${receipt.receiptNumber}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Arial', sans-serif;
      padding: 20px;
      color: #333;
    }
    
    .receipt-container {
      max-width: 800px;
      margin: 0 auto;
      border: 2px solid #333;
      padding: 30px;
      background: white;
    }
    
    .receipt-header {
      text-align: center;
      border-bottom: 3px solid #333;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    
    .school-name {
      font-size: 28px;
      font-weight: bold;
      color: #1a56db;
      margin-bottom: 5px;
    }
    
    .school-details {
      font-size: 12px;
      color: #666;
      margin-top: 5px;
    }
    
    .receipt-title {
      font-size: 24px;
      font-weight: bold;
      margin-top: 15px;
      text-transform: uppercase;
      letter-spacing: 2px;
    }
    
    .receipt-number {
      font-size: 14px;
      color: #666;
      margin-top: 5px;
    }
    
    .receipt-body {
      margin: 30px 0;
    }
    
    .info-section {
      margin-bottom: 25px;
    }
    
    .info-row {
      display: flex;
      padding: 10px 0;
      border-bottom: 1px solid #eee;
    }
    
    .info-label {
      flex: 0 0 200px;
      font-weight: bold;
      color: #555;
    }
    
    .info-value {
      flex: 1;
      color: #333;
    }
    
    .payment-details {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 8px;
      margin: 30px 0;
    }
    
    .amount-row {
      display: flex;
      justify-content: space-between;
      padding: 12px 0;
      font-size: 16px;
    }
    
    .amount-row.total {
      border-top: 2px solid #333;
      margin-top: 10px;
      padding-top: 15px;
      font-size: 20px;
      font-weight: bold;
    }
    
    .amount-value {
      font-weight: bold;
      color: #1a56db;
    }
    
    .status-badge {
      display: inline-block;
      padding: 8px 16px;
      border-radius: 4px;
      font-weight: bold;
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    
    .status-paid {
      background: #10b981;
      color: white;
    }
    
    .status-partial {
      background: #f59e0b;
      color: white;
    }
    
    .receipt-footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 2px solid #333;
      text-align: center;
    }
    
    .footer-note {
      font-size: 12px;
      color: #666;
      margin-top: 10px;
    }
    
    .signature-section {
      display: flex;
      justify-content: space-between;
      margin-top: 50px;
      padding: 0 40px;
    }
    
    .signature-box {
      text-align: center;
    }
    
    .signature-line {
      width: 200px;
      border-top: 2px solid #333;
      margin: 40px auto 10px;
    }
    
    .signature-label {
      font-size: 12px;
      color: #666;
    }
    
    @media print {
      body {
        padding: 0;
      }
      
      .receipt-container {
        border: none;
        max-width: 100%;
      }
      
      .no-print {
        display: none;
      }
    }
  </style>
</head>
<body>
  <div class="receipt-container">
    <!-- Header -->
    <div class="receipt-header">
      <div class="school-name">${receipt.schoolName}</div>
      ${receipt.schoolAddress ? `<div class="school-details">${receipt.schoolAddress}</div>` : ''}
      ${receipt.schoolContact ? `<div class="school-details">${receipt.schoolContact}</div>` : ''}
      <div class="receipt-title">Payment Receipt</div>
      <div class="receipt-number">Receipt No: ${receipt.receiptNumber}</div>
      <div class="receipt-number">Date: ${new Date(receipt.paidDate).toLocaleDateString()}</div>
    </div>
    
    <!-- Student Information -->
    <div class="receipt-body">
      <div class="info-section">
        <h3 style="margin-bottom: 15px; color: #1a56db;">Student Information</h3>
        <div class="info-row">
          <div class="info-label">Student Name:</div>
          <div class="info-value">${receipt.studentName}</div>
        </div>
        <div class="info-row">
          <div class="info-label">Student ID:</div>
          <div class="info-value">${receipt.studentId}</div>
        </div>
        ${receipt.grade ? `
        <div class="info-row">
          <div class="info-label">Grade:</div>
          <div class="info-value">${receipt.grade}</div>
        </div>
        ` : ''}
        ${receipt.className ? `
        <div class="info-row">
          <div class="info-label">Class:</div>
          <div class="info-value">${receipt.className}</div>
        </div>
        ` : ''}
      </div>
      
      <!-- Payment Information -->
      <div class="info-section">
        <h3 style="margin-bottom: 15px; color: #1a56db;">Payment Information</h3>
        <div class="info-row">
          <div class="info-label">Fee Type:</div>
          <div class="info-value">${receipt.feeName}</div>
        </div>
        ${receipt.paymentMethod ? `
        <div class="info-row">
          <div class="info-label">Payment Method:</div>
          <div class="info-value">${receipt.paymentMethod.replace(/_/g, ' ').toUpperCase()}</div>
        </div>
        ` : ''}
        ${receipt.referenceNumber ? `
        <div class="info-row">
          <div class="info-label">Reference Number:</div>
          <div class="info-value">${receipt.referenceNumber}</div>
        </div>
        ` : ''}
        ${receipt.transactionId ? `
        <div class="info-row">
          <div class="info-label">Transaction ID:</div>
          <div class="info-value">${receipt.transactionId}</div>
        </div>
        ` : ''}
        ${receipt.processedByName ? `
        <div class="info-row">
          <div class="info-label">Processed By:</div>
          <div class="info-value">${receipt.processedByName}</div>
        </div>
        ` : ''}
      </div>
      
      <!-- Payment Details -->
      <div class="payment-details">
        <div class="amount-row">
          <span>Total Amount Due:</span>
          <span class="amount-value">${receipt.currency} ${receipt.amount.toFixed(2)}</span>
        </div>
        <div class="amount-row">
          <span>Amount Paid:</span>
          <span class="amount-value">${receipt.currency} ${receipt.paidAmount.toFixed(2)}</span>
        </div>
        ${balance > 0 ? `
        <div class="amount-row">
          <span>Balance Remaining:</span>
          <span class="amount-value" style="color: #dc2626;">${receipt.currency} ${balance.toFixed(2)}</span>
        </div>
        ` : ''}
        <div class="amount-row total">
          <span>Payment Status:</span>
          <span class="status-badge ${balance > 0 ? 'status-partial' : 'status-paid'}">${paymentStatus}</span>
        </div>
      </div>
      
      ${receipt.notes ? `
      <div class="info-section">
        <h3 style="margin-bottom: 15px; color: #1a56db;">Notes</h3>
        <p style="color: #666; line-height: 1.6;">${receipt.notes}</p>
      </div>
      ` : ''}
    </div>
    
    <!-- Signature Section -->
    <div class="signature-section">
      <div class="signature-box">
        <div class="signature-line"></div>
        <div class="signature-label">Authorized Signature</div>
      </div>
      <div class="signature-box">
        <div class="signature-line"></div>
        <div class="signature-label">Student/Guardian Signature</div>
      </div>
    </div>
    
    <!-- Footer -->
    <div class="receipt-footer">
      <p style="font-weight: bold;">Thank you for your payment!</p>
      <p class="footer-note">This is an official receipt. Please keep it for your records.</p>
      <p class="footer-note">For any queries, please contact the school administration.</p>
    </div>
  </div>
</body>
</html>
  `.trim();
};

/**
 * Convert payment data to receipt data
 */
export const paymentToReceiptData = (
  payment: Payment,
  schoolData: {
    name: string;
    address?: string;
    contact?: string;
  }
): ReceiptData => {
  return {
    receiptNumber: payment.receiptNumber || 'N/A',
    schoolName: schoolData.name,
    schoolAddress: schoolData.address,
    schoolContact: schoolData.contact,
    studentName: payment.studentName,
    studentId: payment.studentId,
    grade: payment.grade,
    className: payment.className,
    feeName: payment.feeName,
    amount: payment.amount,
    paidAmount: payment.paidAmount || 0,
    currency: payment.currency,
    paymentMethod: payment.method,
    referenceNumber: payment.referenceNumber,
    transactionId: payment.transactionId,
    paidDate: payment.paidDate || new Date().toISOString().split('T')[0],
    processedByName: payment.processedByName,
    notes: payment.notes,
  };
};

/**
 * Print receipt
 */
export const printReceipt = (receiptHTML: string): void => {
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(receiptHTML);
    printWindow.document.close();
    printWindow.focus();
    
    // Wait for content to load before printing
    printWindow.onload = () => {
      printWindow.print();
    };
  }
};

/**
 * Download receipt as HTML file
 */
export const downloadReceiptHTML = (receiptHTML: string, receiptNumber: string): void => {
  const blob = new Blob([receiptHTML], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `receipt_${receiptNumber}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Generate and print receipt from payment
 */
export const generateAndPrintReceipt = (
  payment: Payment,
  schoolData: { name: string; address?: string; contact?: string }
): void => {
  const receiptData = paymentToReceiptData(payment, schoolData);
  const receiptHTML = generateReceiptHTML(receiptData);
  printReceipt(receiptHTML);
};

/**
 * Generate and download receipt from payment
 */
export const generateAndDownloadReceipt = (
  payment: Payment,
  schoolData: { name: string; address?: string; contact?: string }
): void => {
  const receiptData = paymentToReceiptData(payment, schoolData);
  const receiptHTML = generateReceiptHTML(receiptData);
  downloadReceiptHTML(receiptHTML, receiptData.receiptNumber);
};

export default {
  generateReceiptHTML,
  paymentToReceiptData,
  printReceipt,
  downloadReceiptHTML,
  generateAndPrintReceipt,
  generateAndDownloadReceipt,
};
