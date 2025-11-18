# 🚨 IMMEDIATE FIX - Run This in Your Browser Console

## Step 1: Check Your Current Claims

Open your app in the browser, press **F12** to open DevTools, go to the **Console** tab, and run:

```javascript
firebase.auth().currentUser.getIdTokenResult().then(result => {
  console.log('=== YOUR CURRENT CUSTOM CLAIMS ===');
  console.log('Role:', result.claims.role);
  console.log('School ID:', result.claims.schoolId);
  console.log('Super Admin:', result.claims.superAdmin);
  console.log('===================================');
  
  if (!result.claims.schoolId) {
    console.error('❌ PROBLEM: schoolId claim is MISSING!');
    console.log('This is why you\'re getting permission errors.');
  } else {
    console.log('✅ Claims look good!');
  }
});
```

---

## Step 2: If `schoolId` is Missing, Run This

```javascript
// Import Firebase modules
import { getFunctions, httpsCallable } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-functions.js';

// Get functions instance (adjust if your app uses different Firebase setup)
const functions = getFunctions();

// Call the ensureCustomClaims function
const ensureCustomClaims = httpsCallable(functions, 'ensureCustomClaims');

ensureCustomClaims({})
  .then(result => {
    console.log('✅ Custom claims set!', result.data);
    
    // Force token refresh
    return firebase.auth().currentUser.getIdToken(true);
  })
  .then(() => {
    console.log('✅ Token refreshed!');
    
    // Verify claims
    return firebase.auth().currentUser.getIdTokenResult();
  })
  .then(tokenResult => {
    console.log('=== UPDATED CLAIMS ===');
    console.log('Role:', tokenResult.claims.role);
    console.log('School ID:', tokenResult.claims.schoolId);
    console.log('======================');
    console.log('\n✅ SUCCESS! Refresh the page (Ctrl+R) and errors should be gone!');
  })
  .catch(error => {
    console.error('❌ Error:', error);
    console.log('Error code:', error.code);
    console.log('Error message:', error.message);
  });
```

---

## Step 3: Alternative - Use the Fix Tool

If the above doesn't work (import errors), **open `fix-claims-now.html`** in a new browser tab:

1. Sign in with your credentials
2. Click "🔧 Set My Custom Claims"
3. Wait for success message
4. Go back to your app and refresh

---

## Step 4: Nuclear Option - Manual Database Fix

If nothing else works, we need to manually set claims using Firebase Admin SDK.

### Check Your User Document in Firestore:

1. Go to [Firebase Console](https://console.firebase.google.com/project/smartbase-68d40/firestore)
2. Navigate to the `users` collection
3. Find your user document (search by your email)
4. Verify it has these fields:
   - `role`: "admin" (or your role)
   - `schoolId`: "wEuNSEqRVFRWUxamD7iM" (or your school ID)

If these fields are missing or wrong, **that's your problem**.

---

## Why This Is Happening

Your Firebase Auth ID token is missing the `schoolId` custom claim. This happens when:

1. ❌ User was created before custom claims logic was added
2. ❌ User hasn't logged out/in since claims were set
3. ❌ The `ensureCustomClaims` function isn't being called during login
4. ❌ Token is cached and hasn't been refreshed

---

## Expected Output After Fix

After running Step 2 or using the fix tool, you should see:

```
=== UPDATED CLAIMS ===
Role: admin
School ID: wEuNSEqRVFRWUxamD7iM
======================

✅ SUCCESS! Refresh the page (Ctrl+R) and errors should be gone!
```

Then when you refresh your app:
- ✅ No more "Missing or insufficient permissions" errors
- ✅ Classes load successfully
- ✅ Teacher assignment works
- ✅ Student registration works

---

## If You Still Get Errors

Run this diagnostic in console:

```javascript
// Check everything
Promise.all([
  firebase.auth().currentUser.getIdTokenResult(),
  firebase.firestore().collection('users').doc(firebase.auth().currentUser.uid).get()
]).then(([tokenResult, userDoc]) => {
  console.log('=== DIAGNOSTIC REPORT ===');
  console.log('\n1. Auth Token Claims:');
  console.log('   Role:', tokenResult.claims.role);
  console.log('   School ID:', tokenResult.claims.schoolId);
  
  console.log('\n2. Firestore User Document:');
  const userData = userDoc.data();
  console.log('   Role:', userData.role);
  console.log('   School ID:', userData.schoolId);
  
  console.log('\n3. Mismatches:');
  if (tokenResult.claims.role !== userData.role) {
    console.error('   ❌ Role mismatch!');
  }
  if (tokenResult.claims.schoolId !== userData.schoolId) {
    console.error('   ❌ School ID mismatch!');
  }
  if (!tokenResult.claims.schoolId) {
    console.error('   ❌ School ID claim is MISSING in token!');
  }
  
  console.log('\n======================');
});
```

Send me the output from this diagnostic.

---

**TLDR: Open your app, press F12, run Step 1 to check claims, then run Step 2 to fix them.**
