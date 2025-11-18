# Report Card System - Troubleshooting Guide

## ✅ Issues Fixed

### **1. Undefined Variable Error (FIXED)**

**Error:**
```
ReferenceError: sheetToPreview is not defined at Academics (Academics.tsx:569:19)
```

**Solution:**
- ✅ Removed undefined `sheetToPreview` from useEffect dependencies
- File: `components/dashboard/Academics.tsx` line 569
- Changed from: `}, [activeView, sheetToPreview]);`
- Changed to: `}, [activeView]);`

---

### **2. Firestore Permissions Error (NEEDS FIREBASE CONFIGURATION)**

**Error:**
```
Error loading report card assignments: FirebaseError: Missing or insufficient permissions.
Error saving report card assignments: FirebaseError: Missing or insufficient permissions.
```

**Solution:**
You need to add Firestore security rules for the new collections.

#### **Step-by-Step Fix:**

1. **Go to Firebase Console**
   - Visit: https://console.firebase.google.com
   - Select your project

2. **Navigate to Firestore Rules**
   - Click "Firestore Database" in left sidebar
   - Click "Rules" tab at the top

3. **Add These Rules**

Find your existing rules file and add these two sections:

```javascript
// Report Card Assignments (Admin Only)
match /reportCardAssignments/{schoolId} {
  allow read: if request.auth != null && 
              (get(/databases/$(database)/documents/schools/$(schoolId)/users/$(request.auth.uid)).data.role in ['admin', 'superAdmin']);
  
  allow write: if request.auth != null && 
               (get(/databases/$(database)/documents/schools/$(schoolId)/users/$(request.auth.uid)).data.role in ['admin', 'superAdmin']);
}

// Student Report Cards
match /studentReportCards/{docId} {
  function getSchoolId() {
    return docId.split('_')[0];
  }
  
  function getStudentId() {
    return docId.split('_')[1];
  }
  
  function getUserRole() {
    return get(/databases/$(database)/documents/schools/$(getSchoolId())/users/$(request.auth.uid)).data.role;
  }
  
  allow read: if request.auth != null && (
    getStudentId() == request.auth.uid ||
    getUserRole() in ['admin', 'teacher', 'superAdmin', 'parent']
  );
  
  allow write: if request.auth != null && 
               getUserRole() in ['admin', 'teacher', 'superAdmin'];
}
```

4. **Click "Publish"**
   - Review the rules
   - Click the "Publish" button
   - Wait for confirmation

5. **Verify Rules Are Active**
   - Reload your application
   - Try accessing Grade Settings → Report Card Assignment
   - Permissions error should be gone

---

## 📋 Complete Firestore Rules File Example

Your complete rules file should look something like this:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Existing rules for schools, users, etc...
    match /schools/{schoolId}/users/{userId} {
      // your existing rules
    }
    
    // NEW: Report Card Assignments
    match /reportCardAssignments/{schoolId} {
      allow read: if request.auth != null && 
                  (get(/databases/$(database)/documents/schools/$(schoolId)/users/$(request.auth.uid)).data.role in ['admin', 'superAdmin']);
      
      allow write: if request.auth != null && 
                   (get(/databases/$(database)/documents/schools/$(schoolId)/users/$(request.auth.uid)).data.role in ['admin', 'superAdmin']);
    }
    
    // NEW: Student Report Cards
    match /studentReportCards/{docId} {
      function getSchoolId() {
        return docId.split('_')[0];
      }
      
      function getStudentId() {
        return docId.split('_')[1];
      }
      
      function getUserRole() {
        return get(/databases/$(database)/documents/schools/$(getSchoolId())/users/$(request.auth.uid)).data.role;
      }
      
      allow read: if request.auth != null && (
        getStudentId() == request.auth.uid ||
        getUserRole() in ['admin', 'teacher', 'superAdmin', 'parent']
      );
      
      allow write: if request.auth != null && 
                   getUserRole() in ['admin', 'teacher', 'superAdmin'];
    }
    
    // Other existing rules...
  }
}
```

---

## 🧪 Testing After Fixes

### **1. Test Report Card Assignment (Admin)**

1. Log in as admin
2. Go to **Grade Settings**
3. Click **Report Card Assignment** tab
4. You should see your classes list
5. Select a template for a class
6. Click "Save & Generate Student Report Cards"
7. **Expected:** Success message, no permission errors

### **2. Test Student Report Card View**

1. Log in as a student
2. Click **Report Card** in sidebar
3. **Expected:** Either see your report card or "Not assigned yet" message
4. **No permission errors should appear**

### **3. Test Admin Publishing**

1. Log in as admin
2. Assign a report card template to a class (if not done)
3. Go to **Academics** → **Publish**
4. Publish grade sheets
5. Click "Publish Final Grades to Report Cards"
6. **Expected:** Success message with number of students updated

---

## ❗ Common Issues

### **Issue: Rules not taking effect**

**Solution:**
- Wait 1-2 minutes after publishing rules
- Clear browser cache
- Reload the application
- Log out and log back in

### **Issue: Still getting permission errors**

**Checklist:**
- ✅ Did you click "Publish" in Firebase Console?
- ✅ Are you logged in as an admin user?
- ✅ Does your user document have `role: 'admin'`?
- ✅ Is your `schoolId` correct in user document?

**Debug:**
```javascript
// Check in browser console:
console.log('User Role:', currentUser.role);
console.log('School ID:', currentUser.schoolId);
```

### **Issue: Can't see Report Card tab**

**Solution:**
- The tab was added to `SidebarItems.ts`
- Clear browser cache
- Hard reload (Ctrl+Shift+R or Cmd+Shift+R)
- Check that you're logged in as a student

---

## 🔍 How to Check Firestore Data

### **Check Report Card Assignments:**

1. Firebase Console → Firestore Database
2. Look for collection: `reportCardAssignments`
3. Document ID should be your schoolId
4. Should contain: `assignments` object with class-to-template mappings

### **Check Student Report Cards:**

1. Firebase Console → Firestore Database
2. Look for collection: `studentReportCards`
3. Document IDs format: `{schoolId}_{studentId}`
4. Should contain: studentName, studentIdNumber, grades object

---

## 📞 Still Having Issues?

### **Enable Debug Logging:**

Add this to your browser console:

```javascript
// Enable Firestore debug logging
firebase.firestore.setLogLevel('debug');
```

### **Check Browser Console:**

Look for:
- Any red error messages
- Firestore permission denied errors
- Network errors (400, 403, 404)

### **Verify Data Structure:**

```javascript
// In browser console:
const db = firebase.firestore();

// Check if collections exist
db.collection('reportCardAssignments').limit(1).get()
  .then(snap => console.log('Assignment docs:', snap.size));

db.collection('studentReportCards').limit(1).get()
  .then(snap => console.log('Report card docs:', snap.size));
```

---

## ✅ Success Indicators

You'll know everything is working when:

- ✅ No permission errors in console
- ✅ Admin can assign report cards to classes
- ✅ Student report cards are generated automatically
- ✅ Students can view their report cards
- ✅ Admin can publish grades to report cards
- ✅ Students see updated grades immediately

---

**Quick Links:**
- Firestore Rules: See `FIRESTORE_RULES_REPORT_CARDS.txt`
- System Guide: See `REPORT_CARD_SYSTEM_GUIDE.md`
- Implementation: See `REPORT_CARD_FINAL_SUMMARY.md`
