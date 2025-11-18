# Fix SuperAdmin Permissions

## Problem
You're seeing "Missing or insufficient permissions" errors because:
1. The Firestore collections (`branding`, `issues`, `metrics`, `threats`, `securityConfig`, `failedLogins`, `apiKeys`, etc.) didn't have security rules defined
2. Your user may not have the `superAdmin` custom claim properly set

## Solution Applied

### 1. ✅ Firestore Rules Updated
I've added security rules for all super admin collections and deployed them to Firebase. These collections are now accessible only to users with `superAdmin: true` custom claim:

- `branding` - Platform branding (read by all, write by superAdmin)
- `issues` - Issue tracking (superAdmin only)
- `metrics` - Platform metrics (superAdmin only)
- `threats` - Security threats (superAdmin only)
- `securityConfig` - Security configuration (superAdmin only)
- `failedLogins` - Failed login attempts (superAdmin only)
- `stats` - Platform statistics (superAdmin only)
- `apiKeys` - API keys (superAdmin only)
- `securityStats` - Security statistics (superAdmin only)

### 2. Set SuperAdmin Custom Claim

You need to ensure your user has the `superAdmin` custom claim. Here are three options:

#### Option A: Using Firebase Console (Easiest)
1. Go to https://console.firebase.google.com/project/smartbase-68d40/authentication/users
2. Find your user (`cu0MbZOUKCZrbCOdFKRuARYWF0L2`)
3. Click on the user
4. In the "Custom claims" section, add:
   ```json
   {
     "superAdmin": true,
     "role": "superAdmin"
   }
   ```

#### Option B: Using Firebase Functions
1. Deploy the cloud function that sets superAdmin claims:
   ```bash
   firebase deploy --only functions:setSuperAdminClaims
   ```

2. Call it from your app or Firebase Console

#### Option C: Using Node Script (If you have serviceAccountKey.json)
1. Download your service account key from Firebase Console:
   - Go to Project Settings > Service Accounts
   - Click "Generate New Private Key"
   - Save as `serviceAccountKey.json` in project root

2. Run the existing script:
   ```bash
   node set-my-claims.js
   ```

### 3. Create Missing Index

The error log shows you need a composite index for `audit_logs`:
```
Error fetching stats: The query requires an index
```

**To fix:**
1. Click this link (from your console error):
   https://console.firebase.google.com/v1/r/project/smartbase-68d40/firestore/indexes?create_composite=ClJwcm9qZWN0cy9zbWFydGJhc2UtNjhkNDAvZGF0YWJhc2VzLyhkZWZhdWx0KS9jb2xsZWN0aW9uR3JvdXBzL2F1ZGl0X2xvZ3MvaW5kZXhlcy9fEAEaDgoKYWN0aW9uVHlwZRABGg0KCXRpbWVzdGFtcBABGgwKCF9fbmFtZV9fEAE

2. Click "Create Index"
3. Wait for it to build (usually takes a few minutes)

### 4. Final Steps

After setting the custom claim:

1. **Sign out completely** from your application
2. **Clear browser cache and localStorage** (or use incognito/private browsing)
3. **Sign back in**
4. Check the console - you should see:
   ```
   🔐 Firebase Auth Custom Claims: { superAdmin: true, role: "superAdmin" }
   ```

### 5. Verify It's Working

After signing back in, open the browser console and run:
```javascript
firebase.auth().currentUser.getIdTokenResult().then(token => {
  console.log('Custom Claims:', token.claims);
});
```

You should see:
```json
{
  "superAdmin": true,
  "role": "superAdmin",
  ...other claims
}
```

## Emergency Access API Errors

The errors for:
```
localhost:5000/api/superadmin/analytics/platform-metrics
localhost:5000/api/superadmin/emergency-access/list
```

These are trying to connect to your **backend API** which appears to not be running. These are separate from Firestore and require:

1. Start your backend server:
   ```bash
   cd backend
   npm start
   # or
   npm run dev
   ```

2. Or update your frontend to not make these API calls if backend is not needed

## Testing

After completing the above steps, refresh your page and check:

1. ✅ No "Missing or insufficient permissions" errors for Firestore collections
2. ✅ Branding loads successfully
3. ✅ Security dashboard shows data
4. ✅ All super admin features accessible

If you still see permission errors, check the browser console for the specific custom claims being used.
