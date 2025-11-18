/**
 * ONE-CLICK FIREBASE CLEANUP SCRIPT
 * 
 * HOW TO USE:
 * 1. Open your app in the browser (while logged in as admin)
 * 2. Open DevTools (F12)
 * 3. Go to Console tab
 * 4. Copy and paste this entire script
 * 5. Press Enter
 * 
 * This will clean up all incomplete templates automatically.
 */

(async function cleanupFirebaseTemplates() {
  console.log('🧹 Starting Firebase Cleanup...\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  try {
    // Import Firebase functions from your app
    const { collection, getDocs, query, deleteDoc, doc } = await import('firebase/firestore');
    const { db } = await import('./src/config/firebase.js');

    let totalDeleted = 0;
    let totalKept = 0;

    // ========================================
    // CLEAN masterGradeSheetTemplates
    // ========================================
    console.log('📂 Checking masterGradeSheetTemplates collection...\n');

    const masterTemplatesRef = collection(db, 'masterGradeSheetTemplates');
    const masterSnapshot = await getDocs(masterTemplatesRef);

    console.log(`Found ${masterSnapshot.size} documents`);

    for (const document of masterSnapshot.docs) {
      const data = document.data();
      const docId = document.id;
      
      // Check if should delete
      const noTeacher = !data.assignedTeacherId;
      const noElements = !data.elements;
      const emptyElements = Array.isArray(data.elements) && data.elements.length === 0;
      
      const shouldDelete = noTeacher || noElements || emptyElements;

      if (shouldDelete) {
        const reason = noTeacher ? 'No teacher assignment' :
                      noElements ? 'No elements field' :
                      'Empty elements array';
        
        console.log(`  ❌ Deleting: ${docId.substring(0, 8)}... - ${reason}`);
        await deleteDoc(doc(db, 'masterGradeSheetTemplates', docId));
        totalDeleted++;
      } else {
        console.log(`  ✅ Keeping: ${docId.substring(0, 8)}... - Valid (${data.elements.length} elements)`);
        totalKept++;
      }
    }

    console.log(`\n📊 masterGradeSheetTemplates: Deleted ${totalDeleted - totalKept}, Kept ${totalKept}\n`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // ========================================
    // CLEAN spreadsheetTemplates
    // ========================================
    console.log('📂 Checking spreadsheetTemplates collection...\n');

    const spreadsheetTemplatesRef = collection(db, 'spreadsheetTemplates');
    const spreadsheetSnapshot = await getDocs(spreadsheetTemplatesRef);

    console.log(`Found ${spreadsheetSnapshot.size} documents`);

    let deletedSpreadsheet = 0;
    let keptSpreadsheet = 0;

    for (const document of spreadsheetSnapshot.docs) {
      const data = document.data();
      const docId = document.id;
      
      // Check if should delete
      const noElements = !data.elements;
      const emptyElements = Array.isArray(data.elements) && data.elements.length === 0;
      
      const shouldDelete = noElements || emptyElements;

      if (shouldDelete) {
        const reason = noElements ? 'No elements field' : 'Empty elements array';
        console.log(`  ❌ Deleting: ${data.name || docId.substring(0, 8) + '...'} - ${reason}`);
        await deleteDoc(doc(db, 'spreadsheetTemplates', docId));
        deletedSpreadsheet++;
        totalDeleted++;
      } else {
        console.log(`  ✅ Keeping: ${data.name || docId.substring(0, 8) + '...'} - Valid (${data.elements.length} elements)`);
        keptSpreadsheet++;
        totalKept++;
      }
    }

    console.log(`\n📊 spreadsheetTemplates: Deleted ${deletedSpreadsheet}, Kept ${keptSpreadsheet}\n`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // ========================================
    // SUMMARY
    // ========================================
    console.log('✨ CLEANUP COMPLETE!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`📊 Total deleted: ${totalDeleted}`);
    console.log(`📊 Total kept: ${totalKept}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    if (totalDeleted === 0) {
      console.log('✅ No incomplete templates found. Database is already clean!');
    } else {
      console.log('✅ Old test data has been cleaned up.');
      console.log('📝 You can now create new templates with the fixed code.');
      console.log('📖 See FIX_INSTRUCTIONS.md for testing steps.');
    }

  } catch (error) {
    console.error('❌ Error during cleanup:', error);
    console.error('\nTroubleshooting:');
    console.error('1. Make sure you\'re logged in to your app');
    console.error('2. Make sure Firebase is initialized');
    console.error('3. Make sure you have admin permissions');
    console.error('4. Try refreshing the page and running the script again');
  }
})();
