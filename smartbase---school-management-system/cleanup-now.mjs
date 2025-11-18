/**
 * Simple Firebase Cleanup Script
 * Uses existing Firebase client configuration
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, deleteDoc, doc } from 'firebase/firestore';

// Your Firebase configuration (from src/config/firebase.ts)
const firebaseConfig = {
  apiKey: "AIzaSyDdQ3JYvl6E0-6bLNf8XYqpxaYAGNEXOPA",
  authDomain: "smartbase-68d40.firebaseapp.com",
  projectId: "smartbase-68d40",
  storageBucket: "smartbase-68d40.firebasestorage.app",
  messagingSenderId: "244617536977",
  appId: "1:244617536977:web:f0e8d3d95c827e8374ce8c"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function cleanup() {
  console.log('\n🧹 Firebase Template Cleanup\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  let totalDeleted = 0;
  let totalKept = 0;

  try {
    // Clean masterGradeSheetTemplates
    console.log('📂 Cleaning masterGradeSheetTemplates...\n');
    const masterRef = collection(db, 'masterGradeSheetTemplates');
    const masterSnap = await getDocs(masterRef);
    
    console.log(`Found ${masterSnap.size} documents`);
    
    for (const document of masterSnap.docs) {
      const data = document.data();
      const shouldDelete = 
        !data.assignedTeacherId || 
        !data.elements || 
        (Array.isArray(data.elements) && data.elements.length === 0);

      if (shouldDelete) {
        await deleteDoc(doc(db, 'masterGradeSheetTemplates', document.id));
        const reason = !data.assignedTeacherId ? 'No teacher' : 
                      !data.elements ? 'No elements' : 'Empty elements';
        console.log(`  ❌ Deleted: ${document.id.substring(0, 10)}... (${reason})`);
        totalDeleted++;
      } else {
        console.log(`  ✅ Kept: ${document.id.substring(0, 10)}... (${data.elements.length} elements)`);
        totalKept++;
      }
    }

    // Clean spreadsheetTemplates
    console.log('\n📂 Cleaning spreadsheetTemplates...\n');
    const spreadsheetRef = collection(db, 'spreadsheetTemplates');
    const spreadsheetSnap = await getDocs(spreadsheetRef);
    
    console.log(`Found ${spreadsheetSnap.size} documents`);
    
    for (const document of spreadsheetSnap.docs) {
      const data = document.data();
      const shouldDelete = 
        !data.elements || 
        (Array.isArray(data.elements) && data.elements.length === 0);

      if (shouldDelete) {
        await deleteDoc(doc(db, 'spreadsheetTemplates', document.id));
        const reason = !data.elements ? 'No elements' : 'Empty elements';
        console.log(`  ❌ Deleted: ${data.name || document.id.substring(0, 10) + '...'} (${reason})`);
        totalDeleted++;
      } else {
        console.log(`  ✅ Kept: ${data.name || document.id.substring(0, 10) + '...'} (${data.elements.length} elements)`);
        totalKept++;
      }
    }

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('✨ Cleanup Complete!\n');
    console.log(`📊 Deleted: ${totalDeleted}`);
    console.log(`📊 Kept: ${totalKept}\n`);
    
    if (totalDeleted === 0) {
      console.log('✅ No incomplete templates found!');
    } else {
      console.log('✅ Database cleaned successfully!');
      console.log('📝 Ready to create new templates.\n');
    }

  } catch (error) {
    console.error('\n❌ Error:', error.message);
  }
  
  process.exit(0);
}

cleanup();
