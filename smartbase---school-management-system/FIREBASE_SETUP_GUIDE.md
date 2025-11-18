# Firebase Setup Guide for Template System

## 🔥 Firebase Configuration Required

To ensure teachers can see templates properly, follow these steps:

---

## 1. Deploy Firestore Indexes

### Option A: Using Firebase CLI (Recommended)

```bash
# Navigate to your project directory
cd C:\Users\DELL\Downloads\smartbase---school-management-system

# Deploy indexes
firebase deploy --only firestore:indexes
```

### Option B: Manual Creation in Firebase Console

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Navigate to **Firestore Database** → **Indexes**
4. Click **Add Index** and create these:

#### Index 1: spreadsheetTemplates (with visibility)
- Collection: `spreadsheetTemplates`
- Fields:
  - `schoolId` (Ascending)
  - `isActive` (Ascending)  
  - `visibility` (Ascending)
  - `createdAt` (Descending)

#### Index 2: teacherTemplateAssignments
- Collection: `teacherTemplateAssignments`
- Fields:
  - `schoolId` (Ascending)
  - `teacherId` (Ascending)
  - `createdAt` (Descending)

#### Index 3: teacherTemplateAssignments (with status)
- Collection: `teacherTemplateAssignments`
- Fields:
  - `schoolId` (Ascending)
  - `teacherId` (Ascending)
  - `status` (Ascending)

#### Index 4: templateEditHistory
- Collection: `templateEditHistory`
- Fields:
  - `assignmentId` (Ascending)
  - `timestamp` (Descending)

---

## 2. Update Firestore Security Rules

### Using Firebase Console:

1. Go to **Firestore Database** → **Rules**
2. Add these rules to your existing rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Spreadsheet Templates - Readable by all authenticated users in same school
    match /spreadsheetTemplates/{templateId} {
      allow read: if request.auth != null 
        && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.schoolId == resource.data.schoolId;
      
      allow write: if request.auth != null 
        && (get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin'
        || get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'super_admin');
    }
    
    // Grade Sheet Templates (Legacy system)
    match /gradeSheetTemplates/{templateId} {
      allow read: if request.auth != null 
        && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.schoolId == resource.data.schoolId;
      
      allow write: if request.auth != null 
        && (get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin'
        || get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'super_admin');
    }
    
    // Teacher Template Assignments - Teachers can read their own, admins can read all
    match /teacherTemplateAssignments/{assignmentId} {
      allow read: if request.auth != null 
        && (resource.data.teacherId == request.auth.uid 
        || get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
      
      allow create: if request.auth != null 
        && request.resource.data.teacherId == request.auth.uid;
      
      allow update: if request.auth != null 
        && (resource.data.teacherId == request.auth.uid 
        || get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
      
      allow delete: if request.auth != null 
        && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Template Edit History - Teachers can write, admins can read
    match /templateEditHistory/{historyId} {
      allow read: if request.auth != null 
        && (get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin'
        || resource.data.teacherId == request.auth.uid);
      
      allow create: if request.auth != null;
    }
  }
}
```

---

## 3. Verify Firebase Connection

### Check in Browser Console:

When you load the teacher templates page, you should see these console logs:

```
=== TEACHER TEMPLATES DEBUG ===
School ID: school-xxx
Teacher ID: teacher-xxx
All templates loaded: X
Templates: [...]
Templates loading: false
==============================
```

### If No Templates Load:

1. **Check School ID**:
   - Verify teacher's `schoolId` matches admin's `schoolId`
   - Check in Firestore Console → `users` collection

2. **Check Template Collection**:
   - Go to Firestore Console
   - Look for `spreadsheetTemplates` collection
   - Verify templates exist with correct `schoolId`

3. **Check Visibility Field**:
   - Each template should have `visibility: 'visible'` or `visibility: 'blocked'`
   - If missing, templates default to blocked

---

## 4. Test the System

### As Admin:

1. **Create a Template**:
   - Go to Admin → Academics → Designer
   - Create a new template
   - Save it

2. **Make Template Visible**:
   - Find the template in the list
   - Click "👁️ Make Visible to Teachers"
   - Badge should turn green

3. **Verify in Firestore**:
   - Go to Firebase Console → Firestore
   - Find the template document
   - Check `visibility` field = `'visible'`

### As Teacher:

1. **Login as Teacher**
2. **Go to Templates Tab**
3. **Check Debug Info**:
   - Look at yellow debug card
   - Should show: Total templates > 0
   - Should show: Visible templates > 0

4. **Assign Template**:
   - Click "Assign to Class"
   - Select a class
   - Click "Assign"

5. **Edit Template**:
   - Click "Start" on assigned template
   - Editor should open
   - Try editing a table

---

## 5. Common Issues & Solutions

### Issue: "Loading templates from Firebase..." stuck forever

**Solutions**:
1. Check internet connection
2. Verify Firebase config in `src/config/firebase.ts`
3. Check browser console for errors
4. Verify Firestore rules allow read access

### Issue: "No Templates in Database"

**Solutions**:
1. Verify templates exist in Firestore Console
2. Check `schoolId` matches between admin and teacher
3. Ensure `isActive: true` on templates

### Issue: "X template(s) exist, but none are marked as visible"

**Solutions**:
1. Admin needs to click "Make Visible to Teachers"
2. Check Firestore Console - verify `visibility: 'visible'`
3. May need to manually update in Firestore

### Issue: Firebase permission denied

**Solutions**:
1. Deploy updated Firestore rules (see step 2)
2. Check user's role in Firestore `users` collection
3. Verify schoolId is set correctly

---

## 6. Manual Database Fixes

If templates still aren't showing, you can manually fix them:

### Using Firestore Console:

1. Go to Firebase Console → Firestore
2. Navigate to `spreadsheetTemplates`
3. Click on a template document
4. Click "Add field" or edit existing:
   - Field: `visibility`
   - Type: `string`
   - Value: `visible`
5. Save
6. Refresh teacher templates page

### Using Firebase CLI:

```javascript
// Run this in Firebase Functions or Admin SDK

const admin = require('firebase-admin');
const db = admin.firestore();

async function updateTemplateVisibility() {
  const templatesSnapshot = await db.collection('spreadsheetTemplates').get();
  
  const batch = db.batch();
  templatesSnapshot.docs.forEach(doc => {
    if (!doc.data().visibility) {
      batch.update(doc.ref, { visibility: 'visible' });
    }
  });
  
  await batch.commit();
  console.log('Updated all templates with visibility field');
}

updateTemplateVisibility();
```

---

## 7. Deployment Checklist

- [ ] Firestore indexes deployed
- [ ] Security rules updated
- [ ] At least one template created by admin
- [ ] Template marked as visible
- [ ] Teacher has valid schoolId
- [ ] Teacher has assigned classes
- [ ] Browser console shows no errors
- [ ] Debug info shows templates loading

---

## 8. Monitoring

### Check Firebase Usage:

1. Go to Firebase Console → Usage
2. Monitor:
   - Firestore reads/writes
   - Authentication users
   - Errors in logs

### Enable Debug Logging:

In `src/config/firebase.ts`, add:

```typescript
import { setLogLevel } from 'firebase/firestore';

// Add this for debugging
if (process.env.NODE_ENV === 'development') {
  setLogLevel('debug');
}
```

---

## 9. Production Cleanup

Before deploying to production:

1. **Remove Debug Card**:
   - In `TeacherTemplates.tsx`
   - Delete the yellow debug info card

2. **Remove Console Logs**:
   - Remove or comment out debug `console.log()` statements

3. **Enable Error Monitoring**:
   - Set up error tracking (Sentry, LogRocket, etc.)

---

## 📞 Support

If issues persist:

1. Check browser console for errors
2. Check Firebase Console → Firestore → Rules tab for denied requests
3. Verify indexes are built (status: "Enabled")
4. Test with a fresh browser/incognito mode
5. Clear localStorage and cookies

---

## ✅ Success Indicators

You'll know everything is working when:

- ✅ Teacher sees templates count > 0
- ✅ Debug info shows visible templates
- ✅ Templates cards render properly
- ✅ Can assign template to class
- ✅ Can edit assigned template
- ✅ Changes persist after save
- ✅ No errors in browser console

