# Template Assignment Diagnostic Guide

## Issue
Teacher gradebook shows "No Template Assigned" even though admin selected a template.

## Diagnostic Steps

### Step 1: Check Console Logs (Admin Side)

When admin assigns template, look for these logs:

#### ✅ **Success Pattern:**
```
📊 Starting template assignments...
📋 Subject templates in state: {0-English Language: {...}}
📄 Processing class Grade 4 with 1 subjects
🔍 Checking subject: English Language, Key: 0-English Language, Has template: true
📤 Assigning template to Firebase: {templateId: "xxx", templateName: "...", ...}
📥 assignTemplateToClass called with: {...}
💾 Saving to Firebase collection: teacherTemplateAssignments
✅ Template "..." assigned to class Grade 4 (English Language)
🆔 Firebase Document ID: abc123xyz
📊 Assignment data saved: {id: "abc123xyz", teacher: "...", ...}
🎉 Template assignment complete. Total assigned: 1
```

#### ❌ **Failure Pattern:**
```
📊 Starting template assignments...
📋 Subject templates in state: {}  ← EMPTY!
⚠️ No template found for English Language (key: 0-English Language)
🎉 Template assignment complete. Total assigned: 0  ← NOTHING SAVED!
```

### Step 2: Verify Firebase Data

**Go to Firebase Console:**
1. Open https://console.firebase.google.com/
2. Select your project: smartbase-68d40
3. Go to Firestore Database
4. Look for collection: **`teacherTemplateAssignments`**

**Check if document exists with:**
- `teacherId`: (your teacher's ID)
- `classId`: "grade-4" (or relevant class)
- `subject`: "English Language"
- `elements`: (should be an array with template structure)

**If collection is empty or document missing:**
→ Templates are NOT being saved to Firebase

### Step 3: Test Template Selection Flow

1. **Admin: User Management → Assign Classes**
2. Click on a subject (e.g., "Music")
3. **Check console:** Look for:
   ```
   Click any subject below to be redirected...
   ```
4. Template library should open as overlay
5. Click "Select" on a template
6. **Check console:** Should see:
   ```
   Template "[name]" selected for Music
   ```
7. **Verify:** Green checkmark appears on Music button
8. **Verify:** Template shows in "Templates Assigned" panel
9. Click "Assign Classes & Subjects" button
10. **Check console logs** (see Step 1 success pattern)

### Step 4: Common Issues & Fixes

#### Issue A: Template State Empty (`subjectTemplates: {}`)

**Cause:** Template selection not working or state not persisting

**Fix:**
1. Check that `selectedTemplateFromAcademics` prop is passed correctly
2. Verify `useEffect` on line 110-150 in `TeacherAssignmentForm.tsx` is triggered
3. Check `sessionStorage` has `teacherAssignmentState` when selecting template

**Verify:**
```javascript
// In browser console when selecting template:
sessionStorage.getItem('teacherAssignmentState')
// Should return: {"teacherId":"...","classIndex":0,"subjectName":"Music",...}
```

#### Issue B: Template Assignment Fails

**Cause:** Firebase permissions or invalid data

**Fix:**
1. Check Firebase rules allow writes to `teacherTemplateAssignments`
2. Verify all required fields are present (teacherId, classId, subject, etc.)
3. Check network tab for Firebase errors

**Firebase Rule (should exist):**
```javascript
match /teacherTemplateAssignments/{assignmentId} {
  allow create: if isAuthenticated() && 
    isAdminOrSuperAdmin() &&
    isSameSchool(request.resource.data.schoolId);
}
```

#### Issue C: Teacher Can't See Template

**Cause:** Query in `EnhancedGradebook` not finding assignment

**Fix:**
1. Verify query matches exact values:
   - `teacherId` matches logged-in teacher
   - `classId` matches selected class
   - `subject` matches selected subject (EXACT spelling/case)
   - `schoolId` matches teacher's school

**Test Query Manually:**
```javascript
// In browser console (as teacher):
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from './src/config/firebase';

const q = query(
  collection(db, 'teacherTemplateAssignments'),
  where('teacherId', '==', 'YOUR_TEACHER_ID'),
  where('classId', '==', 'grade-4'),
  where('subject', '==', 'English Language'),
  where('schoolId', '==', 'YOUR_SCHOOL_ID')
);

const snapshot = await getDocs(q);
console.log('Found:', snapshot.docs.length, 'assignments');
snapshot.docs.forEach(doc => console.log(doc.data()));
```

## Quick Fix Checklist

### For Admin:
- [ ] Template library opens when clicking subject
- [ ] Can select template successfully
- [ ] Green checkmark appears on subject
- [ ] Template shows in status panel
- [ ] Console shows "Template assignment complete. Total assigned: X" (X > 0)
- [ ] Firebase console shows document in `teacherTemplateAssignments`

### For Teacher:
- [ ] Teacher ID matches assignment `teacherId`
- [ ] Class ID matches assignment `classId`
- [ ] Subject spelling EXACTLY matches (case-sensitive!)
- [ ] School ID matches
- [ ] Firebase rules allow teacher to read collection
- [ ] Template has `elements` array with data

## Real-Time vs Demo Mode

**This is REAL-TIME mode:**
✅ Data saves to Firebase `teacherTemplateAssignments` collection
✅ Teachers query Firebase directly
✅ No demo/simulator - all persistent
✅ Templates survive page refresh
✅ Multiple admins/teachers can work simultaneously

**NOT demo mode:**
❌ No local storage only
❌ No mock data
❌ No simulation

## Verification Script

Run this in browser console (as admin after assignment):

```javascript
// Verify template was saved
const checkTemplateAssignment = async (teacherId, classId, subject, schoolId) => {
  const { collection, query, where, getDocs } = await import('firebase/firestore');
  const { db } = await import('./src/config/firebase');
  
  const q = query(
    collection(db, 'teacherTemplateAssignments'),
    where('teacherId', '==', teacherId),
    where('classId', '==', classId),
    where('subject', '==', subject),
    where('schoolId', '==', schoolId)
  );
  
  const snapshot = await getDocs(q);
  
  if (snapshot.empty) {
    console.error('❌ NO TEMPLATE ASSIGNMENT FOUND');
    console.log('Query params:', { teacherId, classId, subject, schoolId });
    return null;
  }
  
  const doc = snapshot.docs[0];
  const data = doc.data();
  
  console.log('✅ TEMPLATE ASSIGNMENT FOUND');
  console.log('Document ID:', doc.id);
  console.log('Template Name:', data.templateName);
  console.log('Elements Count:', data.elements?.length || 0);
  console.log('Status:', data.status);
  console.log('Full Data:', data);
  
  return data;
};

// Usage:
await checkTemplateAssignment(
  'YOUR_TEACHER_ID',
  'grade-4',
  'English Language',
  'YOUR_SCHOOL_ID'
);
```

## Expected Flow (End-to-End)

1. **Admin assigns template:**
   ```
   User Management → Teacher → Assign Classes
   → Click "Music" → Select template → Submit
   ```

2. **Firebase saves to:**
   ```
   Collection: teacherTemplateAssignments
   Document: {
     teacherId: "xyz",
     classId: "grade-4",
     subject: "Music",
     elements: [...],
     templateName: "Music Grading Template"
   }
   ```

3. **Teacher logs in:**
   ```
   Gradebook → Select Grade 4 → Select Music
   ```

4. **EnhancedGradebook queries:**
   ```
   teacherTemplateAssignments where:
     teacherId == currentUser.id
     classId == "grade-4"
     subject == "Music"
     schoolId == currentUser.schoolId
   ```

5. **Template displays:**
   ```
   ✅ Music Grading Template
   [Excel-style grid with columns from template]
   ```

---

**If teacher still sees "No Template Assigned":**
1. Check Step 2 (Firebase data exists)
2. Run verification script (Step 4)
3. Verify query parameters match exactly
4. Check Firebase security rules allow teacher read access

**Status:** Ready for diagnostic testing
**Last Updated:** 2025-10-29
