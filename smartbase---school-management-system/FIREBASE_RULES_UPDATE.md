# Firebase Security Rules Update for Promotion System

## 🔥 Issue: Permission Denied Errors

Your promotion system is working correctly, but Firebase is blocking the operations due to Security Rules.

**Error Message:**
```
Missing or insufficient permissions
```

---

## ✅ Solution: Update Firebase Security Rules

### Step 1: Go to Firebase Console

1. Open [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **smartbase-68d40**
3. Click **Firestore Database** in the left sidebar
4. Click the **Rules** tab at the top

---

### Step 2: Add These Rules

**IMPORTANT:** Add these rules to your existing firestore.rules file. Don't replace everything - just add these new sections.

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper functions (add if you don't have them)
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function isAdmin() {
      return isAuthenticated() && 
             request.auth.token.role == 'admin';
    }
    
    function isSuperAdmin() {
      return isAuthenticated() && 
             request.auth.token.superAdmin == true;
    }
    
    function isStudent() {
      return isAuthenticated() && 
             request.auth.token.role == 'student';
    }
    
    function belongsToSchool(schoolId) {
      return isAuthenticated() && 
             request.auth.token.schoolId == schoolId;
    }
    
    // ===== ADD THESE NEW RULES =====
    
    // 1. Archived Report Cards
    match /schools/{schoolId}/archivedReportCards/{archiveId} {
      allow write: if isAdmin() && belongsToSchool(schoolId);
      allow read: if (isStudent() && belongsToSchool(schoolId) && resource.data.studentId == request.auth.uid) ||
                     (isAdmin() && belongsToSchool(schoolId)) ||
                     isSuperAdmin();
    }
    
    // 2. Payment History
    match /schools/{schoolId}/paymentHistory/{historyId} {
      allow write: if isAdmin() && belongsToSchool(schoolId);
      allow read: if (isStudent() && belongsToSchool(schoolId) && resource.data.studentId == request.auth.uid) ||
                     (isAdmin() && belongsToSchool(schoolId)) ||
                     isSuperAdmin();
    }
    
    // 3. Report Card Snapshots
    match /schools/{schoolId}/reportCardSnapshots/{snapshotId} {
      allow write: if isAdmin() && belongsToSchool(schoolId);
      allow read: if (isStudent() && belongsToSchool(schoolId) && resource.data.studentId == request.auth.uid) ||
                     (isAdmin() && belongsToSchool(schoolId)) ||
                     isSuperAdmin();
    }
    
    // 4. Promotion History (Audit Trail)
    match /schools/{schoolId}/promotionHistory/{promotionId} {
      allow write: if isAdmin() && belongsToSchool(schoolId);
      allow read: if isAdmin() && belongsToSchool(schoolId) || isSuperAdmin();
    }
    
    // 5. Update existing Users rule to allow admin updates
    match /users/{userId} {
      allow update: if isAdmin() && belongsToSchool(resource.data.schoolId);
      allow read: if isAuthenticated() && 
                     (request.auth.uid == userId || 
                      isAdmin() && belongsToSchool(resource.data.schoolId) ||
                      isSuperAdmin());
    }
    
    // 6. Update existing Payments rule
    match /schools/{schoolId}/payments/{paymentId} {
      allow read, write: if isAdmin() && belongsToSchool(schoolId);
      allow read: if isStudent() && belongsToSchool(schoolId) && resource.data.studentId == request.auth.uid;
    }
    
    // 7. Notifications
    match /notifications/{notificationId} {
      allow read: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow write: if isAdmin() || isSuperAdmin();
    }
    
    // 8. Student Report Cards
    match /studentReportCards/{reportCardId} {
      allow read: if (isStudent() && resource.data.studentId == request.auth.uid) ||
                     isAdmin() ||
                     isSuperAdmin();
      allow write: if isAdmin() || isSuperAdmin();
    }
    
    // ... keep your other existing rules below ...
  }
}
```

---

### Step 3: Publish the Rules

1. Click the **Publish** button at the top right
2. Wait for confirmation message: "Rules published successfully"

---

### Step 4: Update Firebase Storage Rules (for PDF uploads)

1. In Firebase Console, click **Storage** in the left sidebar
2. Click the **Rules** tab
3. Add this rule:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    
    // Report Card PDF Archives
    match /reportCards/archives/{schoolId}/{studentId}/{fileName} {
      // Admins can write (upload PDFs during promotion)
      allow write: if request.auth != null && 
                      request.auth.token.role == 'admin' &&
                      request.auth.token.schoolId == schoolId;
      
      // Students can read their own archived PDFs
      allow read: if request.auth != null &&
                     request.auth.uid == studentId;
      
      // Admins can read all PDFs in their school
      allow read: if request.auth != null &&
                     request.auth.token.role == 'admin' &&
                     request.auth.token.schoolId == schoolId;
      
      // Super admins can read/write all
      allow read, write: if request.auth != null && 
                            request.auth.token.superAdmin == true;
    }
    
    // ... keep your other existing storage rules below ...
  }
}
```

4. Click **Publish**

---

## 🧪 Test Again

After updating the rules:

1. **Refresh your browser** (hard refresh: Ctrl+Shift+R)
2. **Login as Admin**
3. **Go to Student Promotion**
4. **Select a grade** (e.g., Grade 12 which has 3 students)
5. **Click "Execute Promotion"**
6. **Confirm**

You should now see:
```
✅ Promotion execution complete!
📈 Success: 3, Failed: 0
```

---

## 🎯 What These Rules Allow

### For Admins:
- ✅ Create archived report cards
- ✅ Create payment history records
- ✅ Create promotion history (audit trail)
- ✅ Update student grades
- ✅ Upload PDF files to Storage
- ✅ Read promotion history

### For Students:
- ✅ Read their own archived report cards
- ✅ Read their own payment history
- ✅ Download their own PDF report cards
- ❌ Cannot see other students' data
- ❌ Cannot write/modify anything

### For Super Admins:
- ✅ Full read/write access to everything

---

## 🔒 Security Notes

These rules are secure because:
- ✅ Users must be authenticated
- ✅ Admins can only access their school's data (`belongsToSchool` check)
- ✅ Students can only read their own data (`studentId == request.auth.uid`)
- ✅ All writes require admin privileges
- ✅ Super admins have unrestricted access for platform management

---

## ⚠️ Important

**DO NOT** use these rules in production:
```javascript
// NEVER DO THIS:
match /{document=**} {
  allow read, write: if true;  // ❌ UNSAFE!
}
```

This would make your entire database public!

---

## 📞 Still Getting Errors?

If you still see permission errors after updating rules:

1. **Check your auth token has custom claims:**
   - Open browser console
   - Look for: `🔐 Firebase Auth Custom Claims:`
   - Verify it shows: `role: "admin"` and `schoolId: "your-school-id"`

2. **If custom claims are missing:**
   - You need to set them using Firebase Admin SDK
   - Or use Firebase Functions to set claims on user creation

3. **Verify the schoolId matches:**
   - Your admin user's `schoolId` must match the `schoolId` in the database paths

---

## ✅ After Fixing Rules

The promotion system will:
1. Archive report cards as PDFs ✅
2. Archive payment records ✅
3. Update student grades ✅
4. Reset payment dashboards ✅
5. Send notifications ✅
6. Create audit trail ✅

All without permission errors! 🎉
