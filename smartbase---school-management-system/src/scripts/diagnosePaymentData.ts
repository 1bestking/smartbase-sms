/**
 * Payment Data Diagnostic Script
 * 
 * This script checks your Firestore database for any data integrity issues
 * that might prevent old payments and receipts from displaying.
 * 
 * Run this in your browser console while logged in as admin:
 * 1. Open Developer Tools (F12)
 * 2. Go to Console tab
 * 3. Copy and paste this entire script
 * 4. Press Enter
 */

import { collection, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';

export const diagnosePaymentData = async (schoolId: string) => {
  console.log('\n' + '='.repeat(70));
  console.log('🔍 PAYMENT DATA DIAGNOSTIC REPORT');
  console.log('School ID:', schoolId);
  console.log('Timestamp:', new Date().toISOString());
  console.log('='.repeat(70) + '\n');

  try {
    // Check Payments Collection
    console.log('📊 ANALYZING PAYMENTS COLLECTION...\n');
    const paymentsRef = collection(db, 'payments');
    const paymentsSnapshot = await getDocs(paymentsRef);
    
    console.log(`Total payments in database: ${paymentsSnapshot.size}`);
    
    let paymentsWithSchoolId = 0;
    let paymentsForThisSchool = 0;
    let paymentsWithoutStudentId = 0;
    let paymentsWithoutStatus = 0;
    let paymentsWithoutAmount = 0;
    let paymentsWithoutFeeName = 0;
    let paymentsWithoutCreatedAt = 0;
    let paymentsCompleted = 0;
    let paymentsPending = 0;
    const studentIds = new Set<string>();
    const paymentsByDate: { [key: string]: number } = {};

    paymentsSnapshot.forEach((doc) => {
      const data = doc.data();
      
      // Check for schoolId
      if (data.schoolId) {
        paymentsWithSchoolId++;
        if (data.schoolId === schoolId) {
          paymentsForThisSchool++;
        }
      }
      
      // Check for required fields
      if (!data.studentId) paymentsWithoutStudentId++;
      if (!data.status) paymentsWithoutStatus++;
      if (data.amount === undefined || data.amount === null) paymentsWithoutAmount++;
      if (!data.feeName) paymentsWithoutFeeName++;
      if (!data.createdAt) paymentsWithoutCreatedAt++;
      
      // Track statuses
      if (data.status === 'completed') paymentsCompleted++;
      if (data.status === 'pending') paymentsPending++;
      
      // Track unique students
      if (data.studentId) studentIds.add(data.studentId);
      
      // Track payments by date
      if (data.createdAt) {
        const date = data.createdAt.toDate?.()?.toISOString().split('T')[0] || 'unknown';
        paymentsByDate[date] = (paymentsByDate[date] || 0) + 1;
      }
    });

    console.log('\n📈 PAYMENT STATISTICS:');
    console.log(`✓ Payments with schoolId: ${paymentsWithSchoolId} / ${paymentsSnapshot.size}`);
    console.log(`✓ Payments for YOUR school: ${paymentsForThisSchool}`);
    console.log(`✓ Unique students with payments: ${studentIds.size}`);
    console.log(`✓ Completed payments: ${paymentsCompleted}`);
    console.log(`✓ Pending payments: ${paymentsPending}`);

    console.log('\n⚠️ POTENTIAL ISSUES:');
    if (paymentsWithoutStudentId > 0) {
      console.log(`❌ ${paymentsWithoutStudentId} payments missing studentId`);
    }
    if (paymentsWithoutStatus > 0) {
      console.log(`❌ ${paymentsWithoutStatus} payments missing status`);
    }
    if (paymentsWithoutAmount > 0) {
      console.log(`❌ ${paymentsWithoutAmount} payments missing amount`);
    }
    if (paymentsWithoutFeeName > 0) {
      console.log(`⚠️  ${paymentsWithoutFeeName} payments missing feeName (will show as "Payment")`);
    }
    if (paymentsWithoutCreatedAt > 0) {
      console.log(`❌ ${paymentsWithoutCreatedAt} payments missing createdAt timestamp`);
    }
    if (paymentsSnapshot.size - paymentsWithSchoolId > 0) {
      console.log(`❌ ${paymentsSnapshot.size - paymentsWithSchoolId} payments missing schoolId (CRITICAL!)`);
    }

    console.log('\n📅 PAYMENTS BY DATE:');
    Object.entries(paymentsByDate)
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, 10)
      .forEach(([date, count]) => {
        console.log(`  ${date}: ${count} payment${count !== 1 ? 's' : ''}`);
      });

    // Check Receipts Collection
    console.log('\n\n📊 ANALYZING RECEIPTS COLLECTION...\n');
    const receiptsRef = collection(db, 'officialReceipts');
    const receiptsSnapshot = await getDocs(receiptsRef);
    
    console.log(`Total receipts in database: ${receiptsSnapshot.size}`);
    
    let receiptsWithSchoolId = 0;
    let receiptsForThisSchool = 0;
    let receiptsWithoutStudentId = 0;
    let receiptsWithoutReceiptNumber = 0;
    let receiptsWithoutAmount = 0;
    let receiptsValid = 0;
    let receiptsVoided = 0;
    const receiptsByDate: { [key: string]: number } = {};

    receiptsSnapshot.forEach((doc) => {
      const data = doc.data();
      
      // Check for schoolId
      if (data.schoolId) {
        receiptsWithSchoolId++;
        if (data.schoolId === schoolId) {
          receiptsForThisSchool++;
        }
      }
      
      // Check for required fields
      if (!data.studentId) receiptsWithoutStudentId++;
      if (!data.receiptNumber) receiptsWithoutReceiptNumber++;
      if (data.amount === undefined || data.amount === null) receiptsWithoutAmount++;
      
      // Track statuses
      if (data.status === 'valid') receiptsValid++;
      if (data.status === 'voided') receiptsVoided++;
      
      // Track receipts by date
      if (data.createdAt) {
        const date = data.createdAt.toDate?.()?.toISOString().split('T')[0] || 'unknown';
        receiptsByDate[date] = (receiptsByDate[date] || 0) + 1;
      }
    });

    console.log('\n📈 RECEIPT STATISTICS:');
    console.log(`✓ Receipts with schoolId: ${receiptsWithSchoolId} / ${receiptsSnapshot.size}`);
    console.log(`✓ Receipts for YOUR school: ${receiptsForThisSchool}`);
    console.log(`✓ Valid receipts: ${receiptsValid}`);
    console.log(`✓ Voided receipts: ${receiptsVoided}`);

    console.log('\n⚠️ POTENTIAL ISSUES:');
    if (receiptsWithoutStudentId > 0) {
      console.log(`❌ ${receiptsWithoutStudentId} receipts missing studentId`);
    }
    if (receiptsWithoutReceiptNumber > 0) {
      console.log(`❌ ${receiptsWithoutReceiptNumber} receipts missing receiptNumber`);
    }
    if (receiptsWithoutAmount > 0) {
      console.log(`❌ ${receiptsWithoutAmount} receipts missing amount`);
    }
    if (receiptsSnapshot.size - receiptsWithSchoolId > 0) {
      console.log(`❌ ${receiptsSnapshot.size - receiptsWithSchoolId} receipts missing schoolId (CRITICAL!)`);
    }

    console.log('\n📅 RECEIPTS BY DATE:');
    Object.entries(receiptsByDate)
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, 10)
      .forEach(([date, count]) => {
        console.log(`  ${date}: ${count} receipt${count !== 1 ? 's' : ''}`);
      });

    // Final Summary
    console.log('\n\n' + '='.repeat(70));
    console.log('📋 DIAGNOSTIC SUMMARY');
    console.log('='.repeat(70));
    
    console.log('\n✅ WHAT SHOULD DISPLAY IN YOUR DASHBOARDS:');
    console.log(`  - Admin Financial: ${paymentsForThisSchool} payments`);
    console.log(`  - Admin Receipts: ${receiptsForThisSchool} receipts`);
    console.log(`  - Student Payments: ${studentIds.size} students with payment history`);

    if (paymentsForThisSchool === 0) {
      console.log('\n❌ CRITICAL ISSUE FOUND:');
      console.log('   No payments found for your school!');
      console.log('   This means either:');
      console.log('   1. No payments have been recorded yet');
      console.log('   2. Old payments are missing the "schoolId" field');
      console.log('   3. The schoolId in your user account is incorrect');
      console.log('\n   👉 Run the migration script to fix old payments');
    }

    if (receiptsForThisSchool === 0) {
      console.log('\n⚠️  WARNING:');
      console.log('   No receipts found for your school!');
      console.log('   This could mean:');
      console.log('   1. No receipts have been generated yet');
      console.log('   2. Receipt auto-generation is disabled');
      console.log('   3. Old receipts are missing the "schoolId" field');
      console.log('\n   👉 Check receipt settings or run migration script');
    }

    console.log('\n' + '='.repeat(70));
    console.log('✅ DIAGNOSTIC COMPLETE');
    console.log('='.repeat(70) + '\n');

    return {
      payments: {
        total: paymentsSnapshot.size,
        forThisSchool: paymentsForThisSchool,
        withoutSchoolId: paymentsSnapshot.size - paymentsWithSchoolId,
        issues: {
          missingStudentId: paymentsWithoutStudentId,
          missingStatus: paymentsWithoutStatus,
          missingAmount: paymentsWithoutAmount,
          missingFeeName: paymentsWithoutFeeName,
          missingCreatedAt: paymentsWithoutCreatedAt,
        }
      },
      receipts: {
        total: receiptsSnapshot.size,
        forThisSchool: receiptsForThisSchool,
        withoutSchoolId: receiptsSnapshot.size - receiptsWithSchoolId,
        issues: {
          missingStudentId: receiptsWithoutStudentId,
          missingReceiptNumber: receiptsWithoutReceiptNumber,
          missingAmount: receiptsWithoutAmount,
        }
      }
    };

  } catch (error) {
    console.error('❌ ERROR RUNNING DIAGNOSTIC:', error);
    throw error;
  }
};

// Auto-run if schoolId is available
if (typeof window !== 'undefined') {
  console.log('💡 To run the diagnostic, call: diagnosePaymentData("YOUR_SCHOOL_ID")');
  console.log('💡 Or get it automatically from your user account with:');
  console.log('   diagnosePaymentData(user.schoolId)');
}
