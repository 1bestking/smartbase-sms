/**
 * Diagnostic Script: Check Student Report Card Data
 * 
 * This script will:
 * 1. Connect to Firestore
 * 2. Read a sample student report card
 * 3. Show the grades object structure
 * 4. Show the templateElements table data
 * 5. Identify if there are static values that need updating
 */

import admin from 'firebase-admin';
import { readFileSync } from 'fs';

const serviceAccount = JSON.parse(
  readFileSync('./serviceAccountKey.json', 'utf8')
);

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: 'smartbase-68d40'
});

const db = admin.firestore();

async function diagnoseReportCard() {
  console.log('\n' + '='.repeat(80));
  console.log('🔍 STUDENT REPORT CARD DIAGNOSTIC');
  console.log('='.repeat(80));

  try {
    // Get all student report cards
    const reportCardsSnapshot = await db.collection('studentReportCards').limit(5).get();
    
    if (reportCardsSnapshot.empty) {
      console.log('❌ No student report cards found!');
      return;
    }

    console.log(`\n📊 Found ${reportCardsSnapshot.size} student report card(s)`);
    console.log('='.repeat(80));

    for (const doc of reportCardsSnapshot.docs) {
      const data = doc.data();
      
      console.log(`\n📋 Student: ${data.studentName || 'Unknown'}`);
      console.log(`   Document ID: ${doc.id}`);
      console.log(`   Student ID: ${data.studentIdNumber || data.publicId || 'N/A'}`);
      console.log(`   Class: ${data.className || data.classId || 'N/A'}`);
      console.log(`   Template: ${data.templateName || 'N/A'}`);
      console.log(`   Last Updated: ${data.updatedAt || 'N/A'}`);
      console.log(`   Last Published: ${data.lastPublishedAt || 'Never'}`);
      
      // Check grades object
      console.log('\n   📚 GRADES OBJECT:');
      if (data.grades && Object.keys(data.grades).length > 0) {
        console.log(JSON.stringify(data.grades, null, 6));
      } else {
        console.log('      ⚠️ No grades object found or empty');
      }
      
      // Check templateElements
      console.log('\n   📄 TEMPLATE ELEMENTS:');
      if (data.templateElements && data.templateElements.length > 0) {
        console.log(`      Total elements: ${data.templateElements.length}`);
        
        // Find table elements
        const tables = data.templateElements.filter(el => el.type === 'table');
        console.log(`      Table elements: ${tables.length}`);
        
        tables.forEach((table, idx) => {
          console.log(`\n      📊 Table ${idx + 1}:`);
          console.log(`         - Has _rowCount: ${!!table._rowCount}`);
          console.log(`         - Has _colCount: ${!!table._colCount}`);
          console.log(`         - Row Count: ${table._rowCount || 'N/A'}`);
          console.log(`         - Col Count: ${table._colCount || 'N/A'}`);
          console.log(`         - Data type: ${typeof table.data}`);
          console.log(`         - Data is array: ${Array.isArray(table.data)}`);
          console.log(`         - Data length: ${table.data?.length || 0}`);
          
          // Sample first few cells to check for static values
          if (Array.isArray(table.data) && table.data.length > 0) {
            console.log(`\n         📋 First 10 cells (checking for static values):`);
            table.data.slice(0, 10).forEach((cell, cellIdx) => {
              const content = cell.content || '';
              const isNumeric = !isNaN(Number(content)) && content.trim() !== '';
              const flag = content === '40' ? '⚠️ STATIC VALUE?' : (isNumeric ? '📊' : '📝');
              console.log(`            ${flag} Cell ${cellIdx}: Row ${cell._row}, Col ${cell._col}, Content: "${content}"`);
            });
          }
        });
      } else {
        console.log('      ⚠️ No template elements found');
      }
      
      console.log('\n' + '-'.repeat(80));
    }

    // Summary
    console.log('\n' + '='.repeat(80));
    console.log('📊 DIAGNOSIS SUMMARY');
    console.log('='.repeat(80));
    console.log('\n✅ Things to check:');
    console.log('   1. Does the "grades" object contain the expected keyword grades?');
    console.log('   2. Do template elements contain old static values (like 40)?');
    console.log('   3. Are the _rowCount and _colCount present in table elements?');
    console.log('   4. Is lastPublishedAt recent (indicating grades were published)?');
    console.log('\n' + '='.repeat(80));

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error(error);
  } finally {
    process.exit(0);
  }
}

// Run diagnostic
diagnoseReportCard();
