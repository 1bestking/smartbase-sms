// Script to delete all receipt templates from Firestore
// Run with: node scripts/deleteAllReceipts.js

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, query, where, getDocs, deleteDoc } from 'firebase/firestore';

// Firebase config from your project
const firebaseConfig = {
  apiKey: "AIzaSyBaVLdZaIl3yKmLv8bILvZLXSA7m4fR_Ak",
  authDomain: "school-management-syste-32227.firebaseapp.com",
  projectId: "school-management-syste-32227",
  storageBucket: "school-management-syste-32227.firebasestorage.app",
  messagingSenderId: "615581268102",
  appId: "1:615581268102:web:b9ec0c5b79a09e2c3965b2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function deleteAllReceiptTemplates() {
  try {
    console.log('🔍 Searching for receipt templates...');
    
    const templatesRef = collection(db, 'spreadsheetTemplates');
    const receiptQuery = query(
      templatesRef,
      where('type', '==', 'receipt')
    );
    
    const snapshot = await getDocs(receiptQuery);
    
    if (snapshot.empty) {
      console.log('✅ No receipt templates found. Nothing to delete.');
      return;
    }
    
    console.log(`🗑️  Found ${snapshot.size} receipt template(s). Deleting...`);
    
    let deleted = 0;
    const deletePromises = snapshot.docs.map(async (doc) => {
      try {
        await deleteDoc(doc.ref);
        deleted++;
        console.log(`  ✓ Deleted: ${doc.data().name} (ID: ${doc.id})`);
      } catch (error) {
        console.error(`  ✗ Failed to delete ${doc.id}:`, error.message);
      }
    });
    
    await Promise.all(deletePromises);
    
    console.log(`\n🎉 Successfully deleted ${deleted}/${snapshot.size} receipt templates!`);
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

// Run the script
deleteAllReceiptTemplates();
