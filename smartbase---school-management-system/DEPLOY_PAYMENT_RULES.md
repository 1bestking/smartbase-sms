# Deploy Payment System Firebase Security Rules

## Issue
Students are getting "Missing or insufficient permissions" error when trying to view their payments because the Firebase Security Rules don't allow them to read from the `payments` collection.

## Solution
You need to add the payment rules to your Firebase Firestore Security Rules.

## Steps to Deploy

### Option 1: Add to Existing Rules (Recommended)

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **smartbase-68d40**
3. Navigate to **Firestore Database** → **Rules**
4. Copy the rules from `firestore-payments-rules.rules` and **merge** them into your existing rules
5. Make sure to keep your existing rules for other collections
6. Click **Publish**

### Option 2: Use Firebase CLI

If you have Firebase CLI set up:

```bash
# Make sure you're in the project directory
cd C:\Users\DELL\Downloads\smartbase---school-management-system

# Deploy just the Firestore rules
firebase deploy --only firestore:rules
```

## What These Rules Do

### For Payments Collection (`/payments/{paymentId}`):

**Students can:**
- ✅ Read their own payment records (where `studentId` matches their user ID)
- ❌ Cannot create, update, or delete payments
- ❌ Cannot see other students' payments

**Admin/SuperAdmin/RegOperator can:**
- ✅ Read all payments in their school
- ✅ Create new payment records
- ✅ Update existing payment records
- ✅ Delete payment records (admin/superAdmin only)

### For Fee Definitions Collection (`/feeDefinitions/{feeId}`):

**All authenticated users can:**
- ✅ Read fee definitions for their school

**Admin/SuperAdmin/RegOperator can:**
- ✅ Create, update, and delete fee definitions

## Security Features

1. **School Isolation**: Users can only access payments from their own school
2. **Role-Based Access**: Different permissions based on user role (student, admin, regOperator, etc.)
3. **Student Privacy**: Students can only see their own payment records
4. **Authentication Required**: All operations require authentication

## Verification

After deploying the rules, test by:

1. **As a Student**: Navigate to the Payments page - you should see your own payment records
2. **As an Admin/RegOperator**: You should see all student payments and be able to create new ones
3. **Security Test**: Try accessing another student's payment - it should be blocked

## Troubleshooting

If you still see permission errors:

1. **Check Custom Claims**: Make sure users have the correct `role` and `schoolId` in their Firebase Auth custom claims
2. **Verify Document Structure**: Payments must have `schoolId` and `studentId` fields
3. **Check Console**: Look for more detailed error messages in the browser console
4. **Test Rules**: Use the Firebase Console Rules Playground to simulate reads/writes

## Firebase Console Quick Link

For your project specifically:
```
https://console.firebase.google.com/project/smartbase-68d40/firestore/rules
```

## Complete Rules Template

Here's the complete template with helper functions (merge with your existing rules):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function getRole() {
      return request.auth.token.role;
    }
    
    function getSchoolId() {
      return request.auth.token.schoolId;
    }
    
    function isAdminOrOperator() {
      return isAuthenticated() && (
        getRole() == 'admin' || 
        getRole() == 'superAdmin' || 
        getRole() == 'regOperator'
      );
    }
    
    function isStudent() {
      return isAuthenticated() && getRole() == 'student';
    }
    
    // Payments rules
    match /payments/{paymentId} {
      allow read: if isAuthenticated() && (
        (isAdminOrOperator() && resource.data.schoolId == getSchoolId()) ||
        (isStudent() && resource.data.studentId == request.auth.uid && resource.data.schoolId == getSchoolId())
      );
      
      allow create: if isAdminOrOperator() && 
        request.resource.data.schoolId == getSchoolId();
      
      allow update: if isAdminOrOperator() && 
        resource.data.schoolId == getSchoolId() &&
        request.resource.data.schoolId == getSchoolId();
      
      allow delete: if isAuthenticated() && 
        (getRole() == 'admin' || getRole() == 'superAdmin') &&
        resource.data.schoolId == getSchoolId();
    }
    
    // Fee Definitions rules
    match /feeDefinitions/{feeId} {
      allow read: if isAuthenticated() && 
        resource.data.schoolId == getSchoolId();
      
      allow create, update: if isAdminOrOperator() && 
        request.resource.data.schoolId == getSchoolId();
      
      allow delete: if isAdminOrOperator() && 
        resource.data.schoolId == getSchoolId();
    }
    
    // ... your other collection rules ...
  }
}
```

## Important Notes

- **Don't replace** your entire rules file - merge these rules with your existing ones
- Keep all your existing rules for `users`, `schools`, `notifications`, etc.
- The helper functions can be reused across different collections
- Test in a development environment first if possible

## Need Help?

If you encounter issues:
1. Check the Firebase Console for rule syntax errors
2. Use the Rules Simulator in Firebase Console
3. Verify that custom claims are set correctly for test users
4. Check browser console for detailed error messages
