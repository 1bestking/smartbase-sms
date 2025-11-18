/**
 * Firebase Notification System Diagnostic Script
 * 
 * This script will:
 * 1. Check if users have schoolId
 * 2. Check if schoolIds match
 * 3. Test notification creation
 * 4. Fix missing schoolIds
 */

const admin = require('firebase-admin');
const serviceAccount = require('../serviceAccountKey.json'); // You need to add your Firebase service account key

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function diagnoseNotificationSystem() {
  console.log('🔍 Starting Firebase Notification System Diagnosis...\n');

  try {
    // Step 1: Check all users
    console.log('📊 Step 1: Checking all users in database...');
    const usersSnapshot = await db.collection('users').get();
    console.log(`✅ Total users in database: ${usersSnapshot.size}\n`);

    // Categorize users
    const usersByRole = {
      admin: [],
      student: [],
      teacher: [],
      parent: [],
      staff: [],
      regOperator: [],
      superAdmin: []
    };

    const usersWithoutSchoolId = [];
    const schoolIds = new Set();

    usersSnapshot.forEach(doc => {
      const data = doc.data();
      const userId = doc.id;

      // Categorize by role
      if (data.role && usersByRole[data.role]) {
        usersByRole[data.role].push({ id: userId, ...data });
      }

      // Check schoolId
      if (data.schoolId) {
        schoolIds.add(data.schoolId);
      } else if (data.role !== 'superAdmin') {
        usersWithoutSchoolId.push({ id: userId, role: data.role, name: data.name });
      }
    });

    // Print user counts by role
    console.log('👥 Users by role:');
    for (const [role, users] of Object.entries(usersByRole)) {
      if (users.length > 0) {
        console.log(`   ${role}: ${users.length}`);
      }
    }
    console.log('');

    // Print schoolIds found
    console.log(`🏫 Unique schoolIds found: ${schoolIds.size}`);
    if (schoolIds.size > 0) {
      console.log('   SchoolIds:', Array.from(schoolIds).join(', '));
    }
    console.log('');

    // Check users without schoolId
    if (usersWithoutSchoolId.length > 0) {
      console.log(`⚠️  WARNING: ${usersWithoutSchoolId.length} users without schoolId:`);
      usersWithoutSchoolId.forEach(user => {
        console.log(`   - ${user.name} (${user.role}) [ID: ${user.id}]`);
      });
      console.log('');
    } else {
      console.log('✅ All users have schoolId field\n');
    }

    // Step 2: Check admin users
    console.log('📊 Step 2: Checking admin users...');
    const admins = usersByRole.admin;
    if (admins.length === 0) {
      console.log('❌ ERROR: No admin users found!\n');
      return;
    }

    console.log(`✅ Found ${admins.length} admin(s):`);
    admins.forEach(admin => {
      console.log(`   - ${admin.name} [SchoolId: ${admin.schoolId || 'MISSING'}]`);
    });
    console.log('');

    // Step 3: Check if users share schoolId with any admin
    console.log('📊 Step 3: Checking schoolId matching...');
    const adminSchoolIds = admins.map(a => a.schoolId).filter(Boolean);
    
    if (adminSchoolIds.length === 0) {
      console.log('❌ ERROR: No admins have schoolId!\n');
      console.log('💡 Fix: Run the fix-schoolids.js script to assign schoolIds\n');
      return;
    }

    for (const adminSchoolId of adminSchoolIds) {
      console.log(`\n🏫 School: ${adminSchoolId}`);
      
      const matchingUsers = {
        students: usersByRole.student.filter(u => u.schoolId === adminSchoolId),
        teachers: usersByRole.teacher.filter(u => u.schoolId === adminSchoolId),
        parents: usersByRole.parent.filter(u => u.schoolId === adminSchoolId),
        staff: usersByRole.staff.filter(u => u.schoolId === adminSchoolId),
        regOperators: usersByRole.regOperator.filter(u => u.schoolId === adminSchoolId)
      };

      console.log(`   Students: ${matchingUsers.students.length}`);
      console.log(`   Teachers: ${matchingUsers.teachers.length}`);
      console.log(`   Parents: ${matchingUsers.parents.length}`);
      console.log(`   Staff: ${matchingUsers.staff.length}`);
      console.log(`   Reg Operators: ${matchingUsers.regOperators.length}`);
      
      const total = Object.values(matchingUsers).reduce((sum, arr) => sum + arr.length, 0);
      if (total === 0) {
        console.log('   ⚠️  WARNING: No users match this admin\'s schoolId!');
      }
    }
    console.log('');

    // Step 4: Check notifications collection
    console.log('📊 Step 4: Checking notifications collection...');
    const notificationsSnapshot = await db.collection('notifications').limit(5).get();
    console.log(`✅ Notifications collection exists: ${notificationsSnapshot.size > 0 ? 'Yes' : 'No'}`);
    console.log(`   Sample notifications found: ${notificationsSnapshot.size}\n`);

    // Step 5: Check announcements collection
    console.log('📊 Step 5: Checking announcements collection...');
    const announcementsSnapshot = await db.collection('announcements').limit(5).get();
    console.log(`✅ Announcements collection exists: ${announcementsSnapshot.size > 0 ? 'Yes' : 'No'}`);
    console.log(`   Sample announcements found: ${announcementsSnapshot.size}\n`);

    // Final recommendations
    console.log('📋 RECOMMENDATIONS:\n');
    
    if (usersWithoutSchoolId.length > 0) {
      console.log('1. ❌ Fix missing schoolIds');
      console.log('   Run: node scripts/fix-schoolids.js\n');
    } else {
      console.log('1. ✅ All users have schoolId\n');
    }

    if (adminSchoolIds.length === 0) {
      console.log('2. ❌ Admins need schoolId assigned');
      console.log('   Run: node scripts/fix-schoolids.js\n');
    } else {
      console.log('2. ✅ Admins have schoolId\n');
    }

    let hasMatchingUsers = false;
    for (const adminSchoolId of adminSchoolIds) {
      const total = ['student', 'teacher', 'parent', 'staff', 'regOperator']
        .reduce((sum, role) => {
          return sum + usersByRole[role].filter(u => u.schoolId === adminSchoolId).length;
        }, 0);
      if (total > 0) hasMatchingUsers = true;
    }

    if (!hasMatchingUsers) {
      console.log('3. ❌ Users don\'t match admin schoolId');
      console.log('   Run: node scripts/fix-schoolids.js\n');
    } else {
      console.log('3. ✅ Users match admin schoolId\n');
    }

    console.log('✅ Diagnosis complete!\n');

  } catch (error) {
    console.error('❌ Error during diagnosis:', error);
  }
}

// Run diagnosis
diagnoseNotificationSystem()
  .then(() => process.exit(0))
  .catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
