# Firestore Permissions Error Fix

## Problem
Users were experiencing "Missing or insufficient permissions" errors when trying to access classes and other school-related data in Firestore.

## Root Cause
The Firestore security rules check for custom claims (`request.auth.token.schoolId` and `request.auth.token.role`) in the user's Firebase Auth ID token. However, these custom claims weren't being properly set or refreshed during login, causing permission denials.

## Solution

### 1. Backend Changes (auth.service.ts)
**Modified:** `backend/src/services/auth.service.ts` (lines 155-160)

During login, we now ensure custom claims are set on the Firebase Auth user:

```typescript
// Ensure custom claims are set (for existing users who may not have them)
await admin.auth().setCustomUserClaims(userId, {
  role: userData.role,
  schoolId: userData.schoolId,
  ...(userData.role === 'superAdmin' && { superAdmin: true })
});
```

This guarantees that every time a user logs in, their Firebase Auth token will have the necessary claims.

### 2. Frontend Changes (AuthContext.tsx)
**Modified:** `src/context/AuthContext.tsx` (lines 85-93)

After successful login, we force a token refresh to load the updated custom claims:

```typescript
// Import auth from firebase config to refresh token and get custom claims
const { auth: firebaseAuth } = await import('../config/firebase');
const currentUser = firebaseAuth.currentUser;

if (currentUser) {
  // Force refresh ID token to get updated custom claims (role, schoolId)
  await currentUser.getIdToken(true);
  console.log('✅ Token refreshed with custom claims');
}
```

### 3. Debug Logging (firebase.ts)
**Modified:** `src/config/firebase.ts` (lines 42-56)

Added debug logging to verify custom claims are properly set:

```typescript
auth.onAuthStateChanged(async (user) => {
  if (user) {
    try {
      const tokenResult = await user.getIdTokenResult();
      console.log('🔐 Firebase Auth Custom Claims:', {
        role: tokenResult.claims.role,
        schoolId: tokenResult.claims.schoolId,
        superAdmin: tokenResult.claims.superAdmin
      });
    } catch (error) {
      console.error('❌ Error getting custom claims:', error);
    }
  }
});
```

## How It Works

### Authentication Flow
1. User logs in via backend (`/api/auth/login`)
2. Backend verifies credentials
3. Backend sets/updates custom claims on Firebase Auth user
4. Frontend receives successful login response
5. Frontend forces token refresh with `getIdToken(true)`
6. Firebase Auth token now includes `role` and `schoolId` claims
7. Firestore queries succeed because security rules can access `request.auth.token.schoolId`

### Custom Claims Structure
```json
{
  "role": "admin|teacher|student|parent|regOperator|staff",
  "schoolId": "wEuNSEqRVFRWUxamD7iM",
  "superAdmin": true  // Only for super admins
}
```

## Testing

### 1. Test Custom Claims
Open `test-custom-claims.html` in a browser after logging in to see your custom claims.

### 2. Check Console Logs
After login, you should see:
```
✅ Token refreshed with custom claims
🔐 Firebase Auth Custom Claims: { role: 'admin', schoolId: 'wEuNSEqRVFRWUxamD7iM' }
```

### 3. Verify Firestore Access
Classes and other school data should now load without permission errors.

## Migration for Existing Users

If you have existing users who don't have custom claims set, run the migration script:

```bash
cd backend
npx ts-node scripts/migrateExistingUsers.ts
```

This will:
- Check all users in Firestore
- Ensure they exist in Firebase Auth
- Set custom claims for each user
- Report any errors

## Firestore Security Rules

The security rules rely on these custom claims:

```javascript
// Get user's schoolId from custom claims
function getUserSchoolId() {
  return request.auth.token.schoolId;
}

// Check if user belongs to the same school
function isSameSchool(schoolId) {
  return isAuthenticated() && getUserSchoolId() == schoolId;
}

// Classes collection example
match /schools/{schoolId}/classes/{classId} {
  allow read, list: if isAuthenticated() && isSameSchool(schoolId);
}
```

## Troubleshooting

### Issue: Still getting permission errors
**Solution:** 
1. Log out completely
2. Clear browser cache and local storage
3. Log back in
4. Check console for custom claims log

### Issue: Custom claims showing as undefined
**Solution:**
1. Verify user document in Firestore has `role` and `schoolId` fields
2. Run migration script: `npx ts-node scripts/migrateExistingUsers.ts`
3. Ensure backend is running and deployed

### Issue: Token not refreshing
**Solution:**
1. Check network tab for successful login request
2. Verify Firebase Auth configuration
3. Check browser console for JavaScript errors

## Related Files

- `backend/src/services/auth.service.ts` - Backend login logic
- `src/context/AuthContext.tsx` - Frontend auth context
- `src/config/firebase.ts` - Firebase configuration
- `firestore.rules` - Security rules
- `backend/scripts/migrateExistingUsers.ts` - Migration script
- `test-custom-claims.html` - Testing tool

## Next Steps

After deploying these changes:

1. ✅ Redeploy backend with updated `auth.service.ts`
2. ✅ Rebuild and redeploy frontend
3. ✅ Run migration script if needed
4. ✅ Test login and data access
5. ✅ Monitor console logs for custom claims

## Notes

- Custom claims are cached in the ID token (valid for 1 hour)
- Token is automatically refreshed by Firebase SDK when expired
- Forcing refresh with `getIdToken(true)` immediately loads new claims
- Logging out and logging back in will also refresh the token
