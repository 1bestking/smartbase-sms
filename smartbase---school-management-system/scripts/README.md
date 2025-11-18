# 🔧 Firebase Notification System Fix Scripts

## Setup

### 1. Install Firebase Admin SDK

```powershell
cd C:\Users\DELL\Downloads\smartbase---school-management-system
npm install firebase-admin --save-dev
```

### 2. Get Firebase Service Account Key

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Click the gear icon ⚙️ → **Project settings**
4. Go to **Service accounts** tab
5. Click **Generate new private key**
6. Save the JSON file as `serviceAccountKey.json` in the root of your project

⚠️ **IMPORTANT**: Add `serviceAccountKey.json` to `.gitignore` - NEVER commit this file!

```powershell
echo "serviceAccountKey.json" >> .gitignore
```

### 3. Run Diagnostic Script

This will check your database and identify the problem:

```powershell
node scripts/diagnose-notifications.js
```

### 4. Run Fix Script

This will automatically assign schoolIds to all users:

```powershell
node scripts/fix-schoolids.js
```

---

## What These Scripts Do

### `diagnose-notifications.js`
- ✅ Checks all users in database
- ✅ Lists users by role
- ✅ Identifies users missing schoolId
- ✅ Checks if schoolIds match between admin and other users
- ✅ Verifies notifications and announcements collections exist
- ✅ Provides clear recommendations

### `fix-schoolids.js`
- ✅ Finds or creates a default schoolId
- ✅ Assigns schoolId to all users without one
- ✅ Uses batch updates for performance
- ✅ Verifies all updates completed successfully
- ✅ Shows summary of users by role

---

## Expected Output

### After running `diagnose-notifications.js`:

```
🔍 Starting Firebase Notification System Diagnosis...

📊 Step 1: Checking all users in database...
✅ Total users in database: 15

👥 Users by role:
   admin: 1
   student: 8
   teacher: 4
   parent: 2

🏫 Unique schoolIds found: 0
⚠️  WARNING: 15 users without schoolId

📋 RECOMMENDATIONS:

1. ❌ Fix missing schoolIds
   Run: node scripts/fix-schoolids.js
```

### After running `fix-schoolids.js`:

```
🔧 Starting SchoolId Fix Script...

📊 Fetching all users...
✅ Found 15 users

📊 Found 1 admin user(s)

✅ Creating new schoolId from first admin: school-abc123

🔧 Updating users...

   📝 Updating John Doe (admin) -> schoolId: school-abc123
   📝 Updating Jane Student (student) -> schoolId: school-abc123
   ...

📤 Committing 15 updates to Firebase...
✅ Successfully updated all users!

📊 Users by role in this school:
   admin: 1
   student: 8
   teacher: 4
   parent: 2

✅ Fix complete! Your notification system should now work.
```

---

## After Running Scripts

1. **Refresh your admin dashboard** in the browser
2. **Post a test announcement**
3. **Check console logs** - you should now see:
   ```
   [NotificationService] Found 8 users with role: student
   [NotificationService] Found 4 users with role: teacher
   [NotificationService] Total unique users found: 14
   [NotificationService] Creating notifications for 14 users
   ```
4. **Check user accounts** - they should receive notifications!

---

## Troubleshooting

### Error: "Cannot find module '../serviceAccountKey.json'"
- You haven't downloaded the service account key yet
- Follow step 2 above to get it from Firebase Console

### Error: "Permission denied"
- Your service account key might be invalid
- Download a new one from Firebase Console

### Error: "Collection 'users' does not exist"
- Your Firebase database is empty or using different collection names
- Check Firebase Console to see your actual collection names

### Script runs but notifications still don't work
1. Check browser console for errors
2. Verify users are logged in
3. Check if bell icon component is rendered
4. Try manually creating a notification in Firebase Console (see NOTIFICATION_DEBUG_GUIDE.md)

---

## Quick Test Command

Run both scripts in sequence:

```powershell
node scripts/diagnose-notifications.js && node scripts/fix-schoolids.js
```

---

## Need Help?

If scripts don't work, check:
1. Is Node.js installed? Run: `node --version`
2. Is firebase-admin installed? Check `node_modules/firebase-admin`
3. Is serviceAccountKey.json in the root folder?
4. Does the service account have Firestore permissions?

Contact support with the full error message if issues persist.
