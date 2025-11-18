/**
 * Script to set Super Admin custom claims for a user
 * 
 * Usage:
 * node scripts/set-super-admin.js <user-email>
 * 
 * Example:
 * node scripts/set-super-admin.js admin@example.com
 */

const admin = require('firebase-admin');
const serviceAccount = require('../serviceAccountKey.json'); // You'll need to download this

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const email = process.argv[2];

if (!email) {
  console.error('❌ Error: Please provide a user email');
  console.log('Usage: node scripts/set-super-admin.js <user-email>');
  process.exit(1);
}

async function setSuperAdmin(userEmail) {
  try {
    // Get user by email
    const user = await admin.auth().getUserByEmail(userEmail);
    
    // Set custom claims
    await admin.auth().setCustomUserClaims(user.uid, {
      role: 'superAdmin',
      schoolId: null // SuperAdmin doesn't belong to a specific school
    });
    
    console.log(`✅ Successfully set ${userEmail} as Super Admin!`);
    console.log(`   User ID: ${user.uid}`);
    console.log(`   Role: superAdmin`);
    console.log('');
    console.log('ℹ️  The user needs to log out and log back in for changes to take effect.');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

setSuperAdmin(email);
