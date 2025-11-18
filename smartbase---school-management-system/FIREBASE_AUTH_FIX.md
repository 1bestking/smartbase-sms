# Firebase Authentication Fix

## Problem
The application was experiencing authentication errors because users were only being created in Firestore, not in Firebase Authentication. This caused:

1. **Invalid credential errors** - Users couldn't log in with `signInWithEmailAndPassword`
2. **Missing permissions errors** - Custom claims (role, schoolId) weren't set, causing Firestore security rules to deny access

## Root Cause
The backend services (`userManagement.service.ts`, `auth.service.ts`) were creating user documents in Firestore but not:
- Creating corresponding Firebase Authentication users
- Setting custom claims required by Firestore security rules

## Changes Made

### 1. User Management Service (`backend/src/services/userManagement.service.ts`)
- **createUser()**: Now creates Firebase Auth user and sets custom claims
- **createSchoolAdmin()**: Now creates Firebase Auth user and sets custom claims
- **toggleUserStatus()**: Syncs user disabled status with Firebase Auth
- **resetUserPassword()**: Updates password in both Firestore and Firebase Auth

### 2. Auth Service (`backend/src/services/auth.service.ts`)
- **registerUser()**: Now creates Firebase Auth user and sets custom claims

### 3. Super Admin Script (`backend/scripts/createSuperAdmin.ts`)
- Now creates Firebase Auth user with `superAdmin: true` custom claim

### 4. Migration Script (`backend/scripts/migrateExistingUsers.ts`)
- New script to migrate existing Firestore users to Firebase Auth
- Sets required custom claims for all existing users

## How to Fix Existing Data

### Step 1: Run the Migration Script
Navigate to the backend directory and run:

```bash
cd backend
npx ts-node scripts/migrateExistingUsers.ts
```

This will:
- Find all users in Firestore
- Create corresponding Firebase Authentication users
- Set custom claims (role, schoolId) for each user
- Generate temporary passwords for migrated users

**Important:** Migrated users will receive temporary passwords and must reset them on first login.

### Step 2: Restart Your Backend Server
After migration, restart your backend to use the updated services:

```bash
npm run dev
# or
npm start
```

### Step 3: Test Login
Try logging in with an existing user. The errors should now be resolved:
- ✅ Authentication will succeed
- ✅ Custom claims will be present
- ✅ Firestore access will be granted based on security rules

## For New Deployments

If you're setting up a fresh instance:

1. **Create Super Admin First:**
   ```bash
   cd backend
   npx ts-node scripts/createSuperAdmin.ts
   ```

2. **Start Backend:**
   ```bash
   npm run dev
   ```

3. **Create Users via API:**
   All new users will automatically be created in both Firestore and Firebase Auth with proper custom claims.

## Custom Claims Structure

### Regular Users (students, teachers, parents)
```javascript
{
  role: 'student' | 'teacher' | 'parent' | 'admin' | 'regOperator',
  schoolId: 'school-id-here'
}
```

### Super Admin
```javascript
{
  role: 'super-admin',
  superAdmin: true
}
```

## Testing

To verify the fix works:

1. **Check Firebase Auth Console:**
   - Go to Firebase Console → Authentication
   - Verify users exist with correct emails

2. **Test Login:**
   - Use the login page
   - Should authenticate successfully without "invalid credential" errors

3. **Check Custom Claims:**
   In the browser console after login:
   ```javascript
   firebase.auth().currentUser.getIdTokenResult().then(result => {
     console.log(result.claims);
   });
   ```

4. **Verify Firestore Access:**
   - Classes and other data should load without "Missing or insufficient permissions" errors

## Troubleshooting

### "Invalid credential" error persists
- Run the migration script again
- Check if user exists in Firebase Auth console
- Verify email is correct

### "Missing or insufficient permissions"
- Check custom claims are set: `firebase.auth().currentUser.getIdTokenResult()`
- Verify Firestore security rules match the schoolId claim
- User may need to log out and log back in for claims to refresh

### Migration script fails
- Check Firebase Admin SDK credentials
- Ensure you have proper permissions
- Review error messages in console output

## Security Notes

1. **Temporary Passwords:** Migrated users get random temporary passwords. They must reset on first login.
2. **Custom Claims:** These are server-side only and cannot be modified by clients.
3. **Firestore Rules:** Security is enforced by checking custom claims in Firestore rules.
4. **Password Sync:** Passwords are stored as bcrypt hashes in Firestore and plaintext in Firebase Auth (handled securely by Firebase).

## Future Considerations

- Consider removing bcrypt password storage from Firestore (rely solely on Firebase Auth)
- Implement password reset flow for migrated users
- Add email notifications for migrated users about password reset
- Consider using Firebase Auth triggers to automatically sync user data
