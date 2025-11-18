// Quick script to check if payment records exist for the student
// Run with: node check-payments.js

const admin = require('firebase-admin');

// Initialize Firebase Admin
const serviceAccount = require('./serviceAccountKey.json'); // You'll need to download this from Firebase Console

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function checkPayments() {
  try {
    console.log('Checking payments for student...');
    
    const studentId = 'BdixpOke0Cgw1zBqI3a2cpEy8wu2';
    const schoolId = 'u6YqWsGCL9FVYPNFiXQX';
    
    // Check all payments in the school
    const paymentsSnapshot = await db.collection('payments')
      .where('schoolId', '==', schoolId)
      .get();
    
    console.log(`\nTotal payments in school: ${paymentsSnapshot.size}`);
    
    // Check payments for this specific student
    const studentPayments = paymentsSnapshot.docs.filter(
      doc => doc.data().studentId === studentId
    );
    
    console.log(`\nPayments for student ${studentId}: ${studentPayments.length}`);
    
    if (studentPayments.length > 0) {
      console.log('\nStudent payment records:');
      studentPayments.forEach(doc => {
        const data = doc.data();
        console.log(`  - ${doc.id}: ${data.type} - $${data.amount} - ${data.status}`);
      });
    } else {
      console.log('\n⚠️ No payment records found for this student!');
      console.log('\nCreating a sample payment record...');
      
      // Create a sample payment
      const newPayment = {
        studentId: studentId,
        studentName: 'see me',
        schoolId: schoolId,
        grade: 12,
        className: 'Grade 12',
        amount: 500,
        currency: 'USD',
        paidAmount: 200,
        remainingAmount: 300,
        type: 'tuition',
        status: 'partial',
        method: 'bank_transfer',
        description: 'Semester 1 Tuition Fee',
        dueDate: '2025-12-31',
        createdAt: admin.firestore.Timestamp.now(),
        updatedAt: admin.firestore.Timestamp.now()
      };
      
      const docRef = await db.collection('payments').add(newPayment);
      console.log(`✅ Created sample payment: ${docRef.id}`);
    }
    
    console.log('\n✅ Done!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

checkPayments();
