import { useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';

export const TestPayments = () => {
  useEffect(() => {
    const testPayments = async () => {
      try {
        console.log('🔍 Testing payment access...');
        
        const studentId = 'BdixpOke0Cgw1zBqI3a2cpEy8wu2';
        const schoolId = 'u6YqWsGCL9FVYPNFiXQX';
        
        // Test 1: Query all payments in school
        const paymentsRef = collection(db, 'payments');
        const q = query(paymentsRef, where('schoolId', '==', schoolId));
        
        const snapshot = await getDocs(q);
        console.log(`✅ Successfully queried payments: ${snapshot.size} records found`);
        
        // Filter by student ID
        const studentPayments = snapshot.docs.filter(
          doc => doc.data().studentId === studentId
        );
        
        console.log(`📊 Payments for current student: ${studentPayments.length}`);
        
        if (studentPayments.length > 0) {
          console.log('📝 Student payment details:');
          studentPayments.forEach(doc => {
            const data = doc.data();
            console.log(`  • ${data.type}: $${data.amount} - ${data.status}`);
          });
        } else {
          console.log('⚠️ No payment records found for this student');
          console.log('ℹ️ You can create payment records from the admin panel');
        }
      } catch (error: any) {
        console.error('❌ Error testing payments:', error.message);
      }
    };
    
    testPayments();
  }, []);
  
  return null;
};
