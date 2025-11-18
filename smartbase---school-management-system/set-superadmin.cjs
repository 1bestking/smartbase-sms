// Run this with: firebase functions:shell
// Then execute: setSuperAdminClaim('cu0MbZOUKCZrbCOdFKRuARYWF0L2')

const admin = require('firebase-admin');

// Check if already initialized
if (!admin.apps.length) {
  admin.initializeApp();
}

async function setSuperAdminClaim(uid) {
  try {
    console.log(`Setting superAdmin claim for user: ${uid}`);
    
    // Get current user
    const user = await admin.auth().getUser(uid);
    console.log('Current claims:', user.customClaims);
    
    // Set superAdmin claim
    await admin.auth().setCustomUserClaims(uid, {
      superAdmin: true,
      role: 'superAdmin'
    });
    
    console.log('✅ SuperAdmin claim set successfully!');
    console.log('⚠️  User must sign out and sign back in');
    
    // Verify
    const updatedUser = await admin.auth().getUser(uid);
    console.log('Updated claims:', updatedUser.customClaims);
    
    return { success: true, claims: updatedUser.customClaims };
  } catch (error) {
    console.error('Error:', error);
    return { success: false, error: error.message };
  }
}

// For direct execution
if (require.main === module) {
  const uid = process.argv[2] || 'cu0MbZOUKCZrbCOdFKRuARYWF0L2';
  setSuperAdminClaim(uid).then(() => process.exit(0));
}

module.exports = { setSuperAdminClaim };
