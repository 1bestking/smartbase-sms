# 🔍 Notification System Debug Guide

## Issue: Announcements not reaching users

### Step 1: Check Console Logs

After posting an announcement, you should see logs like:
```
[NotificationService] getUsersByRoles called with: { schoolId: "abc123", roles: [...] }
[NotificationService] Found 5 users with role: student
[NotificationService] Found 3 users with role: teacher
[NotificationService] Total unique users found: 8
[NotificationService] Creating notifications for 8 users
```

### Step 2: Common Issues & Solutions

#### Issue A: "Found 0 users" in console
**Cause**: Users don't have matching `schoolId` in Firestore

**Solution**: Check your Firebase Console
1. Go to Firebase Console → Firestore Database
2. Open the `users` collection
3. Click on any student/teacher/parent document
4. **Check if the `schoolId` field exists**
5. **Check if the `schoolId` value matches the admin's `schoolId`**

**How to fix:**
- All users (students, teachers, parents, staff) MUST have a `schoolId` field
- The `schoolId` must match exactly with the admin's `schoolId`
- If missing, manually add `schoolId: "your-admin-school-id"` to each user

#### Issue B: Users found but notifications not appearing
**Cause**: Real-time listener not working or wrong collection structure

**Solution**: Check Firestore `notifications` collection
1. Go to Firebase Console → Firestore Database
2. Check if `notifications` collection exists
3. After posting announcement, refresh and check if new notification documents were created
4. Each notification should have:
   - `userId`: The recipient's ID
   - `schoolId`: The school ID
   - `type`: "announcement"
   - `title`: Announcement title
   - `message`: Announcement content
   - `isRead`: false
   - `createdAt`: Timestamp

**If notifications ARE being created but not showing:**
- The `useNotifications` hook listener might not be active
- Check if users are actually logged in with correct `userId`
- Verify the notification bell component is rendered

#### Issue C: SchoolId is NULL or undefined
**Cause**: Admin user doesn't have `schoolId` field

**Solution**: 
1. Go to Firebase Console → Firestore Database → `users` collection
2. Find your admin user document
3. Add `schoolId` field if missing
4. Set value to a unique ID (e.g., "school-001")
5. Make sure ALL users under this admin have the SAME `schoolId`

### Step 3: Manual Database Structure Check

Your Firestore should look like this:

```
users/
  ├─ admin-user-id/
  │   ├─ name: "Admin Name"
  │   ├─ role: "admin"
  │   ├─ schoolId: "school-001"  ← MUST EXIST
  │   └─ ...
  │
  ├─ student-user-id/
  │   ├─ name: "Student Name"
  │   ├─ role: "student"
  │   ├─ grade: 7
  │   ├─ schoolId: "school-001"  ← MUST MATCH ADMIN
  │   └─ ...
  │
  ├─ teacher-user-id/
  │   ├─ name: "Teacher Name"
  │   ├─ role: "teacher"
  │   ├─ schoolId: "school-001"  ← MUST MATCH ADMIN
  │   └─ ...

notifications/
  ├─ notification-id-1/
  │   ├─ userId: "student-user-id"
  │   ├─ schoolId: "school-001"
  │   ├─ type: "announcement"
  │   ├─ title: "Important Update"
  │   ├─ message: "Content here..."
  │   ├─ isRead: false
  │   ├─ createdAt: Timestamp
  │   └─ ...
```

### Step 4: Test with Firebase Console

**Manual Test:**
1. Go to Firebase Console → Firestore Database
2. Open `notifications` collection
3. Click "Add Document"
4. Use auto-generated ID
5. Add fields:
   ```
   userId: [your-student-id]
   schoolId: "school-001"
   type: "announcement"
   title: "Test Notification"
   message: "Testing if notifications work"
   isRead: false
   createdAt: [Click "Use server timestamp"]
   ```
6. Save
7. Refresh your student account page
8. Check if notification appears in bell icon

**If manual notification DOES appear:**
- The notification system works
- The issue is with the announcement posting (users not found)

**If manual notification DOESN'T appear:**
- Check if `userId` matches exactly
- Check if user is logged in
- Check browser console for errors in `useNotifications` hook

### Step 5: Quick Fixes

#### Fix 1: Add schoolId to all users
Run this in Firebase Console (Functions or local script):
```javascript
// Get all users without schoolId
const usersRef = firebase.firestore().collection('users');
const snapshot = await usersRef.get();

const batch = firebase.firestore().batch();
snapshot.forEach(doc => {
  const data = doc.data();
  if (!data.schoolId && data.role !== 'superAdmin') {
    // Add schoolId based on first admin found or use default
    batch.update(doc.ref, { schoolId: 'default-school-001' });
  }
});

await batch.commit();
```

#### Fix 2: Verify Firestore Indexes
Make sure these indexes exist:
1. Collection: `notifications`
   - Fields: `userId` (Ascending), `createdAt` (Descending)
2. Collection: `notifications`
   - Fields: `userId` (Ascending), `isRead` (Ascending), `createdAt` (Descending)
3. Collection: `users`
   - Fields: `schoolId` (Ascending), `role` (Ascending)

### Step 6: Real-time Debugging Commands

Open browser console on announcement page and run:

```javascript
// Check current user
console.log('Current User:', currentUser);

// Check if schoolId exists
console.log('School ID:', currentUser?.schoolId);

// Manually query users
const usersRef = firebase.firestore().collection('users');
const snapshot = await usersRef
  .where('schoolId', '==', currentUser.schoolId)
  .where('role', '==', 'student')
  .get();
console.log('Students found:', snapshot.size);
snapshot.forEach(doc => console.log(doc.id, doc.data()));
```

### Expected Flow

✅ **Correct Flow:**
1. Admin posts announcement
2. System queries Firestore for users with matching `schoolId` and selected `role`
3. System finds X users (should be > 0)
4. System creates X notification documents in `notifications` collection
5. Each user's `useNotifications` hook detects new notification via real-time listener
6. Bell icon shows red badge
7. Notification appears in dropdown and notifications page

❌ **If notifications not appearing:**
- Check console logs to see where it fails
- Most common: No users found (schoolId mismatch)
- Less common: Notifications created but listener not working

### Need More Help?

Share:
1. Full console logs from announcement posting
2. Screenshot of a user document from Firestore showing fields
3. Screenshot of admin user document from Firestore
4. Number of users you expect to receive notification
5. Whether manual test notification (Step 4) worked

---

**Quick Checklist:**
- [ ] All users have `schoolId` field in Firestore
- [ ] All users' `schoolId` matches admin's `schoolId`
- [ ] Console shows "Found X users" (X > 0)
- [ ] Console shows "Created X notifications"
- [ ] `notifications` collection has new documents after posting
- [ ] Manual test notification appears for users
- [ ] Users are logged in when checking notifications
- [ ] Bell icon component is rendered on page
