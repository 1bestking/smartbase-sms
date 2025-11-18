# Notification System Debug Instructions

## Problem
Admin announcements are not displaying in the notifications page even though they are being posted.

## Diagnostic Steps

### Step 1: Check Browser Console Logs

Open your browser's Developer Tools (F12) and look for these log messages:

1. **NotificationsPage logs:**
   - `[NotificationsPage] Current User:` - Should show user object with `id` field
   - `[NotificationsPage] User ID:` - Should show a valid user ID string
   - `[NotificationsPage] Notifications count:` - Shows how many notifications were loaded
   - `[NotificationsPage] Loading:` - Should be false after loading
   - `[NotificationsPage] Error:` - Should be null if no errors

2. **useNotifications hook logs:**
   - `[useNotifications] Setting up real-time listener for userId:` - Confirms subscription started
   - `[useNotifications] Snapshot received, docs count:` - Shows how many notifications Firestore returned
   - `[useNotifications] Final notifications list:` - Shows processed notifications count
   - `[useNotifications] Unread count:` - Shows unread notifications

### Step 2: Check Firestore Data Manually

1. Open Firebase Console: https://console.firebase.google.com
2. Go to your project → Firestore Database
3. Check these collections:

   **Announcements Collection:**
   - Should have documents with `title`, `content`, `targetAudience`, `schoolId`
   - Note the `schoolId` value
   
   **Notifications Collection:**
   - Filter by `type == 'announcement'`
   - Check if notifications were created
   - Verify `userId` field matches your user's ID
   - Check `schoolId` matches

### Step 3: Run This Test in Browser Console

Paste this code in your browser console while logged in:

```javascript
// Get current user from localStorage
const user = JSON.parse(localStorage.getItem('user'));
console.log('Current User:', user);
console.log('User ID:', user?.id);
console.log('School ID:', user?.schoolId);

// Import Firebase
import { db } from './src/config/firebase.js';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';

// Check notifications for current user
const checkNotifications = async () => {
  const userId = user?.id;
  if (!userId) {
    console.error('❌ No user ID found!');
    return;
  }

  console.log('\\n=== Checking Notifications ===');
  
  const notificationsRef = collection(db, 'notifications');
  const q = query(
    notificationsRef,
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(20)
  );

  const snapshot = await getDocs(q);
  console.log(`Found ${snapshot.size} notifications for user ${userId}`);
  
  snapshot.forEach((doc) => {
    const data = doc.data();
    console.log({
      id: doc.id,
      type: data.type,
      title: data.title,
      isRead: data.isRead,
      createdAt: data.createdAt?.toDate?.()
    });
  });

  // Check all announcements
  console.log('\\n=== Checking All Announcements ===');
  const announcementsRef = collection(db, 'announcements');
  const aQuery = query(announcementsRef, orderBy('createdAt', 'desc'), limit(5));
  const aSnapshot = await getDocs(aQuery);
  
  console.log(`Found ${aSnapshot.size} total announcements`);
  aSnapshot.forEach((doc) => {
    const data = doc.data();
    console.log({
      id: doc.id,
      title: data.title,
      targetAudience: data.targetAudience,
      schoolId: data.schoolId
    });
  });

  // Check if any announcement notifications exist at all
  console.log('\\n=== Checking All Announcement Notifications ===');
  const allNotifQuery = query(
    notificationsRef,
    where('type', '==', 'announcement'),
    limit(10)
  );
  const allNotifSnapshot = await getDocs(allNotifQuery);
  console.log(`Found ${allNotifSnapshot.size} total announcement notifications in system`);
};

checkNotifications().catch(console.error);
```

## Common Issues & Solutions

### Issue 1: User ID is undefined
**Symptoms:** `[NotificationsPage] User ID: undefined`

**Solution:** The user is not properly authenticated. Check:
1. User is logged in
2. `localStorage` has 'user' item
3. User object has `id` field

**Fix:**
```javascript
// Check in console
const user = JSON.parse(localStorage.getItem('user'));
console.log('User has ID?', !!user?.id);
```

### Issue 2: Notifications exist but don't show
**Symptoms:** Firestore has notifications but `notifications.length === 0`

**Possible Causes:**
1. **userId mismatch:** Notification `userId` doesn't match current user's `id`
2. **Firestore rules:** User doesn't have permission to read notifications
3. **Query issue:** The Firestore query has wrong parameters

**Fix:** Check userId matching:
```javascript
// In browser console
const user = JSON.parse(localStorage.getItem('user'));
const userId = user?.id;

// Then check Firestore notifications collection
// Verify that userId in notifications matches this value
```

### Issue 3: No notifications created when announcement posted
**Symptoms:** Announcements exist but no notifications in Firestore

**Cause:** `NotificationService.sendAnnouncement()` is failing

**Solution:**
1. Check browser console for errors when posting announcement
2. Verify `AnnouncementsManager` is calling the service correctly
3. Check that `currentUser.id` and `currentUser.schoolId` are valid

**Debug the announcement posting:**
Add console logs in `AnnouncementsManager.tsx` handlePost function (already added).

### Issue 4: schoolId mismatch
**Symptoms:** Notifications created but for wrong school

**Solution:** Ensure announcements are created with correct schoolId:
```javascript
// The schoolId should come from currentUser.schoolId
// Verify in AnnouncementsManager that this is set correctly
```

## Quick Fix Steps

1. **Add console logging** (Already done in latest code)
2. **Check browser console** for the debug logs
3. **Verify user authentication:**
   ```javascript
   // In browser console
   const user = JSON.parse(localStorage.getItem('user'));
   console.log('User:', user);
   ```

4. **Check Firestore directly** in Firebase Console
5. **Test notification creation:**
   - Post a new announcement from admin panel
   - Watch browser console for logs
   - Check Firestore for new notifications

6. **Verify Firestore security rules allow reading:**
   ```javascript
   // Rules should allow:
   // Users can read their own notifications where userId matches
   allow read: if isOwner(resource.data.userId);
   ```

## Testing Checklist

- [ ] User is logged in and has valid `id`
- [ ] Browser console shows `[NotificationsPage]` logs
- [ ] Browser console shows `[useNotifications]` logs  
- [ ] Firestore has announcements in `announcements` collection
- [ ] Firestore has notifications in `notifications` collection
- [ ] Notification `userId` matches current user's `id`
- [ ] Notification `schoolId` matches current user's `schoolId` (if filtered)
- [ ] No errors in browser console
- [ ] Firestore rules allow user to read notifications

## Still Not Working?

If after all these checks notifications still don't show:

1. **Clear browser cache and localStorage:**
   ```javascript
   localStorage.clear();
   // Then log in again
   ```

2. **Check if using correct Firebase project:**
   - Verify `.env` file has correct Firebase config
   - Check Firebase Console URL matches your project

3. **Verify notification service is creating notifications:**
   - Add breakpoint in `NotificationService.sendBulkNotifications`
   - Check if it's actually writing to Firestore

4. **Check for async/await issues:**
   - Ensure `sendAnnouncement` completes before assuming notifications exist
   - Wait for the success toast message

## Contact Developer

If issue persists, provide:
1. Screenshots of browser console logs
2. Screenshot of Firestore data (announcements & notifications collections)
3. Screenshot of user object from localStorage
4. Any error messages
