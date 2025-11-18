// Quick Script to Add Receipt Templates - READY TO RUN
// Just replace SCHOOL_ID and ADMIN_UID below, then run: node runReceiptTemplates.js

const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc, Timestamp } = require('firebase/firestore');

// ===================================================================
// STEP 1: REPLACE THESE TWO VALUES (see instructions below)
// ===================================================================
const SCHOOL_ID = 'YOUR_SCHOOL_ID_HERE';  // Get from browser console: localStorage.getItem('schoolId')
const ADMIN_UID = 'YOUR_ADMIN_UID_HERE';  // Get from browser console: localStorage.getItem('userId')
const ADMIN_NAME = 'Admin';

// ===================================================================
// Firebase Config (Already filled with your project details!)
// ===================================================================
const firebaseConfig = {
  apiKey: "AIzaSyAxufDhO2SRElEurlyJtVRVvTvepYuVYEo",
  authDomain: "smartbase-68d40.firebaseapp.com",
  projectId: "smartbase-68d40",
  storageBucket: "smartbase-68d40.firebasestorage.app",
  messagingSenderId: "244617536977",
  appId: "1:244617536977:web:750440ccd419e365626cf0"
};

// ===================================================================
// Receipt Templates (4 Professional Designs)
// ===================================================================
const receiptTemplates = [
  {
    name: 'Classic Professional Receipt',
    description: 'Traditional formal receipt with clean layout',
    type: 'receipt',
    category: 'receipt',
    visibility: 'visible',
    pageSize: { width: 800, height: 1000 },
    elements: [
      { id: 'header-bg', type: 'rectangle', x: 0, y: 0, width: 800, height: 120, backgroundColor: '#1e40af' },
      { id: 'school-name', type: 'text', x: 50, y: 30, content: '{{schoolName}}', fontSize: 32, fontWeight: 'bold', fontFamily: 'Arial', color: '#ffffff' },
      { id: 'school-address', type: 'text', x: 50, y: 70, content: '{{schoolAddress}}', fontSize: 14, color: '#e0e7ff' },
      { id: 'school-contact', type: 'text', x: 50, y: 90, content: 'Tel: {{schoolPhone}} | Email: {{schoolEmail}}', fontSize: 12, color: '#e0e7ff' },
      { id: 'receipt-title', type: 'text', x: 300, y: 150, content: 'OFFICIAL RECEIPT', fontSize: 28, fontWeight: 'bold', color: '#1e40af' },
      { id: 'receipt-number-label', type: 'text', x: 50, y: 200, content: 'Receipt No:', fontSize: 14, fontWeight: 'bold', color: '#374151' },
      { id: 'receipt-number', type: 'text', x: 150, y: 200, content: '{{receiptNumber}}', fontSize: 14, color: '#1f2937' },
      { id: 'receipt-date-label', type: 'text', x: 550, y: 200, content: 'Date:', fontSize: 14, fontWeight: 'bold', color: '#374151' },
      { id: 'receipt-date', type: 'text', x: 600, y: 200, content: '{{receiptDate}}', fontSize: 14, color: '#1f2937' },
      { id: 'divider-1', type: 'line', x: 50, y: 230, width: 700, height: 2, backgroundColor: '#d1d5db' },
      { id: 'student-section-title', type: 'text', x: 50, y: 260, content: 'STUDENT INFORMATION', fontSize: 16, fontWeight: 'bold', color: '#1e40af' },
      { id: 'student-name-label', type: 'text', x: 50, y: 290, content: 'Student Name:', fontSize: 13, fontWeight: 'bold', color: '#374151' },
      { id: 'student-name', type: 'text', x: 180, y: 290, content: '{{studentName}}', fontSize: 13, color: '#1f2937' },
      { id: 'student-id-label', type: 'text', x: 50, y: 315, content: 'Student ID:', fontSize: 13, fontWeight: 'bold', color: '#374151' },
      { id: 'student-id', type: 'text', x: 180, y: 315, content: '{{studentId}}', fontSize: 13, color: '#1f2937' },
      { id: 'class-label', type: 'text', x: 450, y: 290, content: 'Class:', fontSize: 13, fontWeight: 'bold', color: '#374151' },
      { id: 'class', type: 'text', x: 510, y: 290, content: '{{class}}', fontSize: 13, color: '#1f2937' },
      { id: 'divider-2', type: 'line', x: 50, y: 350, width: 700, height: 2, backgroundColor: '#d1d5db' },
      { id: 'payment-section-title', type: 'text', x: 50, y: 380, content: 'PAYMENT DETAILS', fontSize: 16, fontWeight: 'bold', color: '#1e40af' },
      { id: 'fee-name-label', type: 'text', x: 50, y: 410, content: 'Fee Description:', fontSize: 13, fontWeight: 'bold', color: '#374151' },
      { id: 'fee-name', type: 'text', x: 180, y: 410, content: '{{feeName}}', fontSize: 13, color: '#1f2937' },
      { id: 'amount-label', type: 'text', x: 50, y: 460, content: 'Amount Paid:', fontSize: 13, fontWeight: 'bold', color: '#374151' },
      { id: 'amount', type: 'text', x: 180, y: 460, content: '{{amount}}', fontSize: 18, fontWeight: 'bold', color: '#059669' },
      { id: 'payment-method-label', type: 'text', x: 450, y: 410, content: 'Payment Method:', fontSize: 13, fontWeight: 'bold', color: '#374151' },
      { id: 'payment-method', type: 'text', x: 580, y: 410, content: '{{paymentMethod}}', fontSize: 13, color: '#1f2937' },
      { id: 'footer-bg', type: 'rectangle', x: 0, y: 900, width: 800, height: 100, backgroundColor: '#f3f4f6' },
      { id: 'issued-by-label', type: 'text', x: 50, y: 920, content: 'Processed by:', fontSize: 11, color: '#6b7280' },
      { id: 'issued-by', type: 'text', x: 145, y: 920, content: '{{issuedBy}}', fontSize: 11, color: '#374151' },
      { id: 'verification-label', type: 'text', x: 50, y: 945, content: 'Verification Code:', fontSize: 11, fontWeight: 'bold', color: '#6b7280' },
      { id: 'verification-code', type: 'text', x: 170, y: 945, content: '{{verificationCode}}', fontSize: 11, fontWeight: 'bold', color: '#dc2626' },
      { id: 'thank-you', type: 'text', x: 280, y: 970, content: 'Thank you for your payment!', fontSize: 12, fontWeight: 'bold', color: '#059669' }
    ]
  },
  {
    name: 'Modern Minimalist Receipt',
    description: 'Clean, contemporary design with emphasis on readability',
    type: 'receipt',
    category: 'receipt',
    visibility: 'visible',
    pageSize: { width: 800, height: 1000 },
    elements: [
      { id: 'school-name', type: 'text', x: 50, y: 40, content: '{{schoolName}}', fontSize: 36, fontWeight: 'bold', fontFamily: 'Helvetica', color: '#111827' },
      { id: 'receipt-subtitle', type: 'text', x: 50, y: 80, content: 'Payment Receipt', fontSize: 16, color: '#6b7280' },
      { id: 'info-bar', type: 'rectangle', x: 50, y: 120, width: 700, height: 60, backgroundColor: '#f9fafb', borderColor: '#e5e7eb', borderWidth: 1 },
      { id: 'receipt-no', type: 'text', x: 70, y: 140, content: '#{{receiptNumber}}', fontSize: 18, fontWeight: 'bold', color: '#1f2937' },
      { id: 'date-time', type: 'text', x: 620, y: 145, content: '{{receiptDate}}', fontSize: 12, color: '#6b7280' },
      { id: 'student-card', type: 'rectangle', x: 50, y: 220, width: 350, height: 150, backgroundColor: '#ffffff', borderColor: '#e5e7eb', borderWidth: 2 },
      { id: 'student-title', type: 'text', x: 70, y: 240, content: 'STUDENT', fontSize: 11, fontWeight: 'bold', color: '#9ca3af' },
      { id: 'student-name-value', type: 'text', x: 70, y: 265, content: '{{studentName}}', fontSize: 18, fontWeight: 'bold', color: '#111827' },
      { id: 'student-details', type: 'text', x: 70, y: 295, content: 'ID: {{studentId}} | Grade {{grade}}', fontSize: 12, color: '#6b7280' },
      { id: 'payment-card', type: 'rectangle', x: 420, y: 220, width: 330, height: 150, backgroundColor: '#ecfdf5', borderColor: '#10b981', borderWidth: 2 },
      { id: 'payment-title', type: 'text', x: 440, y: 240, content: 'PAYMENT', fontSize: 11, fontWeight: 'bold', color: '#065f46' },
      { id: 'amount-paid', type: 'text', x: 440, y: 265, content: '{{amount}}', fontSize: 32, fontWeight: 'bold', color: '#059669' },
      { id: 'fee-info', type: 'text', x: 440, y: 310, content: '{{feeName}}', fontSize: 13, fontWeight: 'bold', color: '#111827' },
      { id: 'footer-line', type: 'line', x: 50, y: 900, width: 700, height: 1, backgroundColor: '#e5e7eb' },
      { id: 'verification', type: 'text', x: 50, y: 920, content: 'Verification: {{verificationCode}}', fontSize: 10, color: '#9ca3af' }
    ]
  },
  {
    name: 'Detailed Itemized Receipt',
    description: 'Comprehensive receipt with detailed breakdown',
    type: 'receipt',
    category: 'receipt',
    visibility: 'visible',
    pageSize: { width: 800, height: 1000 },
    elements: [
      { id: 'header-border', type: 'rectangle', x: 30, y: 30, width: 740, height: 100, backgroundColor: '#ffffff', borderColor: '#3b82f6', borderWidth: 3 },
      { id: 'school-name', type: 'text', x: 50, y: 55, content: '{{schoolName}}', fontSize: 28, fontWeight: 'bold', color: '#1e3a8a' },
      { id: 'receipt-title', type: 'text', x: 550, y: 60, content: 'RECEIPT', fontSize: 24, fontWeight: 'bold', color: '#dc2626' },
      { id: 'receipt-num', type: 'text', x: 550, y: 90, content: '{{receiptNumber}}', fontSize: 14, color: '#4b5563' },
      { id: 'student-box', type: 'rectangle', x: 30, y: 150, width: 600, height: 120, backgroundColor: '#f9fafb', borderColor: '#d1d5db', borderWidth: 1 },
      { id: 'billed-to', type: 'text', x: 50, y: 165, content: 'BILLED TO:', fontSize: 12, fontWeight: 'bold', color: '#374151' },
      { id: 'student-name-full', type: 'text', x: 50, y: 190, content: '{{studentName}}', fontSize: 16, fontWeight: 'bold', color: '#111827' },
      { id: 'student-info-line1', type: 'text', x: 50, y: 215, content: 'Student ID: {{studentId}} | Class: {{class}}', fontSize: 12, color: '#4b5563' },
      { id: 'table-header-bg', type: 'rectangle', x: 30, y: 300, width: 740, height: 35, backgroundColor: '#3b82f6' },
      { id: 'table-header-desc', type: 'text', x: 50, y: 315, content: 'DESCRIPTION', fontSize: 12, fontWeight: 'bold', color: '#ffffff' },
      { id: 'table-header-amount', type: 'text', x: 650, y: 315, content: 'AMOUNT', fontSize: 12, fontWeight: 'bold', color: '#ffffff' },
      { id: 'payment-row-bg', type: 'rectangle', x: 30, y: 335, width: 740, height: 40, backgroundColor: '#ffffff', borderColor: '#e5e7eb', borderWidth: 1 },
      { id: 'fee-name-value', type: 'text', x: 50, y: 350, content: '{{feeName}}', fontSize: 13, color: '#111827' },
      { id: 'amount-value', type: 'text', x: 650, y: 350, content: '{{amount}}', fontSize: 13, fontWeight: 'bold', color: '#111827' },
      { id: 'total-box', type: 'rectangle', x: 500, y: 400, width: 270, height: 60, backgroundColor: '#dcfce7', borderColor: '#10b981', borderWidth: 2 },
      { id: 'total-label', type: 'text', x: 520, y: 420, content: 'TOTAL PAID:', fontSize: 14, fontWeight: 'bold', color: '#065f46' },
      { id: 'total-amount', type: 'text', x: 520, y: 440, content: '{{amount}}', fontSize: 24, fontWeight: 'bold', color: '#059669' },
      { id: 'verification-title', type: 'text', x: 50, y: 870, content: 'VERIFICATION CODE', fontSize: 11, fontWeight: 'bold', color: '#6b7280' },
      { id: 'verification-value', type: 'text', x: 50, y: 890, content: '{{verificationCode}}', fontSize: 16, fontWeight: 'bold', color: '#dc2626' }
    ]
  },
  {
    name: 'Compact Simple Receipt',
    description: 'Space-efficient design perfect for quick printouts',
    type: 'receipt',
    category: 'receipt',
    visibility: 'visible',
    pageSize: { width: 800, height: 1000 },
    elements: [
      { id: 'top-bar', type: 'rectangle', x: 0, y: 0, width: 800, height: 8, backgroundColor: '#10b981' },
      { id: 'school-name-compact', type: 'text', x: 80, y: 50, content: '{{schoolName}}', fontSize: 26, fontWeight: 'bold', color: '#111827' },
      { id: 'receipt-badge', type: 'rectangle', x: 600, y: 40, width: 150, height: 60, backgroundColor: '#fef3c7', borderColor: '#f59e0b', borderWidth: 2 },
      { id: 'receipt-text', type: 'text', x: 640, y: 55, content: 'RECEIPT', fontSize: 14, fontWeight: 'bold', color: '#92400e' },
      { id: 'receipt-num-compact', type: 'text', x: 620, y: 75, content: '{{receiptNumber}}', fontSize: 11, color: '#78350f' },
      { id: 'content-box', type: 'rectangle', x: 80, y: 160, width: 640, height: 320, backgroundColor: '#ffffff', borderColor: '#e5e7eb', borderWidth: 2 },
      { id: 'student-compact-label', type: 'text', x: 100, y: 185, content: 'STUDENT:', fontSize: 10, fontWeight: 'bold', color: '#9ca3af' },
      { id: 'student-name-compact', type: 'text', x: 100, y: 205, content: '{{studentName}} ({{studentId}})', fontSize: 15, fontWeight: 'bold', color: '#111827' },
      { id: 'separator-1', type: 'line', x: 100, y: 260, width: 600, height: 1, backgroundColor: '#d1d5db' },
      { id: 'payment-label-compact', type: 'text', x: 100, y: 280, content: 'PAYMENT:', fontSize: 10, fontWeight: 'bold', color: '#9ca3af' },
      { id: 'fee-desc-compact', type: 'text', x: 100, y: 300, content: '{{feeName}}', fontSize: 14, fontWeight: 'bold', color: '#111827' },
      { id: 'amount-box-compact', type: 'rectangle', x: 500, y: 285, width: 180, height: 60, backgroundColor: '#dcfce7' },
      { id: 'amount-compact', type: 'text', x: 520, y: 310, content: '{{amount}}', fontSize: 24, fontWeight: 'bold', color: '#059669' },
      { id: 'separator-2', type: 'line', x: 100, y: 365, width: 600, height: 1, backgroundColor: '#d1d5db' },
      { id: 'payment-method-compact', type: 'text', x: 100, y: 385, content: 'Paid via: {{paymentMethod}}', fontSize: 12, color: '#4b5563' },
      { id: 'verification-compact', type: 'text', x: 100, y: 540, content: 'Verification: {{verificationCode}}', fontSize: 11, fontWeight: 'bold', color: '#dc2626' },
      { id: 'bottom-bar', type: 'rectangle', x: 0, y: 992, width: 800, height: 8, backgroundColor: '#10b981' }
    ]
  }
];

// ===================================================================
// MAIN SCRIPT
// ===================================================================
async function main() {
  console.log('\n╔════════════════════════════════════════════╗');
  console.log('║  Receipt Templates Auto-Import Script     ║');
  console.log('╚════════════════════════════════════════════╝\n');

  // Validate
  if (SCHOOL_ID === 'YOUR_SCHOOL_ID_HERE' || ADMIN_UID === 'YOUR_ADMIN_UID_HERE') {
    console.error('❌ ERROR: Please edit this file first!\n');
    console.error('Instructions:');
    console.error('1. Log in to your admin account in browser');
    console.error('2. Press F12 to open browser console');
    console.error('3. Type: localStorage.getItem(\'schoolId\')');
    console.error('4. Copy that value and replace SCHOOL_ID above (line 10)');
    console.error('5. Type: localStorage.getItem(\'userId\')');
    console.error('6. Copy that value and replace ADMIN_UID above (line 11)');
    console.error('7. Save this file and run again\n');
    process.exit(1);
  }

  try {
    console.log('📱 Initializing Firebase...');
    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app);
    console.log('✅ Connected to Firebase\n');

    console.log(`🏫 School ID: ${SCHOOL_ID}`);
    console.log(`👤 Admin: ${ADMIN_NAME} (${ADMIN_UID})`);
    console.log(`📦 Templates to add: ${receiptTemplates.length}\n`);

    const templatesRef = collection(db, 'spreadsheetTemplates');
    let success = 0;

    for (const tpl of receiptTemplates) {
      try {
        console.log(`📄 Adding: "${tpl.name}"...`);
        
        const data = {
          schoolId: SCHOOL_ID,
          name: tpl.name,
          description: tpl.description,
          type: tpl.type,
          category: tpl.category,
          visibility: tpl.visibility,
          elements: tpl.elements,
          pageSize: tpl.pageSize,
          createdBy: ADMIN_UID,
          createdByName: ADMIN_NAME,
          createdAt: Timestamp.now(),
          lastModified: Timestamp.now(),
          elementsCount: tpl.elements.length,
          isTemplate: true,
          templateType: 'receipt'
        };

        const docRef = await addDoc(templatesRef, data);
        console.log(`   ✅ Success! ID: ${docRef.id}`);
        console.log(`   Elements: ${tpl.elements.length}\n`);
        success++;
      } catch (e) {
        console.error(`   ❌ Failed: ${e.message}\n`);
      }
    }

    console.log('\n╔════════════════════════════════════════════╗');
    console.log('║           IMPORT COMPLETE!                 ║');
    console.log('╚════════════════════════════════════════════╝');
    console.log(`✅ Successfully added: ${success}/${receiptTemplates.length} templates\n`);
    console.log('🎉 Templates are now visible in:');
    console.log('   Academics → Designer → Template Library\n');
    console.log('Next steps:');
    console.log('1. Refresh your browser');
    console.log('2. Go to Academics → Designer');
    console.log('3. Click "Template Library"');
    console.log('4. You should see 4 receipt templates!\n');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ FATAL ERROR:', error.message);
    console.error('\nTroubleshooting:');
    console.error('- Check your SCHOOL_ID and ADMIN_UID are correct');
    console.error('- Ensure you have internet connection');
    console.error('- Verify Firebase project permissions\n');
    process.exit(1);
  }
}

main();
