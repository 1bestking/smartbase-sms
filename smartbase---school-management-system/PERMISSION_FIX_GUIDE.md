# 🔧 Permission Error Fix Guide

## ✅ Step 1: Updated Firestore Rules (Already Done!)

The Firestore rules have been updated to allow SuperAdmin full access to all collections.

**Deployed:** ✅ Complete

---

## 🔑 Step 2: Set User Role to SuperAdmin

The permission errors occur because users need the `superAdmin` custom claim in Firebase Authentication.

### Option A: Using Firebase Console (Easiest)

1. **Go to Firebase Console:**
   - Visit: https://console.firebase.google.com/project/smartbase-68d40/authentication/users

2. **Create or Select a User:**
   - Create a new user or select an existing one
   - Note the user's email

3. **Set Custom Claims via Cloud Functions:**
   
   You need to deploy a Cloud Function to set custom claims. Here's how:

   **Create the function in `functions/src/index.ts`:**
   
   ```typescript
   // Add this to your functions/src/index.ts
   export const setUserRole = functions.https.onCall(async (data, context) => {
     // Only allow if caller is already a superAdmin
     if (context.auth?.token.role !== 'superAdmin') {
       throw new functions.https.HttpsError('permission-denied', 'Only super admins can set roles');
     }
     
     const { uid, role, schoolId } = data;
     
     await admin.auth().setCustomUserClaims(uid, {
       role: role,
       schoolId: schoolId || null
     });
     
     return { success: true };
   });
   ```

### Option B: Manual Setup (Temporary - For First SuperAdmin)

For the very first SuperAdmin, you need to:

1. **Download Service Account Key:**
   - Go to: https://console.firebase.google.com/project/smartbase-68d40/settings/serviceaccounts/adminsdk
   - Click "Generate new private key"
   - Save as `serviceAccountKey.json` in project root
   - ⚠️ **NEVER commit this file to git!**

2. **Run the Setup Script:**
   ```bash
   node scripts/set-super-admin.js YOUR_EMAIL@example.com
   ```

3. **Log Out and Log Back In:**
   - The user must log out and log back in for the claims to take effect
   - Clear browser cache if needed

---

## 🧪 Step 3: Test SuperAdmin Access

1. **Create a Test User:**
   - Go to Firebase Console Authentication
   - Add a new user with email/password
   - Use the script to set them as superAdmin

2. **Log In:**
   - Visit: https://smartbase-68d40.web.app
   - Log in with the superAdmin account

3. **Test Permissions:**
   - Go to SuperAdmin Dashboard
   - Try creating a school
   - Should work without "permission denied" errors!

---

## 🔒 Quick Fix for Development

If you just want to test quickly, you can temporarily open permissions:

**⚠️ WARNING: Only for development/testing! Never use in production!**

Add this to your `firestore.rules` (temporary):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // TEMPORARY - Allow all authenticated users to read/write everything
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

Then deploy:
```bash
firebase deploy --only firestore:rules
```

**Remember to revert this before going to production!**

---

## 📝 Current Status

- ✅ Firestore rules updated with SuperAdmin permissions
- ✅ Audit logs collection rules added
- ✅ Users collection allows SuperAdmin full access
- ✅ Schools collection allows SuperAdmin full access
- ⏳ Need to set user custom claims (see above)

---

## 🐛 Other Errors to Fix

### 1. Missing Key Props (React Warning)
**File:** `EnhancedStudentDashboard.tsx`

Find all `.map()` calls and ensure each has a unique `key` prop:
```tsx
{items.map(item => (
  <div key={item.id}>{item.name}</div>
))}
```

### 2. Invalid SVG viewBox
**Issue:** Some SVG icon has incomplete viewBox attribute

**Fix:** Find the SVG with `viewBox="0 0 24"` and change to `viewBox="0 0 24 24"`

### 3. Tailwind CDN Warning
**Not Critical:** The CDN works fine for development

**To Fix (Optional):**
Install Tailwind properly:
```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

---

## 🎯 Next Steps

1. Set up your first SuperAdmin user using one of the methods above
2. Log in and test the SuperAdmin dashboard
3. Create schools and test real-time functionality
4. If you see "permission denied", check:
   - User has `role: 'superAdmin'` custom claim
   - User has logged out and back in
   - Browser cache is cleared

---

## 📞 Need Help?

If you're still seeing permission errors:

1. Check Firebase Console → Authentication → Users → Click on user → Custom Claims tab
2. Should see: `{role: "superAdmin", schoolId: null}`
3. If not, rerun the setup script
4. Clear browser cache and log out/in again

---

**Updated:** October 18, 2025  
**Status:** Rules deployed, waiting for user role setup
