/**
 * DELETE OLD RECEIPT TEMPLATES SCRIPT
 * This script removes old receipt templates from Firestore so they can be recreated with new designs
 */

const admin = require('firebase-admin');

// Initialize Firebase Admin
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function deleteOldReceiptTemplates() {
  try {
    console.log('🔍 Searching for receipt templates to delete...');
    
    // Query all receipt templates
    const templatesRef = db.collection('spreadsheetTemplates');
    const receiptQuery = templatesRef.where('type', '==', 'receipt');
    
    const snapshot = await receiptQuery.get();
    
    if (snapshot.empty) {
      console.log('⚠️  No receipt templates found to delete.');
      return;
    }
    
    console.log(`📋 Found ${snapshot.size} receipt template(s) to delete.`);
    
    // Delete each receipt template
    const deletePromises = [];
    snapshot.forEach(doc => {
      console.log(`🗑️  Deleting: ${doc.data().name} (ID: ${doc.id})`);
      deletePromises.push(doc.ref.delete());
    });
    
    await Promise.all(deletePromises);
    
    console.log(`✅ Successfully deleted ${snapshot.size} receipt template(s)!`);
    console.log('');
    console.log('🎉 Now refresh your Template Library page - new receipt templates will be created automatically!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error deleting templates:', error);
    process.exit(1);
  }
}

// Run the deletion
deleteOldReceiptTemplates();
