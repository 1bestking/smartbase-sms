# Fix Permissions Error - Step by Step

## Current Issue
`useClasses.ts:57 Error fetching classes: FirebaseError: Missing or insufficient permissions.`

This is happening because your current session doesn't have the custom claims (`schoolId` and `role`) needed for Firestore security rules.

## Why This Happens
1. You were logged in **before** the backend was updated
2. Your Firebase Auth token was cached without custom claims
3. The token needs to be refreshed to get the new claims

## Solution: Force Logout and Re-login

### Option 1: Use the Force Logout Tool (Recommended)

1. **Open the force logout page:**
   - Open `force-logout.html` in your browser
   - Click "Force Logout & Clear Data"
   - Wait for the success message

2. **Go back to your app:**
   - Navigate to your school management app
   - You should be at the login page

3. **Log in again:**
   - Enter your credentials
   - Click "Sign In"

4. **Check the browser console:**
   - Open DevTools (F12)
   - Look for these logs:
     ```
     ✅ Token refreshed with custom claims
     🔐 Firebase Auth Custom Claims: { role: 'admin', schoolId: 'wEuNSEqRVFRWUxamD7iM' }
     ```

### Option 2: Manual Browser Logout

1. **In your app's browser tab:**
   - Open browser DevTools (F12)
   - Go to Console tab
   - Run this code:
     ```javascript
     localStorage.clear();
     sessionStorage.clear();
     location.reload();
     ```

2. **Or use the logout button in your app:**
   - Click your profile/avatar
   - Click "Logout" or "Sign Out"

3. **Clear browser cache:**
   - Press `Ctrl + Shift + Delete`
   - Select "Cached images and files"
   - Click "Clear data"

4. **Log in again**

### Option 3: Backend Is Still Running (Check This First)

If you have a backend server running (Express/Node):

1. **Restart the backend server:**
   ```powershell
   # Stop the current backend (Ctrl+C)
   # Then restart:
   cd backend
   npm start
   ```

2. **Verify the backend has the updated code:**
   - Check `backend/src/services/auth.service.ts` lines 155-160
   - Should have the `setCustomUserClaims` code

## Verification Steps

After logging back in, verify everything works:

### 1. Check Custom Claims
Open browser console and look for:
```
🔐 Firebase Auth Custom Claims: { 
  role: 'admin', 
  schoolId: 'wEuNSEqRVFRWUxamD7iM' 
}
```

**If you don't see this:**
- Custom claims are not being set
- Backend might not be updated
- Backend might not be running

### 2. Check Classes Loading
You should see:
```
useUsers: Starting realtime listener for schoolId: wEuNSEqRVFRWUxamD7iM
useUsers: Received snapshot with 6 documents
```

**No permission errors!**

### 3. Test Student Registration
1. Go to User Management
2. Add a new student with Grade 9
3. Check console for:
   ```
   ✅ Auto-created class: Grade 9 (classId123)
   ✅ Student [Name] assigned to Grade 9
   ```

### 4. Test Teacher Registration
1. Go to User Management
2. Add a new teacher
3. The "Class Assignment" section should now show available classes
4. Select a class and subjects
5. Submit the form

## If Still Getting Permission Errors

### Check 1: Verify Backend is Updated
```powershell
cd backend/src/services
notepad auth.service.ts
```

Look for lines 155-160, should have:
```typescript
// Ensure custom claims are set (for existing users who may not have them)
await admin.auth().setCustomUserClaims(userId, {
  role: userData.role,
  schoolId: userData.schoolId,
  ...(userData.role === 'superAdmin' && { superAdmin: true })
});
```

### Check 2: Verify Firebase Functions are Deployed
```powershell
firebase deploy --only functions:createSchoolUser
```

### Check 3: Check User Document in Firestore
1. Go to Firebase Console
2. Navigate to Firestore Database
3. Open `users` collection
4. Find your user document
5. Verify it has:
   - `role: "admin"`
   - `schoolId: "wEuNSEqRVFRWUxamD7iM"`

### Check 4: Manually Set Custom Claims (Emergency)

If nothing else works, run this script:

1. **Create a file: `set-claims.js`**
```javascript
const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const email = 'YOUR_EMAIL@example.com'; // Replace with your email

async function setClaims() {
  try {
    const user = await admin.auth().getUserByEmail(email);
    
    // Get user data from Firestore
    const userDoc = await admin.firestore().collection('users').doc(user.uid).get();
    const userData = userDoc.data();
    
    // Set custom claims
    await admin.auth().setCustomUserClaims(user.uid, {
      role: userData.role,
      schoolId: userData.schoolId
    });
    
    console.log('✅ Custom claims set successfully!');
    console.log('Claims:', { role: userData.role, schoolId: userData.schoolId });
    console.log('\n⚠️  YOU MUST LOG OUT AND LOG IN AGAIN FOR CHANGES TO TAKE EFFECT');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

setClaims();
```

2. **Run it:**
```powershell
node set-claims.js
```

3. **Log out and log in again**

## Common Mistakes

❌ **Not logging out and back in**
- Custom claims are cached in the token
- Token is valid for 1 hour
- Must log out to get new token

❌ **Backend not updated**
- Make sure you saved the changes to `auth.service.ts`
- Restart the backend server

❌ **Functions not deployed**
- Run `firebase deploy --only functions`
- Check Firebase Console for deployment status

❌ **Using cached/stale code**
- Clear browser cache
- Hard reload: `Ctrl + Shift + R`

## Success Indicators

✅ Console shows custom claims log
✅ No permission errors in console
✅ Classes load successfully
✅ Can create students (classes auto-created)
✅ Can create teachers (can see and assign classes)

## Still Stuck?

If you've tried everything above and still have issues:

1. **Check Firebase Console Logs:**
   - Go to Firebase Console
   - Click "Functions" → "Logs"
   - Look for errors in `createSchoolUser` function

2. **Check Network Tab:**
   - Open DevTools → Network tab
   - Look for failed requests
   - Check response errors

3. **Verify Firestore Rules:**
   - Open Firebase Console → Firestore → Rules
   - Make sure the rules are deployed
   - Rules should have `isSameSchool()` function

4. **Contact Support:**
   - Provide console logs
   - Provide user email
   - Provide schoolId
   - Provide screenshot of error

---

**Quick Summary:**
1. ✅ Functions deployed
2. ⚠️ **You need to log out and log back in**
3. ✅ Check console for custom claims log
4. ✅ Test student/teacher registration
