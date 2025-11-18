import { 
  collection, 
  addDoc, 
  Timestamp,
  doc,
  getDoc,
  updateDoc
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { ReceiptSettings } from '../types/receiptSettings';
import { 
  getReceiptSettings, 
  shouldGenerateReceipt, 
  incrementReceiptNumber,
  generateReceiptNumber 
} from './receiptSettingsService';
import {
  getAllReceiptKeywords,
  createDataMapping,
  replaceKeywords
} from './reportCardKeywordsService';

/**
 * Payment data structure for receipt generation
 */
export interface PaymentData {
  id: string;
  studentId: string;
  studentName: string;
  grade?: number;
  classId?: string;
  className?: string;
  feeId: string;
  feeName: string;
  feeCategory: string;
  amount: number;
  amountPaid: number;
  paymentMethod: string;
  transactionRef?: string;
  paymentDate: Date;
  isPartialPayment: boolean;
  schoolId: string;
  academicYear: string;
  term?: string;
  semester?: string;
  currency: string;
  paidBy?: string;
  parentId?: string;
  parentName?: string;
  parentEmail?: string;
  parentPhone?: string;
  processedBy: string;
  processedByName: string;
  notes?: string;
}

/**
 * Generated receipt data structure
 */
export interface GeneratedReceipt {
  id?: string;
  receiptNumber: string;
  schoolId: string;
  studentId: string;
  studentName: string;
  grade?: number;
  classId?: string;
  className?: string;
  parentId?: string;
  parentName?: string;
  feeId: string;
  feeName: string;
  feeCategory: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  transactionRef?: string;
  paymentId: string;
  templateId: string;
  templateName: string;
  templateHTML: string;
  issuedAt: Timestamp;
  issuedBy: string;
  issuedByName: string;
  academicYear: string;
  term?: string;
  semester?: string;
  status: 'valid' | 'voided' | 'replaced';
  verificationCode: string;
  isDuplicate?: boolean;
  originalReceiptId?: string;
  voidedAt?: Timestamp;
  voidedBy?: string;
  voidReason?: string;
  replacedBy?: string;
  notes?: string;
  emailSent?: boolean;
  smsSent?: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/**
 * Template element types for dynamic data replacement
 */
interface TemplateElement {
  id: string;
  type: string;
  content?: string;
  styles?: Record<string, any>;
  dataBinding?: string;
  [key: string]: any;
}

/**
 * Generates a verification code for the receipt
 */
function generateVerificationCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 12; i++) {
    if (i > 0 && i % 4 === 0) code += '-';
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

/**
 * Replaces template element content with actual payment data using report card keywords
 */
async function applyDataBindings(
  elements: TemplateElement[], 
  paymentData: PaymentData,
  receiptNumber: string,
  verificationCode: string,
  schoolId: string
): Promise<TemplateElement[]> {
  // Load report card keywords from grade settings
  const keywords = await getAllReceiptKeywords(schoolId);
  
  // Prepare extended payment data with receipt-specific fields
  const extendedPaymentData = {
    ...paymentData,
    receiptNumber,
    receiptDate: paymentData.paymentDate,
    receiptTime: paymentData.paymentDate,
    verificationCode,
    gradeLevel: paymentData.grade ? `Grade ${paymentData.grade}` : '',
    studentIdNumber: paymentData.studentId,
    paymentType: paymentData.isPartialPayment ? 'Partial Payment' : 'Full Payment',
    issuedByName: paymentData.processedByName,
  };
  
  // Create data mapping using report card keywords
  const dataMapping = createDataMapping(extendedPaymentData, keywords);
  
  return elements.map(element => {
    const newElement = { ...element };
    
    // Replace content with data binding using keywords
    if (element.content && typeof element.content === 'string') {
      newElement.content = replaceKeywords(element.content, dataMapping, keywords);
    }
    
    // Also handle dataBinding field for backward compatibility
    if (element.dataBinding && dataMapping[element.dataBinding]) {
      newElement.content = dataMapping[element.dataBinding];
    }
    
    return newElement;
  });
}

/**
 * Replace template variables in HTML/content with actual data
 */
async function replaceTemplateVariables(templateString: string, data: any): Promise<string> {
  let result = templateString;
  
  // Replace {{variable}} patterns
  const variablePattern = /\{\{\s*([\w\.]+)\s*\}\}/g;
  result = result.replace(variablePattern, (match, variableName) => {
    const value = getNestedProperty(data, variableName);
    return value !== undefined ? String(value) : match;
  });
  
  // Replace [[KEYWORD]] patterns (report card keywords)
  const keywordPattern = /\[\[([A-Z_]+)\]\]/g;
  const keywords = await getAllReceiptKeywords(data.schoolId);
  const dataMapping = createDataMapping(data, keywords);
  result = replaceKeywords(result, dataMapping, keywords);
  
  return result;
}

/**
 * Get nested property from object using dot notation
 */
function getNestedProperty(obj: any, path: string): any {
  return path.split('.').reduce((current, prop) => current?.[prop], obj);
}

/**
 * Generate basic fallback receipt HTML
 */
function generateBasicReceiptHTML(data: any, receiptNumber: string, verificationCode: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 40px; }
        .header { text-align: center; margin-bottom: 40px; border-bottom: 2px solid #333; padding-bottom: 20px; }
        .title { font-size: 28px; font-weight: bold; color: #333; margin: 10px 0; }
        .receipt-number { font-size: 18px; color: #666; margin: 10px 0; }
        .section { margin: 20px 0; }
        .label { font-weight: bold; color: #555; }
        .value { color: #333; }
        .amount { font-size: 24px; font-weight: bold; color: #2563eb; margin: 20px 0; }
        .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid #333; text-align: center; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="title">${data.schoolName || 'School'}</div>
        <div>Official Receipt</div>
        <div class="receipt-number">Receipt No: ${receiptNumber}</div>
      </div>
      
      <div class="section">
        <div><span class="label">Student:</span> <span class="value">${data.studentName}</span></div>
        <div><span class="label">Grade:</span> <span class="value">${data.grade ? `Grade ${data.grade}` : 'N/A'}</span></div>
        <div><span class="label">Date:</span> <span class="value">${data.paymentDate ? new Date(data.paymentDate).toLocaleDateString() : ''}</span></div>
      </div>
      
      <div class="section">
        <div><span class="label">Fee:</span> <span class="value">${data.feeName}</span></div>
        <div><span class="label">Category:</span> <span class="value">${data.feeCategory}</span></div>
        <div><span class="label">Payment Method:</span> <span class="value">${data.paymentMethod}</span></div>
      </div>
      
      <div class="amount">
        Amount: ${data.currency} ${data.amount?.toFixed(2)}
      </div>
      
      <div class="section">
        <div><span class="label">Processed By:</span> <span class="value">${data.processedByName}</span></div>
        <div><span class="label">Verification Code:</span> <span class="value">${verificationCode}</span></div>
      </div>
      
      <div class="footer">
        <p>This is an official receipt. Thank you for your payment.</p>
        <p>${data.schoolAddress || ''}</p>
      </div>
    </body>
    </html>
  `;
}

/**
 * Converts template elements to HTML string
 */
function generateHTMLFromElements(elements: TemplateElement[]): string {
  let html = '<!DOCTYPE html><html><head><style>';
  html += 'body { margin: 0; padding: 20px; font-family: Arial, sans-serif; }';
  html += '.element { margin: 10px 0; }';
  html += '</style></head><body>';
  
  elements.forEach(element => {
    const styles = element.styles || {};
    const styleString = Object.entries(styles)
      .map(([key, value]) => `${key}: ${value}`)
      .join('; ');
    
    switch (element.type) {
      case 'text':
        html += `<div class="element" style="${styleString}">${element.content || ''}</div>`;
        break;
      case 'heading':
        html += `<h2 class="element" style="${styleString}">${element.content || ''}</h2>`;
        break;
      case 'image':
        if (element.src) {
          html += `<img class="element" src="${element.src}" style="${styleString}" alt="${element.alt || ''}" />`;
        }
        break;
      case 'divider':
        html += `<hr class="element" style="${styleString}" />`;
        break;
      case 'table':
        // Basic table rendering
        html += `<table class="element" style="${styleString}"><tbody>`;
        if (element.rows && Array.isArray(element.rows)) {
          element.rows.forEach((row: any) => {
            html += '<tr>';
            if (row.cells && Array.isArray(row.cells)) {
              row.cells.forEach((cell: any) => {
                html += `<td>${cell.content || ''}</td>`;
              });
            }
            html += '</tr>';
          });
        }
        html += '</tbody></table>';
        break;
      default:
        html += `<div class="element" style="${styleString}">${element.content || ''}</div>`;
    }
  });
  
  html += '</body></html>';
  return html;
}

/**
 * Generates a receipt from a payment using the selected template
 * 
 * @param paymentData - The payment information
 * @param userId - The ID of the user generating the receipt
 * @returns The generated receipt document
 */
export async function generateReceiptFromPayment(
  paymentData: PaymentData,
  userId: string
): Promise<GeneratedReceipt> {
  const startTime = Date.now();
  console.log('⚡ Starting real-time receipt generation...');
  
  try {
    // PARALLEL DATA LOADING - Load all required data simultaneously for speed
    const [settings, studentDoc, schoolDoc] = await Promise.all([
      // 1. Load receipt settings
      getReceiptSettings(paymentData.schoolId),
      
      // 2. Load complete student data if needed
      paymentData.studentId 
        ? getDoc(doc(db, 'users', paymentData.studentId))
        : Promise.resolve(null),
      
      // 3. Load school information
      getDoc(doc(db, 'schools', paymentData.schoolId)),
    ]);
    
    console.log('✅ Data loaded in', Date.now() - startTime, 'ms');
    
    // 4. Check if receipt settings exist
    if (!settings) {
      console.error('❌ Receipt settings not found for school:', paymentData.schoolId);
      throw new Error('Receipt settings not found. Please configure receipt settings first.');
    }
    
    console.log('🔍 Checking if receipt should be generated:', {
      autoGenerateEnabled: settings.autoGenerateEnabled,
      selectedTemplateId: settings.selectedTemplateId,
      generationMode: settings.generationMode,
    });
    
    // Check if receipt should be generated
    if (!shouldGenerateReceipt(settings, {
      amount: paymentData.amount,
      grade: paymentData.grade,
      className: paymentData.className,
      feeCategory: paymentData.feeCategory,
      paymentMethod: paymentData.paymentMethod,
      collectorId: paymentData.processedBy,
      studentId: paymentData.studentId,
    })) {
      console.error('❌ Payment does not meet receipt generation criteria');
      throw new Error('Payment does not meet criteria for receipt generation');
    }
    
    // 5. Verify template is selected
    if (!settings.selectedTemplateId || !settings.selectedTemplateName) {
      throw new Error('No receipt template selected. Please select a template in receipt settings.');
    }
    
    // 6. Enrich payment data with complete student and school information
    let enrichedPaymentData = { ...paymentData };
    
    if (studentDoc?.exists()) {
      const studentData = studentDoc.data();
      enrichedPaymentData = {
        ...enrichedPaymentData,
        studentName: studentData.firstName && studentData.lastName 
          ? `${studentData.firstName} ${studentData.lastName}` 
          : paymentData.studentName,
        grade: studentData.grade || paymentData.grade,
        classId: studentData.classId || paymentData.classId,
        className: studentData.className || paymentData.className,
        parentId: studentData.parentIds?.[0] || paymentData.parentId,
        parentName: studentData.parentName || paymentData.parentName,
        parentEmail: studentData.parentEmail || paymentData.parentEmail,
        parentPhone: studentData.parentPhone || studentData.phoneNumber || paymentData.parentPhone,
      };
      console.log('✅ Student data enriched:', enrichedPaymentData.studentName);
    }
    
    // 7. Add school information to payment data
    if (schoolDoc?.exists()) {
      const schoolData = schoolDoc.data();
      enrichedPaymentData = {
        ...enrichedPaymentData,
        schoolName: schoolData.name,
        schoolAddress: schoolData.address,
        schoolPhone: schoolData.phone,
        schoolEmail: schoolData.email,
        schoolLogo: schoolData.logo,
      } as any;
      console.log('✅ School data enriched:', schoolData.name);
    }
    
    // 8. Load the template from spreadsheetTemplates collection
    const templateDoc = await getDoc(
      doc(db, 'spreadsheetTemplates', settings.selectedTemplateId)
    );
    
    if (!templateDoc.exists()) {
      throw new Error('Selected receipt template not found');
    }
    
    const template = templateDoc.data();
    
    console.log('📋 Template loaded:', {
      id: settings.selectedTemplateId,
      type: template.type,
      templateSchoolId: template.schoolId,
      paymentSchoolId: paymentData.schoolId,
      match: template.schoolId === paymentData.schoolId,
      hasHTML: !!template.html,
      hasContent: !!template.content,
      hasElements: !!template.elements
    });
    
    // Verify template belongs to this school
    // Note: Accept both 'receipt' and 'master' types (master templates can be used for receipts)
    if (template.schoolId !== paymentData.schoolId) {
      console.error('❌ Template validation failed:', {
        templateType: template.type,
        templateSchoolId: template.schoolId,
        paymentSchoolId: paymentData.schoolId,
        reason: 'School ID mismatch'
      });
      throw new Error('Template does not belong to this school');
    }
    
    // Warn if template type is unexpected (but still allow it)
    if (template.type !== 'receipt' && template.type !== 'master') {
      console.warn('⚠️ Unexpected template type:', template.type, '- Expected: receipt or master');
    }
    
    // 9. Generate receipt number and verification code in parallel
    const [receiptNumberValue, verificationCode] = await Promise.all([
      incrementReceiptNumber(enrichedPaymentData.schoolId),
      Promise.resolve(generateVerificationCode()),
    ]);
    const receiptNumber = generateReceiptNumber(settings, receiptNumberValue);
    
    console.log('✅ Receipt number generated:', receiptNumber);
    
    // 10. Use template's native HTML/content or render from elements
    let templateHTML: string;
    
    if (template.html) {
      // Template has pre-rendered HTML - use it directly with data replacement
      templateHTML = await replaceTemplateVariables(template.html, {
        ...enrichedPaymentData,
        receiptNumber,
        verificationCode,
      });
      console.log('✅ Using template HTML directly');
    } else if (template.content) {
      // Template has content field - use it with data replacement
      templateHTML = await replaceTemplateVariables(template.content, {
        ...enrichedPaymentData,
        receiptNumber,
        verificationCode,
      });
      console.log('✅ Using template content field');
    } else if (template.elements && template.elements.length > 0) {
      // Template has elements - apply data bindings and render
      const processedElements = await applyDataBindings(
        template.elements,
        enrichedPaymentData,
        receiptNumber,
        verificationCode,
        enrichedPaymentData.schoolId
      );
      templateHTML = generateHTMLFromElements(processedElements);
      console.log('✅ Generated HTML from template elements');
    } else {
      // Fallback: create basic receipt HTML
      templateHTML = generateBasicReceiptHTML(enrichedPaymentData, receiptNumber, verificationCode);
      console.warn('⚠️ Template has no HTML/content/elements - using fallback');
    }
    
    console.log('✅ Template processed in', Date.now() - startTime, 'ms');
    
    // 12. Create receipt document with ENRICHED data
    const receipt: GeneratedReceipt = {
      receiptNumber,
      schoolId: enrichedPaymentData.schoolId,
      studentId: enrichedPaymentData.studentId,
      studentName: enrichedPaymentData.studentName,
      grade: enrichedPaymentData.grade,
      classId: enrichedPaymentData.classId,
      className: enrichedPaymentData.className,
      parentId: enrichedPaymentData.parentId,
      parentName: enrichedPaymentData.parentName,
      feeId: enrichedPaymentData.feeId,
      feeName: enrichedPaymentData.feeName,
      feeCategory: enrichedPaymentData.feeCategory,
      amount: enrichedPaymentData.amount,
      currency: enrichedPaymentData.currency,
      paymentMethod: enrichedPaymentData.paymentMethod,
      transactionRef: enrichedPaymentData.transactionRef,
      paymentId: enrichedPaymentData.id,
      templateId: settings.selectedTemplateId,
      templateName: settings.selectedTemplateName,
      templateHTML,
      issuedAt: Timestamp.fromDate(enrichedPaymentData.paymentDate),
      issuedBy: userId,
      issuedByName: enrichedPaymentData.processedByName,
      academicYear: enrichedPaymentData.academicYear,
      term: enrichedPaymentData.term,
      semester: enrichedPaymentData.semester,
      status: 'valid',
      verificationCode,
      emailSent: false,
      smsSent: false,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };
    
    // Remove undefined fields (Firestore doesn't allow undefined values)
    Object.keys(receipt).forEach(key => {
      if (receipt[key as keyof GeneratedReceipt] === undefined) {
        delete receipt[key as keyof GeneratedReceipt];
      }
    });
    
    // 13. Save receipt to Firestore - CRITICAL FOR REAL-TIME DELIVERY
    const receiptRef = await addDoc(
      collection(db, 'officialReceipts'),
      receipt
    );
    
    receipt.id = receiptRef.id;
    
    const saveTime = Date.now() - startTime;
    console.log('✅ Receipt saved to Firestore in', saveTime, 'ms');
    console.log('🎉 RECEIPT GENERATED:', receiptNumber, '- Total time:', saveTime, 'ms');
    
    // 14. Handle duplicate for parent if enabled (non-blocking)
    if (settings.createDuplicateForParent && enrichedPaymentData.parentId) {
      // Don't wait for duplicate - save in background
      addDoc(
        collection(db, 'officialReceipts'),
        { 
          ...receipt,
          isDuplicate: true,
          originalReceiptId: receiptRef.id,
        }
      ).then(() => {
        console.log('✅ Duplicate receipt created for parent');
      }).catch(err => {
        console.error('⚠️ Failed to create duplicate receipt:', err);
      });
    }
    
    // 15. Send notifications in background (non-blocking for speed)
    if (settings.sendEmailNotification && enrichedPaymentData.parentEmail) {
      sendReceiptEmail(receipt, enrichedPaymentData.parentEmail).catch(err => {
        console.error('⚠️ Email notification failed:', err);
      });
    }
    
    if (settings.sendSMSNotification && enrichedPaymentData.parentPhone) {
      sendReceiptSMS(receipt, enrichedPaymentData.parentPhone).catch(err => {
        console.error('⚠️ SMS notification failed:', err);
      });
    }
    
    // 16. Send INSTANT in-app notification to student/parent
    const notificationPromises: Promise<any>[] = [];
    
    // Notify student
    if (enrichedPaymentData.studentId) {
      const studentNotification = addDoc(
        collection(db, 'notifications'),
        {
          userId: enrichedPaymentData.studentId,
          type: 'receipt',
          title: 'New Receipt Generated',
          message: `Receipt ${receiptNumber} for ${enrichedPaymentData.feeName} - ${enrichedPaymentData.currency} ${enrichedPaymentData.amount}`,
          link: `/receipts/${receipt.id}`,
          read: false,
          schoolId: enrichedPaymentData.schoolId,
          createdAt: Timestamp.now(),
        }
      ).catch(err => console.error('⚠️ Student notification failed:', err));
      
      notificationPromises.push(studentNotification);
    }
    
    // Notify parent
    if (enrichedPaymentData.parentId) {
      const parentNotification = addDoc(
        collection(db, 'notifications'),
        {
          userId: enrichedPaymentData.parentId,
          type: 'receipt',
          title: 'Payment Receipt Available',
          message: `Receipt ${receiptNumber} for ${enrichedPaymentData.studentName} - ${enrichedPaymentData.feeName}: ${enrichedPaymentData.currency} ${enrichedPaymentData.amount}`,
          link: `/receipts/${receipt.id}`,
          read: false,
          schoolId: enrichedPaymentData.schoolId,
          createdAt: Timestamp.now(),
        }
      ).catch(err => console.error('⚠️ Parent notification failed:', err));
      
      notificationPromises.push(parentNotification);
    }
    
    // Send notifications in background (don't wait)
    Promise.all(notificationPromises).then(() => {
      console.log('✅ In-app notifications sent');
    });
    
    // Return immediately for real-time performance
    return receipt;
  } catch (error) {
    console.error('❌ Receipt generation failed:', error);
    throw error;
  }
}

/**
 * Sends receipt via email
 */
async function sendReceiptEmail(receipt: GeneratedReceipt, email: string): Promise<void> {
  try {
    // TODO: Implement email sending using your email service
    // This could integrate with SendGrid, AWS SES, or another email provider
    console.log(`Sending receipt ${receipt.receiptNumber} to ${email}`);
    
    // For now, just log. You would implement actual email sending here:
    // await emailService.send({
    //   to: email,
    //   subject: `Receipt ${receipt.receiptNumber} - ${receipt.feeName}`,
    //   html: receipt.templateHTML,
    //   attachments: [
    //     {
    //       filename: `receipt-${receipt.receiptNumber}.pdf`,
    //       content: await generatePDF(receipt.templateHTML)
    //     }
    //   ]
    // });
    
  } catch (error) {
    console.error('Error sending receipt email:', error);
    // Don't throw - we don't want email failure to stop receipt generation
  }
}

/**
 * Sends receipt via SMS
 */
async function sendReceiptSMS(receipt: GeneratedReceipt, phone: string): Promise<void> {
  try {
    // TODO: Implement SMS sending using your SMS service
    // This could integrate with Twilio, AWS SNS, or another SMS provider
    console.log(`Sending receipt SMS to ${phone}`);
    
    const message = `Receipt ${receipt.receiptNumber}: Payment of ${receipt.currency} ${receipt.amount.toFixed(2)} received for ${receipt.feeName}. Verification: ${receipt.verificationCode}`;
    
    // For now, just log. You would implement actual SMS sending here:
    // await smsService.send({
    //   to: phone,
    //   message: message
    // });
    
  } catch (error) {
    console.error('Error sending receipt SMS:', error);
    // Don't throw - we don't want SMS failure to stop receipt generation
  }
}

/**
 * Generates a receipt manually (for existing payments)
 * 
 * @param paymentId - The payment ID to generate receipt for
 * @param schoolId - The school ID
 * @param userId - The ID of the user generating the receipt
 */
export async function generateReceiptManually(
  paymentId: string,
  schoolId: string,
  userId: string
): Promise<GeneratedReceipt> {
  try {
    // Load payment data from top-level payments collection
    const paymentDoc = await getDoc(
      doc(db, 'payments', paymentId)
    );
    
    if (!paymentDoc.exists()) {
      throw new Error('Payment not found');
    }
    
    const payment = paymentDoc.data();
    
    // Convert to PaymentData format
    const paymentData: PaymentData = {
      id: paymentDoc.id,
      studentId: payment.studentId,
      studentName: payment.studentName,
      grade: payment.grade,
      classId: payment.classId,
      className: payment.className,
      feeId: payment.feeId,
      feeName: payment.feeName,
      feeCategory: payment.feeCategory,
      amount: payment.amount,
      amountPaid: payment.amountPaid || payment.amount,
      paymentMethod: payment.paymentMethod,
      transactionRef: payment.transactionRef,
      paymentDate: payment.paymentDate?.toDate() || new Date(),
      isPartialPayment: payment.isPartialPayment || false,
      schoolId: payment.schoolId,
      academicYear: payment.academicYear,
      term: payment.term,
      semester: payment.semester,
      currency: payment.currency || 'USD',
      parentId: payment.parentId,
      parentName: payment.parentName,
      parentEmail: payment.parentEmail,
      parentPhone: payment.parentPhone,
      processedBy: userId,
      processedByName: payment.processedByName || 'Admin',
      notes: payment.notes,
    };
    
    return await generateReceiptFromPayment(paymentData, userId);
  } catch (error) {
    console.error('Error generating receipt manually:', error);
    throw error;
  }
}

/**
 * Regenerates a receipt with updated data
 * 
 * @param receiptId - The receipt ID to regenerate
 * @param schoolId - The school ID
 * @param userId - The ID of the user regenerating the receipt
 */
export async function regenerateReceipt(
  receiptId: string,
  schoolId: string,
  userId: string
): Promise<GeneratedReceipt> {
  try {
    // Load existing receipt from top-level officialReceipts collection
    const receiptDoc = await getDoc(
      doc(db, 'officialReceipts', receiptId)
    );
    
    if (!receiptDoc.exists()) {
      throw new Error('Receipt not found');
    }
    
    const existingReceipt = receiptDoc.data();
    
    // Generate new receipt from the same payment
    const newReceipt = await generateReceiptManually(
      existingReceipt.paymentId,
      schoolId,
      userId
    );
    
    // Mark old receipt as replaced
    await addDoc(
      collection(db, 'officialReceipts'),
      {
        ...existingReceipt,
        status: 'replaced',
        replacedBy: newReceipt.id,
        updatedAt: Timestamp.now(),
      }
    );
    
    return newReceipt;
  } catch (error) {
    console.error('Error regenerating receipt:', error);
    throw error;
  }
}
