/**
 * Firebase SchoolId Fix Script
 * 
 * This script will automatically assign schoolIds to all users
 * based on the first admin found, or create a default school
 */

const admin = require('firebase-admin');
const serviceAccount = require('../serviceAccountKey.json');

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function fixSchoolIds() {
  console.log('🔧 Starting SchoolId Fix Script...\n');

  try {
    // Step 1: Get all users
    console.log('📊 Fetching all users...');
    const usersSnapshot = await db.collection('users').get();
    console.log(`✅ Found ${usersSnapshot.size} users\n`);

    const users = [];
    usersSnapshot.forEach(doc => {
      users.push({ id: doc.id, ...doc.data() });
    });

    // Step 2: Find admin users
    const admins = users.filter(u => u.role === 'admin');
    console.log(`📊 Found ${admins.length} admin user(s)\n`);

    let defaultSchoolId = null;

    if (admins.length === 0) {
      console.log('⚠️  No admin users found. Creating default schoolId...');
      defaultSchoolId = `school-${Date.now()}`;
      console.log(`✅ Default schoolId: ${defaultSchoolId}\n`);
    } else {
      // Check if any admin has schoolId
      const adminWithSchoolId = admins.find(a => a.schoolId);
      
      if (adminWithSchoolId) {
        defaultSchoolId = adminWithSchoolId.schoolId;
        console.log(`✅ Using existing admin schoolId: ${defaultSchoolId}\n`);
      } else {
        // Create schoolId for first admin
        defaultSchoolId = `school-${admins[0].id}`;
        console.log(`✅ Creating new schoolId from first admin: ${defaultSchoolId}\n`);
      }
    }

    // Step 3: Update users without schoolId
    console.log('🔧 Updating users...\n');
    
    const batch = db.batch();
    let updateCount = 0;

    for (const user of users) {
      // Skip superAdmin
      if (user.role === 'superAdmin') {
        continue;
      }

      // Update if missing schoolId
      if (!user.schoolId) {
        const userRef = db.collection('users').doc(user.id);
        batch.update(userRef, { schoolId: defaultSchoolId });
        updateCount++;
        console.log(`   📝 Updating ${user.name || user.email} (${user.role}) -> schoolId: ${defaultSchoolId}`);
      }
    }

    if (updateCount === 0) {
      console.log('✅ All users already have schoolId. No updates needed.\n');
    } else {
      console.log(`\n📤 Committing ${updateCount} updates to Firebase...`);
      await batch.commit();
      console.log('✅ Successfully updated all users!\n');
    }

    // Step 4: Verify
    console.log('🔍 Verifying updates...');
    const verifySnapshot = await db.collection('users')
      .where('schoolId', '==', defaultSchoolId)
      .get();
    
    console.log(`✅ Users with schoolId "${defaultSchoolId}": ${verifySnapshot.size}\n`);

    // Print summary by role
    const usersByRole = {};
    verifySnapshot.forEach(doc => {
      const data = doc.data();
      if (!usersByRole[data.role]) {
        usersByRole[data.role] = 0;
      }
      usersByRole[data.role]++;
    });

    console.log('📊 Users by role in this school:');
    for (const [role, count] of Object.entries(usersByRole)) {
      console.log(`   ${role}: ${count}`);
    }

    console.log('\n✅ Fix complete! Your notification system should now work.\n');
    console.log('🔄 Next steps:');
    console.log('   1. Refresh your admin dashboard');
    console.log('   2. Post a test announcement');
    console.log('   3. Check if users receive notifications\n');

  } catch (error) {
    console.error('❌ Error during fix:', error);
    throw error;
  }
}

// Run fix
fixSchoolIds()
  .then(() => process.exit(0))
  .catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
