# 🔧 COMPLETE FIX - Classes Not Showing

## Current Problem
Teacher assignment section shows "No classes found" because the Firestore query for classes is failing with permission errors.

## Root Cause
You're logged in, but your Firebase Auth token doesn't have the `schoolId` custom claim, causing Firestore security rules to deny access to classes.

## IMMEDIATE SOLUTION

### Step 1: Check Who You're Logged In As

In your browser console (F12), run:

```javascript
firebase.auth().currentUser.getIdTokenResult().then(result => {
  console.log('=== LOGGED IN USER ===');
  console.log('Email:', firebase.auth().currentUser.email);
  console.log('UID:', firebase.auth().currentUser.uid);
  console.log('\n=== CUSTOM CLAIMS ===');
  console.log('Role:', result.claims.role);
  console.log('School ID:', result.claims.schoolId);
  console.log('Super Admin:', result.claims.superAdmin);
  
  if (!result.claims.schoolId) {
    console.error('\n❌ PROBLEM: schoolId claim is MISSING!');
    console.log('This is why classes are not loading.');
  } else {
    console.log('\n✅ Claims look correct!');
  }
});
```

### Step 2A: If schoolId is Missing

Run this to fix it:

```javascript
import('https://www.gstatic.com/firebasejs/10.7.1/firebase-functions.js').then(({ getFunctions, httpsCallable }) => {
  const functions = getFunctions();
  const ensureCustomClaims = httpsCallable(functions, 'ensureCustomClaims');
  
  return ensureCustomClaims({});
}).then(result => {
  console.log('✅ Claims set:', result.data);
  return firebase.auth().currentUser.getIdToken(true);
}).then(() => {
  console.log('✅ Token refreshed!');
  console.log('Now refresh the page (Ctrl+R)');
}).catch(error => {
  console.error('❌ Error:', error);
});
```

### Step 2B: If You Can't Run The Above

1. Open `fix-claims-now.html` in browser
2. Sign in with your credentials
3. Click "Set My Custom Claims"
4. Go back to your app
5. Refresh the page

## Why This Happens

You're using **TWO different authentication systems**:

1. **PublicLandingPage** → Uses Firebase Auth directly
2. **AuthContext** → Uses REST API backend

When you log in via PublicLandingPage:
- ❌ Firebase Auth doesn't automatically set custom claims
- ❌ The ensureCustomClaims function isn't called
- ❌ Firestore queries fail

## PERMANENT FIX

Update PublicLandingPage to call ensureCustomClaims after login.

###  File: `components/landing/PublicLandingPage.tsx`

Add after line 476 (after sign in):

```typescript
// After successful Firebase Auth sign-in
const userCredential = await signInWithEmailAndPassword(auth, email, password);
const user = userCredential.user;

// CRITICAL: Ensure custom claims are set
try {
  const { getFunctions, httpsCallable } = await import('firebase/functions');
  const functions = getFunctions();
  const ensureCustomClaims = httpsCallable(functions, 'ensureCustomClaims');
  await ensureCustomClaims({});
  
  // Force token refresh
  await user.getIdToken(true);
  console.log('✅ Custom claims set and token refreshed');
} catch (claimsError) {
  console.error('Warning: Could not set custom claims:', claimsError);
  // Continue anyway
}

// Then proceed with existing code...
const idTokenResult = await user.getIdTokenResult();
```

## Testing After Fix

1. **Log out completely**
2. **Clear browser storage:**
   ```javascript
   localStorage.clear();
   sessionStorage.clear();
   location.reload();
   ```
3. **Log in again**
4. **Check console** - Should see "✅ Custom claims set and token refreshed"
5. **Go to User Management** → Add Teacher
6. **Classes should now appear** in the assignment section

## Verification

Run this after logging in:

```javascript
Promise.all([
  firebase.auth().currentUser.getIdTokenResult(),
  firebase.firestore().collection(`schools/${firebase.auth().currentUser.getIdTokenResult().then(r => r.claims.schoolId)}/classes`).get()
]).then(([tokenResult, classesSnapshot]) => {
  console.log('=== VERIFICATION ===');
  console.log('School ID in token:', tokenResult.claims.schoolId);
  console.log('Number of classes:', classesSnapshot.size);
  console.log('Classes:', classesSnapshot.docs.map(d => ({ id: d.id, ...d.data() })));
}).catch(error => {
  console.error('❌ Error:', error.message);
});
```

Expected output:
```
=== VERIFICATION ===
School ID in token: wEuNSEqRVFRWUxamD7iM
Number of classes: 2
Classes: [
  { id: 'abc123', name: 'Grade 8', gradeLevel: 8, ... },
  { id: 'def456', name: 'Grade 9', gradeLevel: 9, ... }
]
```

## If Classes Still Don't Appear

### Check 1: Do classes actually exist?

Go to [Firebase Console](https://console.firebase.google.com/project/smartbase-68d40/firestore/databases/-default-/data/~2Fschools~2FwEuNSEqRVFRWUxamD7iM~2Fclasses)

You should see class documents like:
- `Grade 8`
- `Grade 9`
- etc.

### Check 2: Are classes being created when students register?

When you register a student with Grade 8:
1. Go to Firebase Console → Firestore
2. Navigate to `schools/wEuNSEqRVFRWUxamD7iM/classes`
3. You should see a "Grade 8" document created

If not, the auto-class creation isn't working. Check:
- Functions deployed: `firebase deploy --only functions:createSchoolUser`
- Function logs: Firebase Console → Functions → Logs

### Check 3: Academic year mismatch?

Classes are filtered by academic year. Run:

```javascript
const now = new Date();
const year = now.getFullYear();
const month = now.getMonth();
const academicYear = month >= 7 ? `${year}-${year+1}` : `${year-1}-${year}`;
console.log('Current academic year:', academicYear);
```

Classes must have `academicYear` field matching this value.

## Summary

1. ✅ Custom claims ARE being set (we did this)
2. ❌ But they're not being set during PublicLandingPage login
3. ✅ Solution: Call `ensureCustomClaims` after Firebase Auth login
4. ✅ Or use the fix tool before accessing the app

**Run Step 1 and Step 2 above RIGHT NOW to fix your current session, then implement the permanent fix in PublicLandingPage.tsx**
