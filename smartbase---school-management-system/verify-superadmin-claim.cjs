const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

async function verifySuperAdminClaim() {
  const uid = 'cu0MbZOUKCZrbCOdFKRuARYWF0L2'; // From your console logs
  
  try {
    const userRecord = await admin.auth().getUser(uid);
    console.log('\n🔍 User Custom Claims:');
    console.log(JSON.stringify(userRecord.customClaims, null, 2));
    
    if (userRecord.customClaims?.superAdmin === true) {
      console.log('\n✅ User has superAdmin claim set to TRUE');
    } else {
      console.log('\n❌ User does NOT have superAdmin claim or it is not TRUE');
      console.log('\n🔧 Setting superAdmin claim now...');
      
      await admin.auth().setCustomUserClaims(uid, {
        ...userRecord.customClaims,
        superAdmin: true,
        role: 'superAdmin'
      });
      
      console.log('✅ SuperAdmin claim set successfully!');
      console.log('⚠️  User must sign out and sign back in for changes to take effect');
    }
    
    // Verify Firestore user document
    const userDoc = await admin.firestore().collection('users').doc(uid).get();
    if (userDoc.exists) {
      console.log('\n📄 Firestore User Document:');
      console.log(`Role: ${userDoc.data().role}`);
      console.log(`Email: ${userDoc.data().email}`);
    } else {
      console.log('\n❌ No user document found in Firestore');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
  
  process.exit(0);
}

verifySuperAdminClaim();
