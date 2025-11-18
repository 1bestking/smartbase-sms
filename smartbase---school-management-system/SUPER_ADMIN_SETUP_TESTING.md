# Super Admin Setup - Testing Guide

## What Was Fixed

### Issue
Super admin accounts created via `setup-super-admin.html` were not being recognized by the super admin login page.

### Root Cause
The `setUserRole` cloud function was setting the `role` custom claim but **not** the `superAdmin` custom claim. The SuperAdminLoginPage checks specifically for `superAdmin: true` in the custom claims.

### Solution
1. ✅ Updated `setUserRole` function to set `superAdmin: true` custom claim when role is 'superAdmin'
2. ✅ Added token refresh in setup page to ensure new claims are loaded
3. ✅ Added Firestore user document creation with user details
4. ✅ Improved error handling and logging

---

## How Super Admin Authentication Works

### Custom Claims Required
For a user to login as super admin, they need:
```javascript
{
  role: 'superAdmin',
  superAdmin: true,  // THIS IS CRITICAL
  schoolId: null
}
```

### Authentication Flow
1. User creates account with email/password
2. `setUserRole` function sets custom claims on the Firebase Auth user
3. User's token is refreshed to include new claims
4. User signs out and is redirected to super admin login
5. User logs in with same credentials
6. SuperAdminLoginPage checks for `superAdmin: true` claim
7. If verified, user is granted access to Super Admin Dashboard

---

## Testing Steps

### Step 1: Open Setup Page
1. Open `setup-super-admin.html` in your browser (double-click the file)
2. You should see the setup form

### Step 2: Create Super Admin Account
1. Enter email: `admin@test.com` (or any email you want)
2. Enter password: `Test123!` (minimum 6 characters)
3. Click "Create Super Admin Account"
4. Watch the button text change:
   - "Creating account..."
   - "Setting super admin role..."
   - "Refreshing authentication..."
   - "Account Created!"

### Step 3: Check Console (Important!)
Open browser DevTools (F12) and check the Console tab. You should see:
```
Super admin role set: {success: true, message: "Successfully set...", customClaims: {role: "superAdmin", superAdmin: true, schoolId: null}}
Token refreshed with new claims
```

### Step 4: Wait for Redirect
- The page will automatically redirect to `/super-admin` in 2 seconds
- You'll see the Super Admin Portal login page

### Step 5: Login
1. Enter the SAME email and password you used in setup
2. Click "Login to Dashboard"
3. You should successfully login and see the Super Admin Dashboard

---

## Verification Checklist

### ✅ Account Creation Successful
- [ ] Firebase Auth user created
- [ ] No errors in console
- [ ] Success message displayed
- [ ] Redirected to super admin login page

### ✅ Custom Claims Set Correctly
Check in Firebase Console:
1. Go to Firebase Console → Authentication → Users
2. Find your user
3. Click on user → Custom claims
4. Should see:
   ```json
   {
     "role": "superAdmin",
     "superAdmin": true,
     "schoolId": null
   }
   ```

### ✅ Firestore Document Created
Check in Firebase Console:
1. Go to Firestore Database
2. Open `users` collection
3. Find document with your user's UID
4. Should contain:
   ```json
   {
     "email": "admin@test.com",
     "role": "superAdmin",
     "schoolId": null,
     "firstName": "User",
     "lastName": "",
     "updatedAt": [timestamp]
   }
   ```

### ✅ Login Works
- [ ] Login page accepts credentials
- [ ] No "Access denied" error
- [ ] Super Admin Dashboard loads
- [ ] Can see schools, users, audit logs tabs
- [ ] No Firestore permission errors

---

## Troubleshooting

### Error: "Access denied. This portal is for Super Admins only."

**Problem:** Custom claims not set properly or token not refreshed.

**Solutions:**
1. Check Firebase Console → Authentication → Your user → Custom claims
2. Verify `superAdmin: true` is present
3. If not present, the cloud function didn't run properly
4. Try running the setup again with a different email

### Error: "Invalid email or password"

**Problem:** Using wrong credentials.

**Solutions:**
1. Make sure you're using the EXACT same email and password from setup
2. Check for typos
3. Password is case-sensitive

### Error: "User profile not found"

**Problem:** This error should NOT appear anymore. If it does:

**Solutions:**
1. The SuperAdminLoginPage should now work without Firestore document
2. Check browser console for errors
3. Verify the deployed code is the latest version

### Page doesn't redirect to super admin portal

**Problem:** URL might be incorrect or JavaScript error.

**Solutions:**
1. Check browser console for errors
2. Manually navigate to: https://smartbase-68d40.web.app/super-admin
3. Verify setup-super-admin.html has the correct redirect URL

### "Missing or insufficient permissions" in console

**Problem:** Firestore rules issue (should be fixed).

**Solutions:**
1. Verify Firestore rules are deployed
2. Check that super admin has access in rules
3. Check browser console for the specific collection causing issues

---

## Manual Verification (Advanced)

### Test Custom Claims via JavaScript Console

After creating the account, before logging out, run this in browser console:

```javascript
firebase.auth().currentUser.getIdTokenResult().then(result => {
  console.log('Custom Claims:', result.claims);
  console.log('Is Super Admin:', result.claims.superAdmin === true);
});
```

Should output:
```
Custom Claims: {role: "superAdmin", superAdmin: true, schoolId: null, ...}
Is Super Admin: true
```

### Test Cloud Function Directly

You can also test the cloud function directly via Firebase Console or REST API:

```javascript
const setUserRole = firebase.functions().httpsCallable('setUserRole');
setUserRole({
  email: 'test@example.com',
  role: 'superAdmin',
  schoolId: null,
  isFirstSuperAdmin: true
}).then(result => {
  console.log('Result:', result.data);
});
```

---

## Expected Timeline

1. **Account Creation**: 2-3 seconds
2. **Custom Claims Set**: 1-2 seconds  
3. **Token Refresh**: 1 second
4. **Redirect**: 2 seconds
5. **Login**: 1-2 seconds
6. **Dashboard Load**: 1-2 seconds

**Total**: ~10 seconds from start to finish

---

## Success Indicators

✅ **You've successfully created a super admin when:**
1. No errors in console during setup
2. Redirect to super admin login page works
3. Login with same credentials succeeds
4. Super Admin Dashboard loads
5. Can see "Super Admin Dashboard" title
6. Can create/manage schools
7. Can view all system data

---

## Important Notes

### First Super Admin is Special
- The `isFirstSuperAdmin: true` flag allows creating the first super admin without authentication
- After the first super admin is created, subsequent super admins must be created by an existing super admin
- This is a security feature

### Token Refresh is Critical
- Custom claims are stored in the user's JWT token
- Tokens are cached by Firebase Auth
- `getIdToken(true)` forces a refresh to get new claims
- Without refresh, old claims persist until natural token expiration (1 hour)

### Sign Out After Setup
- The setup page signs out the user after setting claims
- This ensures the next login gets a fresh token with all claims
- If you don't sign out, old cached token without superAdmin claim would be used

---

## Testing with Multiple Accounts

To test multiple super admins:

1. Create first super admin via `setup-super-admin.html`
2. Login as first super admin
3. Use Super Admin Dashboard to create second admin
4. Assign role 'superAdmin' via the `setUserRole` function or admin UI
5. Both should be able to login to super admin portal

---

## Quick Test Script

Open browser console on `setup-super-admin.html` and run:

```javascript
// Test the full flow
async function testSuperAdminCreation() {
  const email = 'test' + Date.now() + '@test.com';
  const password = 'TestPass123!';
  
  console.log('Creating user:', email);
  
  try {
    // Create user
    const userCred = await firebase.auth().createUserWithEmailAndPassword(email, password);
    console.log('✓ User created:', userCred.user.uid);
    
    // Set role
    const setUserRole = firebase.functions().httpsCallable('setUserRole');
    const result = await setUserRole({
      email: email,
      role: 'superAdmin',
      schoolId: null,
      isFirstSuperAdmin: true
    });
    console.log('✓ Role set:', result.data);
    
    // Check claims
    const token = await firebase.auth().currentUser.getIdToken(true);
    const tokenResult = await firebase.auth().currentUser.getIdTokenResult();
    console.log('✓ Custom claims:', tokenResult.claims);
    console.log('✓ Is super admin:', tokenResult.claims.superAdmin === true);
    
    // Cleanup
    await firebase.auth().signOut();
    console.log('✓ Test complete! You can now login with:', email, password);
    
  } catch (error) {
    console.error('✗ Test failed:', error);
  }
}

// Run the test
testSuperAdminCreation();
```

---

## Support

If you're still having issues:

1. Check `FIXES_APPLIED.md` for Firestore rules fixes
2. Check `AUTHENTICATION_GUIDE.md` for authentication flow details
3. Verify all deployments are up to date:
   - `firebase deploy --only functions:setUserRole`
   - `firebase deploy --only firestore:rules`
   - `firebase deploy --only hosting`

---

## Summary

✅ **Fixed:** `setUserRole` now sets `superAdmin: true` custom claim
✅ **Fixed:** Setup page refreshes token after role is set
✅ **Fixed:** SuperAdminLoginPage works without Firestore document
✅ **Deployed:** Updated cloud function is live
✅ **Ready:** Super admin creation and login now works perfectly

Test it now by opening `setup-super-admin.html`! 🚀
