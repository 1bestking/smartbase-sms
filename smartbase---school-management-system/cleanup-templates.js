#!/usr/bin/env node

/**
 * Firebase Template Cleanup Script
 * Cleans up incomplete templates from Firestore
 * 
 * This script will:
 * 1. Connect to your Firebase project (smartbase-68d40)
 * 2. Find incomplete templates
 * 3. Ask for confirmation before deleting
 * 4. Delete only incomplete templates
 */

import admin from 'firebase-admin';
import readline from 'readline';

// Initialize Firebase Admin with Application Default Credentials
// This uses your Firebase CLI login automatically
admin.initializeApp({
  projectId: 'smartbase-68d40'
});

const db = admin.firestore();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function ask(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

async function cleanupTemplates() {
  console.log('\n🧹 Firebase Template Cleanup Tool\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  console.log('Project: smartbase-68d40');
  console.log('This will clean up incomplete templates\n');

  try {
    let toDeleteMaster = [];
    let toKeepMaster = [];
    let toDeleteSpreadsheet = [];
    let toKeepSpreadsheet = [];

    // ========================================
    // SCAN masterGradeSheetTemplates
    // ========================================
    console.log('📂 Scanning masterGradeSheetTemplates...\n');

    const masterSnapshot = await db.collection('masterGradeSheetTemplates').get();
    console.log(`Found ${masterSnapshot.size} documents\n`);

    masterSnapshot.forEach(doc => {
      const data = doc.data();
      const noTeacher = !data.assignedTeacherId;
      const noElements = !data.elements;
      const emptyElements = Array.isArray(data.elements) && data.elements.length === 0;
      
      if (noTeacher || noElements || emptyElements) {
        const reason = noTeacher ? 'No teacher' : noElements ? 'No elements' : 'Empty elements';
        toDeleteMaster.push({ id: doc.id, reason, data });
        console.log(`  ❌ ${doc.id.substring(0, 12)}... - ${reason}`);
      } else {
        toKeepMaster.push(doc.id);
        console.log(`  ✅ ${doc.id.substring(0, 12)}... - Valid (${data.elements.length} elements)`);
      }
    });

    // ========================================
    // SCAN spreadsheetTemplates
    // ========================================
    console.log('\n📂 Scanning spreadsheetTemplates...\n');

    const spreadsheetSnapshot = await db.collection('spreadsheetTemplates').get();
    console.log(`Found ${spreadsheetSnapshot.size} documents\n`);

    spreadsheetSnapshot.forEach(doc => {
      const data = doc.data();
      const noElements = !data.elements;
      const emptyElements = Array.isArray(data.elements) && data.elements.length === 0;
      
      if (noElements || emptyElements) {
        const reason = noElements ? 'No elements' : 'Empty elements';
        toDeleteSpreadsheet.push({ id: doc.id, reason, data });
        console.log(`  ❌ ${data.name || doc.id.substring(0, 12) + '...'} - ${reason}`);
      } else {
        toKeepSpreadsheet.push(doc.id);
        console.log(`  ✅ ${data.name || doc.id.substring(0, 12) + '...'} - Valid (${data.elements.length} elements)`);
      }
    });

    // ========================================
    // SUMMARY & CONFIRMATION
    // ========================================
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('📊 SUMMARY:\n');
    console.log(`masterGradeSheetTemplates:`);
    console.log(`  - To delete: ${toDeleteMaster.length}`);
    console.log(`  - To keep: ${toKeepMaster.length}`);
    console.log(`\nspreadsheetTemplates:`);
    console.log(`  - To delete: ${toDeleteSpreadsheet.length}`);
    console.log(`  - To keep: ${toKeepSpreadsheet.length}`);
    console.log(`\nTotal to delete: ${toDeleteMaster.length + toDeleteSpreadsheet.length}`);
    console.log(`Total to keep: ${toKeepMaster.length + toKeepSpreadsheet.length}`);
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    if (toDeleteMaster.length === 0 && toDeleteSpreadsheet.length === 0) {
      console.log('✅ No incomplete templates found!');
      console.log('Your database is already clean.\n');
      rl.close();
      process.exit(0);
    }

    // Ask for confirmation
    const answer = await ask('⚠️  Delete these incomplete templates? (yes/no): ');
    
    if (answer.toLowerCase() !== 'yes') {
      console.log('\n❌ Cleanup cancelled. No changes made.\n');
      rl.close();
      process.exit(0);
    }

    // ========================================
    // DELETE
    // ========================================
    console.log('\n🗑️  Deleting incomplete templates...\n');

    let deleted = 0;

    // Delete from masterGradeSheetTemplates
    for (const item of toDeleteMaster) {
      await db.collection('masterGradeSheetTemplates').doc(item.id).delete();
      console.log(`  ✓ Deleted: ${item.id.substring(0, 12)}...`);
      deleted++;
    }

    // Delete from spreadsheetTemplates
    for (const item of toDeleteSpreadsheet) {
      await db.collection('spreadsheetTemplates').doc(item.id).delete();
      console.log(`  ✓ Deleted: ${item.data.name || item.id.substring(0, 12) + '...'}`);
      deleted++;
    }

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log(`✨ Cleanup complete!`);
    console.log(`\n📊 Deleted ${deleted} incomplete templates`);
    console.log(`📊 Kept ${toKeepMaster.length + toKeepSpreadsheet.length} valid templates\n`);
    console.log('✅ Your database is now clean!');
    console.log('📝 You can now create new templates with the fixed code.\n');
    console.log('📖 Next: See FIX_INSTRUCTIONS.md for testing steps\n');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error('\nMake sure:');
    console.error('1. You are logged in: firebase login');
    console.error('2. You have Firestore access');
    console.error('3. You have admin permissions\n');
  } finally {
    rl.close();
    process.exit(0);
  }
}

// Run cleanup
cleanupTemplates();
