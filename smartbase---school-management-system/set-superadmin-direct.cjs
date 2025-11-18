// Run this with: node set-superadmin-direct.cjs
const { initializeApp, applicationDefault } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore } = require('firebase-admin/firestore');

// Initialize Firebase Admin with application default credentials
// This uses the credentials from Firebase CLI
try {
  initializeApp({
    credential: applicationDefault(),
    projectId: 'smartbase-68d40'
  });
  console.log('✅ Firebase Admin initialized with CLI credentials\n');
} catch (error) {
  console.error('❌ Error initializing Firebase Admin:', error.message);
  process.exit(1);
}

const auth = getAuth();
const db = getFirestore();

// User ID from your console logs
const userId = 'cu0MbZOUKCZrbCOdFKRuARYWF0L2';

async function setSuperAdminClaim() {
  try {
    console.log(`🔍 Looking up user: ${userId}\n`);
    
    // Get user from Firebase Auth
    const userRecord = await auth.getUser(userId);
    console.log('📧 Email:', userRecord.email);
    console.log('📛 Display Name:', userRecord.displayName || 'Not set');
    console.log('\n🔍 Current Custom Claims:');
    console.log(JSON.stringify(userRecord.customClaims, null, 2));
    
    // Check if already has superAdmin claim
    if (userRecord.customClaims?.superAdmin === true) {
      console.log('\n✅ User already has superAdmin claim!');
      console.log('\n⚠️  If you still see permission errors:');
      console.log('   1. Sign out completely');
      console.log('   2. Clear browser cache/localStorage');
      console.log('   3. Sign back in\n');
      process.exit(0);
    }
    
    // Set superAdmin claim
    console.log('\n🔧 Setting superAdmin claim...\n');
    await auth.setCustomUserClaims(userId, {
      superAdmin: true,
      role: 'superAdmin',
      schoolId: null
    });
    
    // Update Firestore document
    await db.collection('users').doc(userId).set({
      role: 'superAdmin'
    }, { merge: true });
    
    // Verify
    const updatedUser = await auth.getUser(userId);
    console.log('✅ SUCCESS! Custom claims set:\n');
    console.log(JSON.stringify(updatedUser.customClaims, null, 2));
    
    console.log('\n⚠️  IMPORTANT: User MUST do the following for changes to take effect:');
    console.log('   1. Sign out completely from the application');
    console.log('   2. Clear browser cache and localStorage (or use incognito mode)');
    console.log('   3. Sign back in');
    console.log('   4. You should see: "🔐 Firebase Auth Custom Claims: { superAdmin: true, role: \'superAdmin\' }"\n');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    
    if (error.code === 'app/invalid-credential') {
      console.error('\n💡 You need to authenticate Firebase CLI:');
      console.error('   Run: firebase login\n');
    }
    
    process.exit(1);
  }
}

setSuperAdminClaim();
