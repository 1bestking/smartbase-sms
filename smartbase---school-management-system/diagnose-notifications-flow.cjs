const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

// Initialize Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

const db = admin.firestore();

async function diagnoseNotifications() {
  console.log('\n=== NOTIFICATION DIAGNOSIS ===\n');

  try {
    // 1. Check Announcements Collection
    console.log('1️⃣  CHECKING ANNOUNCEMENTS COLLECTION...');
    const announcementsSnapshot = await db.collection('announcements')
      .orderBy('createdAt', 'desc')
      .limit(5)
      .get();

    console.log(`   ✓ Found ${announcementsSnapshot.size} announcements`);
    announcementsSnapshot.forEach(doc => {
      const data = doc.data();
      console.log(`   📢 Announcement: "${data.title}"`);
      console.log(`      ID: ${doc.id}`);
      console.log(`      Target Audience: ${JSON.stringify(data.targetAudience || [])}`);
      console.log(`      School ID: ${data.schoolId}`);
      console.log(`      Created At: ${data.createdAt?.toDate?.()}`);
      console.log('');
    });

    // 2. Check Notifications Collection
    console.log('\n2️⃣  CHECKING NOTIFICATIONS COLLECTION...');
    const notificationsSnapshot = await db.collection('notifications')
      .where('type', '==', 'announcement')
      .orderBy('createdAt', 'desc')
      .limit(10)
      .get();

    console.log(`   ✓ Found ${notificationsSnapshot.size} announcement notifications`);
    
    // Group by userId to see distribution
    const userNotificationCount = {};
    notificationsSnapshot.forEach(doc => {
      const data = doc.data();
      const userId = data.userId;
      userNotificationCount[userId] = (userNotificationCount[userId] || 0) + 1;
    });

    console.log(`   📊 Notifications distributed to ${Object.keys(userNotificationCount).length} unique users`);
    Object.entries(userNotificationCount).forEach(([userId, count]) => {
      console.log(`      User ${userId}: ${count} notification(s)`);
    });

    // Show sample notifications
    console.log('\n   📋 Sample Notifications:');
    notificationsSnapshot.docs.slice(0, 3).forEach(doc => {
      const data = doc.data();
      console.log(`      - "${data.title}" for user ${data.userId}`);
      console.log(`        Read: ${data.isRead}, Created: ${data.createdAt?.toDate?.()}`);
    });

    // 3. Check Users Collection
    console.log('\n3️⃣  CHECKING USERS COLLECTION...');
    const usersSnapshot = await db.collection('users').limit(10).get();
    
    console.log(`   ✓ Found ${usersSnapshot.size} users (showing first 10)`);
    const roleCount = {};
    const schoolCount = {};
    
    usersSnapshot.forEach(doc => {
      const data = doc.data();
      const role = data.role || 'unknown';
      const schoolId = data.schoolId || 'no-school';
      
      roleCount[role] = (roleCount[role] || 0) + 1;
      schoolCount[schoolId] = (schoolCount[schoolId] || 0) + 1;
      
      console.log(`      User ${doc.id}: ${role} at school ${schoolId}`);
    });

    console.log('\n   📊 User Distribution by Role:');
    Object.entries(roleCount).forEach(([role, count]) => {
      console.log(`      ${role}: ${count}`);
    });

    console.log('\n   📊 User Distribution by School:');
    Object.entries(schoolCount).forEach(([schoolId, count]) => {
      console.log(`      ${schoolId}: ${count}`);
    });

    // 4. Verify specific user's notifications
    console.log('\n4️⃣  CHECKING SPECIFIC USER NOTIFICATIONS...');
    if (usersSnapshot.size > 0) {
      const sampleUser = usersSnapshot.docs[0];
      const sampleUserId = sampleUser.id;
      const sampleUserData = sampleUser.data();
      
      console.log(`   Testing with user: ${sampleUserId}`);
      console.log(`   Role: ${sampleUserData.role}, School: ${sampleUserData.schoolId}`);
      
      const userNotifications = await db.collection('notifications')
        .where('userId', '==', sampleUserId)
        .orderBy('createdAt', 'desc')
        .get();

      console.log(`   ✓ This user has ${userNotifications.size} total notification(s)`);
      userNotifications.docs.slice(0, 5).forEach(doc => {
        const data = doc.data();
        console.log(`      - [${data.type}] "${data.title}"`);
        console.log(`        Read: ${data.isRead}, Created: ${data.createdAt?.toDate?.()}`);
      });
    }

    // 5. Check for orphaned data
    console.log('\n5️⃣  CHECKING FOR DATA CONSISTENCY ISSUES...');
    
    // Check if notifications reference valid users
    const notifCheck = await db.collection('notifications').limit(20).get();
    let missingUsers = 0;
    
    for (const notifDoc of notifCheck.docs) {
      const userId = notifDoc.data().userId;
      const userDoc = await db.collection('users').doc(userId).get();
      if (!userDoc.exists) {
        missingUsers++;
        console.log(`   ⚠️  Notification ${notifDoc.id} references non-existent user ${userId}`);
      }
    }
    
    if (missingUsers === 0) {
      console.log(`   ✓ All checked notifications reference valid users`);
    } else {
      console.log(`   ⚠️  Found ${missingUsers} notifications with invalid user references`);
    }

    console.log('\n=== DIAGNOSIS COMPLETE ===\n');

    // Summary
    console.log('📋 SUMMARY:');
    console.log(`   - Total Announcements: ${announcementsSnapshot.size}`);
    console.log(`   - Total Announcement Notifications: ${notificationsSnapshot.size}`);
    console.log(`   - Users Receiving Notifications: ${Object.keys(userNotificationCount).length}`);
    console.log(`   - Sample User Count: ${usersSnapshot.size}`);
    console.log('');

    if (announcementsSnapshot.size > 0 && notificationsSnapshot.size === 0) {
      console.log('❌ ISSUE FOUND: Announcements exist but no notifications were created!');
      console.log('   This means the NotificationService.sendAnnouncement() is not creating notifications properly.');
    } else if (announcementsSnapshot.size > 0 && notificationsSnapshot.size > 0) {
      console.log('✅ Announcements are being converted to notifications correctly.');
      console.log('   If users still can\'t see them, check:');
      console.log('   1. User authentication (currentUser?.id)');
      console.log('   2. Frontend notification query (userId matching)');
      console.log('   3. Firestore security rules');
    } else {
      console.log('ℹ️  No announcements found. Create one from the admin panel to test.');
    }

  } catch (error) {
    console.error('Error during diagnosis:', error);
  }

  process.exit(0);
}

diagnoseNotifications();
