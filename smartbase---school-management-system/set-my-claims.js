const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function setClaimsForAllUsers() {
  try {
    console.log('🔧 Setting custom claims for all users...\n');

    // Get all users from Firestore
    const usersSnapshot = await db.collection('users').get();

    if (usersSnapshot.empty) {
      console.log('❌ No users found in Firestore');
      return;
    }

    console.log(`📊 Found ${usersSnapshot.size} users\n`);

    let successCount = 0;
    let errorCount = 0;

    for (const userDoc of usersSnapshot.docs) {
      const userData = userDoc.data();
      const userId = userDoc.id;

      try {
        console.log(`Processing: ${userData.email || 'No email'} (${userData.role})`);

        // Prepare custom claims
        const customClaims = {
          role: userData.role,
          schoolId: userData.schoolId || null
        };

        // Add superAdmin flag if applicable
        if (userData.role === 'superAdmin') {
          customClaims.superAdmin = true;
        }

        // Set custom claims in Firebase Auth
        await admin.auth().setCustomUserClaims(userId, customClaims);

        console.log(`  ✅ Claims set:`, customClaims);
        successCount++;
      } catch (error) {
        console.error(`  ❌ Error for ${userData.email}:`, error.message);
        errorCount++;
      }

      console.log('');
    }

    console.log('═══════════════════════════════════════');
    console.log('📊 SUMMARY');
    console.log('═══════════════════════════════════════');
    console.log(`✅ Success: ${successCount}`);
    console.log(`❌ Failed:  ${errorCount}`);
    console.log('═══════════════════════════════════════\n');

    console.log('⚠️  IMPORTANT: You MUST log out and log back in for changes to take effect!\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

// Run the script
setClaimsForAllUsers();
