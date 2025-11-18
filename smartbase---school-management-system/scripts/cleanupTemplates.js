/**
 * Firebase Template Cleanup Script
 * 
 * This script removes incomplete or incorrectly saved templates from Firebase.
 * Run this before testing the fixed template system.
 * 
 * Usage:
 * node scripts/cleanupTemplates.js
 */

const admin = require('firebase-admin');
const serviceAccount = require('../path/to/serviceAccountKey.json'); // Update this path

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function cleanupTemplates() {
  console.log('🧹 Starting template cleanup...\n');

  try {
    // 1. Clean up masterGradeSheetTemplates collection
    console.log('📂 Checking masterGradeSheetTemplates collection...');
    const masterTemplatesRef = db.collection('masterGradeSheetTemplates');
    const masterTemplatesSnapshot = await masterTemplatesRef.get();
    
    let deletedMaster = 0;
    let keptMaster = 0;

    for (const doc of masterTemplatesSnapshot.docs) {
      const data = doc.data();
      
      // Delete if:
      // 1. No assignedTeacherId (not a real assignment)
      // 2. Empty elements array
      // 3. No elements field at all
      const shouldDelete = 
        !data.assignedTeacherId || 
        !data.elements || 
        (Array.isArray(data.elements) && data.elements.length === 0);

      if (shouldDelete) {
        console.log(`  ❌ Deleting: ${doc.id} - Reason: ${
          !data.assignedTeacherId ? 'No teacher assignment' :
          !data.elements ? 'No elements field' :
          'Empty elements array'
        }`);
        await doc.ref.delete();
        deletedMaster++;
      } else {
        console.log(`  ✅ Keeping: ${doc.id} - Valid assignment with ${data.elements.length} elements`);
        keptMaster++;
      }
    }

    console.log(`\n📊 masterGradeSheetTemplates: Deleted ${deletedMaster}, Kept ${keptMaster}\n`);

    // 2. Clean up spreadsheetTemplates collection
    console.log('📂 Checking spreadsheetTemplates collection...');
    const spreadsheetTemplatesRef = db.collection('spreadsheetTemplates');
    const spreadsheetTemplatesSnapshot = await spreadsheetTemplatesRef.get();
    
    let deletedSpreadsheet = 0;
    let keptSpreadsheet = 0;

    for (const doc of spreadsheetTemplatesSnapshot.docs) {
      const data = doc.data();
      
      // Delete if:
      // 1. Empty elements array
      // 2. No elements field at all
      const shouldDelete = 
        !data.elements || 
        (Array.isArray(data.elements) && data.elements.length === 0);

      if (shouldDelete) {
        console.log(`  ❌ Deleting: ${doc.id} (${data.name || 'Unnamed'}) - Reason: ${
          !data.elements ? 'No elements field' : 'Empty elements array'
        }`);
        await doc.ref.delete();
        deletedSpreadsheet++;
      } else {
        console.log(`  ✅ Keeping: ${doc.id} (${data.name || 'Unnamed'}) - ${data.elements.length} elements`);
        keptSpreadsheet++;
      }
    }

    console.log(`\n📊 spreadsheetTemplates: Deleted ${deletedSpreadsheet}, Kept ${keptSpreadsheet}\n`);

    // Summary
    console.log('✨ Cleanup complete!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Total deleted: ${deletedMaster + deletedSpreadsheet}`);
    console.log(`Total kept: ${keptMaster + keptSpreadsheet}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    if (deletedMaster + deletedSpreadsheet === 0) {
      console.log('✅ No incomplete templates found. Database is clean!');
    } else {
      console.log('✅ Old test data has been cleaned up.');
      console.log('📝 You can now create new templates with the fixed code.');
    }

  } catch (error) {
    console.error('❌ Error during cleanup:', error);
    process.exit(1);
  }

  process.exit(0);
}

// Run the cleanup
cleanupTemplates();
