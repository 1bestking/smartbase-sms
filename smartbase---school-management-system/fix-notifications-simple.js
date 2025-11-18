/**
 * Simple Notification Fix Script
 * Uses your existing Firebase web config
 * Just run: node fix-notifications-simple.js
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, writeBatch, doc, query, where } from 'firebase/firestore';

// Your Firebase config (from firebase.ts)
const firebaseConfig = {
  apiKey: "AIzaSyAxufDhO2SRElEurlyJtVRVvTvepYuVYEo",
  authDomain: "smartbase-68d40.firebaseapp.com",
  projectId: "smartbase-68d40",
  storageBucket: "smartbase-68d40.firebasestorage.app",
  messagingSenderId: "244617536977",
  appId: "1:244617536977:web:750440ccd419e365626cf0"
};

async function fixNotifications() {
  console.log('🔧 Fixing notification system...\n');

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);

  try {
    // Get all users
    console.log('📊 Fetching all users...');
    const usersRef = collection(db, 'users');
    const snapshot = await getDocs(usersRef);
    
    console.log(`✅ Found ${snapshot.size} users\n`);

    // Collect users
    const users = [];
    snapshot.forEach(docSnap => {
      users.push({ id: docSnap.id, ...docSnap.data() });
    });

    // Find admin
    const admins = users.filter(u => u.role === 'admin');
    console.log(`📊 Found ${admins.length} admin(s)\n`);

    if (admins.length === 0) {
      console.error('❌ No admin found!');
      return;
    }

    // Get or create schoolId
    let schoolId = admins[0].schoolId || `school-${admins[0].id}`;
    console.log(`✅ SchoolId: ${schoolId}\n`);

    // Update users
    console.log('🔧 Updating users...\n');
    const batch = writeBatch(db);
    let updateCount = 0;

    for (const user of users) {
      if (user.role === 'superAdmin') continue;
      
      if (user.schoolId !== schoolId) {
        const userRef = doc(db, 'users', user.id);
        batch.update(userRef, { schoolId });
        updateCount++;
        console.log(`   📝 ${user.name || user.email} (${user.role})`);
      }
    }

    if (updateCount === 0) {
      console.log('✅ All users already have schoolId!\n');
    } else {
      console.log(`\n📤 Updating ${updateCount} users...`);
      await batch.commit();
      console.log('✅ Updated successfully!\n');
    }

    // Verify
    console.log('🔍 Verifying...');
    const verifyQ = query(usersRef, where('schoolId', '==', schoolId));
    const verifySnap = await getDocs(verifyQ);
    console.log(`✅ Users with schoolId: ${verifySnap.size}\n`);

    console.log('✅ FIX COMPLETE!\n');
    console.log('🔄 Now refresh your browser and test announcements!\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

fixNotifications();
