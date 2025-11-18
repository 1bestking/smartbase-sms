# 🔍 Diagnose UserId Mismatch - Quick Steps

## Problem
Announcements are posted successfully (9 users) but notifications don't show up for users.

## Quick Diagnostic (Do this NOW)

### Step 1: Check Browser Console Logs

Open browser console (F12) and look for these logs:

```
[NotificationService] Total unique users found: 9
[NotificationService] Adding user abc123... (docId: xyz789...)
```

**Copy those user IDs!**

### Step 2: Check Your Current User ID

In the same console, run:

```javascript
const user = JSON.parse(localStorage.getItem('user'));
console.log('MY USER ID:', user?.id);
console.log('MY USER UID:', user?.uid);
console.log('Full User:', user);
```

**Copy your user ID!**

### Step 3: Compare

**Do they match?**

Example:
- Notification created for: `3Hrcn0xwwJa38VRfBObtkrgGqJA2`
- Your user ID: `3Hrcn0xwwJa38VRfBObtkrgGqJA2`

✅ **MATCH** = Should work
❌ **NO MATCH** = This is the problem!

### Step 4: Check Console Logs from NotificationsPage

Look for:
```
[NotificationsPage] User ID: abc123...
[useNotifications] Query userId: abc123...
[useNotifications] Snapshot docs count: 0 or X
```

## Most Likely Issues

### Issue 1: User document doesn't have `id` field

**Check Firestore:**
1. Open Firebase Console
2. Go to Firestore → `users` collection
3. Find YOUR user document
4. Check fields:
   - ✅ Has `id` field with Firebase Auth UID?
   - ❌ Only has Firestore document ID?

**If no `id` field:**

The NotificationService is using `data.id || data.uid || doc.id` (line 93), so it should fallback to `doc.id` (the Firestore document ID). But your localStorage might have the Firebase Auth UID.

**Solution:** Update your user document in Firestore:

```javascript
// In browser console
import { doc, updateDoc } from 'firebase/firestore';
import { db } from './src/config/firebase.js';
import { auth } from './src/config/firebase.js';

const userId = auth.currentUser.uid; // Firebase Auth UID
const userDocId = '???'; // Your Firestore document ID

const userRef = doc(db, 'users', userDocId);
await updateDoc(userRef, {
  id: userId  // Add Firebase Auth UID
});

console.log('Updated user document with id field');
```

### Issue 2: Notifications use Firestore doc ID, user object uses Firebase Auth UID

**Symptoms:**
- Notifications created with doc IDs (like `user_abc123`)
- Your user.id is Firebase Auth UID (like `3Hrcn0xwwJa38VRfBObtkrgGqJA2`)

**Quick check:**

```javascript
// In console - check recent notifications
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from './src/config/firebase.js';

const notifRef = collection(db, 'notifications');
const q = query(notifRef, orderBy('createdAt', 'desc'), limit(5));
const snap = await getDocs(q);

snap.forEach(doc => {
  console.log('Notification userId:', doc.data().userId);
});

// Compare with your ID
const user = JSON.parse(localStorage.getItem('user'));
console.log('Your user ID:', user?.id);
```

### Issue 3: Users collection uses Firestore doc ID as document path

**Check:**
```javascript
// In console
import { doc, getDoc } from 'firebase/firestore';
import { db } from './src/config/firebase.js';

const user = JSON.parse(localStorage.getItem('user'));
const userId = user?.id;

// Try to get user document by your ID
const userDocRef = doc(db, 'users', userId);
const userDoc = await getDoc(userDocRef);

console.log('User doc exists?', userDoc.exists());
if (userDoc.exists()) {
  console.log('User doc data:', userDoc.data());
}
```

If this returns `exists: false`, then your users are stored with different document IDs.

## Quick Fix Options

### Option A: Update All User Documents (Recommended)

Run this to ensure all users have the correct `id` field:

```javascript
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from './src/config/firebase.js';

const usersRef = collection(db, 'users');
const snapshot = await getDocs(usersRef);

let updated = 0;
for (const userDoc of snapshot.docs) {
  const data = userDoc.data();
  
  // If user doesn't have `id` field, set it to the document ID
  if (!data.id) {
    await updateDoc(userDoc.ref, {
      id: userDoc.id  // Use Firestore document ID
    });
    console.log(`Updated user ${userDoc.id}`);
    updated++;
  }
}

console.log(`Updated ${updated} users`);
```

### Option B: Delete Old Notifications and Repost

If you have test notifications:

```javascript
import { collection, getDocs, deleteDoc } from 'firebase/firestore';
import { db } from './src/config/firebase.js';

const notifRef = collection(db, 'notifications');
const snap = await getDocs(notifRef);

for (const doc of snap.docs) {
  await deleteDoc(doc.ref);
}

console.log(`Deleted ${snap.size} notifications`);
```

Then post a new announcement.

### Option C: Manual Check & Fix

1. **Check one user in Firestore:**
   - Document ID: `user_abc123`
   - Fields: `{email: "...", role: "student", schoolId: "..."}`
   - Does it have `id` field?

2. **Check localStorage:**
   - `user.id` = ?

3. **Make them match!**

## Expected Working State

After fixes, you should see:

**When posting announcement:**
```
[NotificationService] Adding user 3Hrcn0xwwJa38VRfBObtkrgGqJA2 (docId: user_001)
[NotificationService] Adding user JdfRXt8Pumc49epk5E2yWkKXEmq2 (docId: user_002)
```

**When viewing notifications:**
```
[NotificationsPage] User ID: 3Hrcn0xwwJa38VRfBObtkrgGqJA2
[useNotifications] Query userId: 3Hrcn0xwwJa38VRfBObtkrgGqJA2
[useNotifications] Snapshot docs count: 1
```

**Notifications show up!** ✅

## Still Not Working?

If after all this it still doesn't work, run this comprehensive check:

```javascript
(async () => {
  const { db } = await import('./src/config/firebase.js');
  const { collection, getDocs, query, where, orderBy, limit } = await import('firebase/firestore');
  
  const user = JSON.parse(localStorage.getItem('user'));
  console.log('\n=== COMPREHENSIVE CHECK ===\n');
  console.log('1. Your ID:', user?.id);
  
  // Check users
  const usersSnap = await getDocs(collection(db, 'users'));
  console.log('2. Total users in DB:', usersSnap.size);
  
  let foundYou = false;
  usersSnap.forEach(doc => {
    const data = doc.data();
    if (doc.id === user?.id || data.id === user?.id || data.uid === user?.id) {
      console.log('3. FOUND YOU! Doc ID:', doc.id, 'Data:', data);
      foundYou = true;
    }
  });
  
  if (!foundYou) {
    console.log('3. ❌ YOU NOT FOUND IN USERS COLLECTION!');
  }
  
  // Check notifications
  const notifQuery = query(
    collection(db, 'notifications'),
    where('userId', '==', user?.id),
    orderBy('createdAt', 'desc'),
    limit(5)
  );
  const notifSnap = await getDocs(notifQuery);
  console.log('4. Notifications for your ID:', notifSnap.size);
  
  // Check all recent notifications
  const allNotifQuery = query(
    collection(db, 'notifications'),
    orderBy('createdAt', 'desc'),
    limit(10)
  );
  const allNotifSnap = await getDocs(allNotifQuery);
  console.log('5. Recent notification userIds:');
  allNotifSnap.forEach(doc => {
    console.log('  -', doc.data().userId);
  });
  
  console.log('\n=== END CHECK ===\n');
})();
```

This will tell you EXACTLY what's wrong!
