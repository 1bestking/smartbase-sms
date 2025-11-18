const admin = require('firebase-admin');

// Initialize Firebase Admin SDK
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

// User ID to grant admin access
const userId = 'cu0MbZOUKCZrbCOdFKRuARYWF0L2';

// Set custom claims
async function setAdminClaims() {
  try {
    // Option 1: Make them a super admin (full access to everything)
    await admin.auth().setCustomUserClaims(userId, {
      role: 'admin',
      superAdmin: true,
      schoolId: 'your_school_id_here' // Replace with actual schoolId
    });

    console.log('✅ Successfully granted super admin privileges to user:', userId);
    
    // Verify the claims
    const user = await admin.auth().getUser(userId);
    console.log('📋 Current custom claims:', user.customClaims);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error setting custom claims:', error);
    process.exit(1);
  }
}

setAdminClaims();
