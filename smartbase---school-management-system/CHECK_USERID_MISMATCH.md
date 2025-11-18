# 🔍 Check UserId Mismatch

## Problem
Notifications are created (9 users) but don't show in users' notification pages.

## Most Likely Cause
The `userId` in notifications doesn't match the `currentUser.id` in the frontend.

## Quick Check

### Step 1: Check Current User ID
Open browser console (F12) on any user's page and run:

```javascript
const user = JSON.parse(localStorage.getItem('user'));
console.log('=== CURRENT USER INFO ===');
console.log('User ID:', user?.id);
console.log('User Email:', user?.email);
console.log('User Role:', user?.role);
console.log('Full User Object:', user);
```

**Note the User ID!** Example: `3Hrcn0xwwJa38VRfBObtkrgGqJA2`

### Step 2: Check Firestore Notifications
1. Go to Firebase Console: https://console.firebase.google.com
2. Select your project
3. Go to **Firestore Database**
4. Open `notifications` collection
5. Find a recent notification
6. **Check the `userId` field**

### Step 3: Compare
**Do they match EXACTLY?**
- Notification `userId`: `3Hrcn0xwwJa38VRfBObtkrgGqJA2`
- Current User `id`: `3Hrcn0xwwJa38VRfBObtkrgGqJA2`

✅ **If they match:** Different issue (see below)
❌ **If they DON'T match:** Found the problem!

## Common Mismatch Scenarios

### Scenario 1: Field Name Mismatch
**Problem:** Notification uses `userId`, but user object has `uid` or `id`

**Check:**
```javascript
const user = JSON.parse(localStorage.getItem('user'));
console.log('Has id?', !!user?.id);
console.log('Has uid?', !!user?.uid);
console.log('Has userId?', !!user?.userId);
```

**Fix:** Update the code to use the correct field name.

### Scenario 2: Firebase Auth UID vs Custom User ID
**Problem:** Notifications use Firebase Auth UID, but currentUser uses custom database ID

**Notification userId:** `3Hrcn0xwwJa38VRfBObtkrgGqJA2` (Firebase Auth UID)
**Current user id:** `user_12345` (Custom DB ID)

**Fix:** Use consistent IDs throughout the system.

### Scenario 3: Wrong User ID Used During Creation
**Problem:** NotificationService is using wrong user IDs

**Check NotificationService logs:**
```
[NotificationService] Total unique users found: 9
['3Hrcn0xwwJa38VRfBObtkrgGqJA2', ...]
```

These user IDs should match the IDs in localStorage.

## Advanced Diagnostic Script

Paste this in browser console while logged in:

```javascript
(async function diagnoseUserIdMismatch() {
  console.log('\\n🔍 USERID MISMATCH DIAGNOSTIC\\n');
  
  // 1. Check current user
  const user = JSON.parse(localStorage.getItem('user'));
  console.log('1️⃣ CURRENT USER:');
  console.log('   ID:', user?.id);
  console.log('   UID:', user?.uid);
  console.log('   Email:', user?.email);
  console.log('   Role:', user?.role);
  
  // 2. Import Firebase
  const { db } = await import('./src/config/firebase.js');
  const { collection, query, where, getDocs, limit } = await import('firebase/firestore');
  
  // 3. Check notifications with current user.id
  console.log('\\n2️⃣ CHECKING NOTIFICATIONS WITH user.id:', user?.id);
  const notifRef = collection(db, 'notifications');
  const q1 = query(notifRef, where('userId', '==', user?.id), limit(5));
  const snap1 = await getDocs(q1);
  console.log('   Found:', snap1.size, 'notifications');
  
  if (snap1.size > 0) {
    snap1.forEach(doc => {
      const data = doc.data();
      console.log('   -', data.title, '| userId:', data.userId);
    });
  }
  
  // 4. Check if user.uid is different
  if (user?.uid && user?.uid !== user?.id) {
    console.log('\\n3️⃣ user.uid is DIFFERENT from user.id!');
    console.log('   Checking with user.uid:', user?.uid);
    const q2 = query(notifRef, where('userId', '==', user?.uid), limit(5));
    const snap2 = await getDocs(q2);
    console.log('   Found:', snap2.size, 'notifications');
    
    if (snap2.size > 0) {
      console.log('   ✅ FOUND THE ISSUE! Notifications use user.uid, not user.id');
    }
  }
  
  // 5. Check recent notifications to see what userId they have
  console.log('\\n4️⃣ RECENT NOTIFICATIONS (any userId):');
  const { orderBy: firestoreOrderBy } = await import('firebase/firestore');
  const q3 = query(notifRef, firestoreOrderBy('createdAt', 'desc'), limit(5));
  const snap3 = await getDocs(q3);
  console.log('   Total recent notifications:', snap3.size);
  
  const userIdsInNotifications = new Set();
  snap3.forEach(doc => {
    const data = doc.data();
    userIdsInNotifications.add(data.userId);
    console.log('   -', data.title, '| userId:', data.userId);
  });
  
  console.log('\\n5️⃣ UNIQUE USER IDS IN NOTIFICATIONS:', [...userIdsInNotifications]);
  console.log('\\n6️⃣ DOES YOUR ID MATCH ANY OF THEM?');
  const hasMatch = userIdsInNotifications.has(user?.id) || userIdsInNotifications.has(user?.uid);
  if (hasMatch) {
    console.log('   ✅ YES! Your ID is in the notifications');
  } else {
    console.log('   ❌ NO! Your ID is NOT in the notifications');
    console.log('   Your ID:', user?.id);
    console.log('   Your UID:', user?.uid);
    console.log('   IDs in notifications:', [...userIdsInNotifications]);
    console.log('\\n   ⚠️ THIS IS THE PROBLEM! The userId in notifications doesn\\'t match your current user ID.');
  }
  
  console.log('\\n=== DIAGNOSTIC COMPLETE ===\\n');
})();
```

## What to Do Based on Results

### Result 1: "Your ID is NOT in the notifications"
**This is the problem!**

**Cause:** The NotificationService is querying users and getting different IDs than what's in localStorage.

**Fix:**
1. Check `users` collection in Firestore
2. Find a sample user document
3. What field name stores the ID? (`id`, `uid`, `userId`?)
4. Check if it matches Firebase Auth UID

**Update NotificationService to use correct field:**

```typescript
// In NotificationService.getUsersByRoles()
snapshot.forEach(doc => {
  const data = doc.data();
  // Instead of: userIds.push(doc.id)
  // Use: userIds.push(data.uid) // or data.id or data.userId
});
```

### Result 2: "Notifications use user.uid, not user.id"
**Found the mismatch!**

**Fix Option A:** Update useNotifications to use uid instead of id:
```typescript
// In NotificationsPage.tsx
const { notifications } = useNotifications({ 
  userId: currentUser?.uid || currentUser?.id // Try uid first
});
```

**Fix Option B:** Make sure user object always has consistent id:
```typescript
// In AuthContext
const userData = {
  ...response.data.user,
  id: firebaseUser.uid // Ensure id matches Firebase Auth UID
};
```

### Result 3: "Found X notifications" with user.id
**Notifications exist and query works!**

**Different issue:** Check if NotificationsPage is using the hook correctly.

## Manual Fix Commands

If you need to update existing notifications to use correct userId:

```javascript
// WARNING: Only run this if you understand what it does!
// This updates all notifications to use Firebase Auth UID

(async function fixUserIds() {
  const { db } = await import('./src/config/firebase.js');
  const { collection, getDocs, doc, updateDoc } = await import('firebase/firestore');
  
  const notifRef = collection(db, 'notifications');
  const snapshot = await getDocs(notifRef);
  
  console.log('Updating', snapshot.size, 'notifications...');
  
  let updated = 0;
  for (const notifDoc of snapshot.docs) {
    const data = notifDoc.data();
    // Get user document to find correct ID
    const userDoc = await getDoc(doc(db, 'users', data.userId));
    if (userDoc.exists()) {
      const userData = userDoc.data();
      const correctUserId = userData.uid || userData.id;
      if (correctUserId !== data.userId) {
        await updateDoc(notifDoc.ref, { userId: correctUserId });
        updated++;
      }
    }
  }
  
  console.log('Updated', updated, 'notifications');
})();
```

## Quick Fix Summary

1. **Run diagnostic script** in browser console
2. **Check if IDs match** between localStorage and Firestore notifications
3. **If they don't match:**
   - Option A: Update NotificationService to use correct user ID field
   - Option B: Update useNotifications to use uid instead of id
   - Option C: Ensure user object has consistent ID throughout app
4. **Test again** - notifications should appear

## Still Not Working?

Check these additional issues:

1. **Firestore Rules:** User may not have permission to read notifications
   ```javascript
   // In firestore.rules
   allow read: if request.auth.uid == resource.data.userId;
   ```

2. **Index Required:** Firestore may need composite index for query
   - Check browser console for "index required" error
   - Click the provided link to create index

3. **Real-time Listener Not Connecting:**
   - Check Network tab for WebSocket connection
   - Look for errors in console

The diagnostic script will tell you EXACTLY which scenario you have! 🎯
