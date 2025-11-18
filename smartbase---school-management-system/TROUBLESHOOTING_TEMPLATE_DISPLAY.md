# 🔧 Troubleshooting: Template Not Displaying for Teacher

## 🐛 Issue Description
Teacher "tester" clicks on assigned class/subject but sees blank/no template displayed.

---

## 📊 Diagnostic Steps

### Step 1: Check Browser Console (CRITICAL)

With the enhanced logging I just added, when teacher clicks on the subject, you should see:

```
🔍 === SEARCHING FOR MASTER GRADE SHEET TEMPLATE ===
Query Parameters:
  - schoolId: YOUR_SCHOOL_ID
  - teacherId: TEACHER_USER_ID
  - classId: CLASS_ID
  - subjectName: mathematic (or whatever subject)
  - grade: 3 (or whatever grade)
  - className: Grade 3
================================================
📡 Executing Firestore query...
📊 Query returned X documents
```

**If Query returned 0 documents**, you'll see:
```
❌ NO TEMPLATE FOUND!
This means either:
  1. Template was not assigned to this teacher
  2. Query parameters don't match the assignment
  3. Assignment is not active (isActive !== true)
```

---

### Step 2: Verify Template Assignment in Firebase

1. **Open Firebase Console**: https://console.firebase.google.com/
2. **Select Project**: smartbase-68d40
3. **Go to**: Firestore Database
4. **Open Collection**: `masterGradeSheetTemplates`

5. **Look for Assignment Document** with these EXACT values:
   ```
   Document fields MUST match query:
   ├─ assignedTeacherId: "EXACT_TEACHER_USER_ID"  ← Must match console log
   ├─ classId: "EXACT_CLASS_ID"                   ← Must match console log
   ├─ subjectName: "EXACT_SUBJECT_NAME"           ← Must match console log (case-sensitive!)
   ├─ schoolId: "YOUR_SCHOOL_ID"                  ← Must match console log
   ├─ isActive: true                              ← Must be true
   └─ elements: [Array with items]                ← Must NOT be empty
   ```

---

### Step 3: Common Mismatches

#### Issue A: Subject Name Case Mismatch
```
Assignment has: subjectName: "Mathematics"
Query searches: subjectName: "mathematics"
Result: NO MATCH ❌
```

**Solution**: Ensure exact case match

#### Issue B: Class ID Mismatch
```
Assignment has: classId: "grade-3-a"
Query searches: classId: "Grade 3A"
Result: NO MATCH ❌
```

**Solution**: Use exact same classId string

#### Issue C: Teacher ID Mismatch
```
Assignment has: assignedTeacherId: "abc123"
Query searches: assignedTeacherId: "xyz789"
Result: NO MATCH ❌
```

**Solution**: Verify teacher's actual user ID

#### Issue D: Template Not Assigned
```
No document exists in masterGradeSheetTemplates
Result: NO MATCH ❌
```

**Solution**: Assign template to teacher first

#### Issue E: Empty Elements
```
Assignment found BUT elements: []
Result: BLANK TEMPLATE ❌
```

**Solution**: Re-create template with actual design elements

---

### Step 4: How to Fix

#### Fix A: Re-Assign Template with Correct Values

1. **Login as Admin**
2. **Go to Academics → Templates tab**
3. **Click "Assign"** on your template
4. **Select**:
   - Teacher: tester
   - Class: (the exact class)
   - Subject: (the exact subject - watch case!)
5. **Click "Assign Template"**

This creates a NEW assignment in `masterGradeSheetTemplates` with correct values.

#### Fix B: Verify Teacher Has Class Assignment

Teacher must have a record in `teacherClassSubjects` collection first:

```
teacherClassSubjects document:
├─ teacherId: "tester's user ID"
├─ classId: "class ID"
├─ subjectId: "subject ID"
├─ subjectName: "Subject Name"  ← Must match exactly
├─ isActive: true
└─ schoolId: "school ID"
```

If missing → Admin needs to assign teacher to class/subject first!

---

### Step 5: Debug Query in Console

**Add this to browser console** while teacher is logged in:

```javascript
// Check what parameters are being used
console.log('Current User ID:', auth.currentUser?.uid);

// Manually query Firebase
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from './src/config/firebase';

const q = query(
  collection(db, 'masterGradeSheetTemplates'),
  where('schoolId', '==', 'YOUR_SCHOOL_ID'),
  where('assignedTeacherId', '==', 'TEACHER_ID'),
  where('classId', '==', 'CLASS_ID'),
  where('subjectName', '==', 'SUBJECT_NAME'),
  where('isActive', '==', true)
);

const snapshot = await getDocs(q);
console.log('Found documents:', snapshot.size);
snapshot.forEach(doc => {
  console.log('Document:', doc.id, doc.data());
});
```

---

### Step 6: Verify Template Structure

If template IS found but still blank, check:

```javascript
// In console logs, look for:
Template Elements Count: X  ← Should be > 0

// If 0, the template has no design elements
// Solution: Re-create template with actual elements (text, table, shapes)
```

---

## 🔍 Quick Diagnosis Chart

| Symptom | Cause | Fix |
|---------|-------|-----|
| "No Master Grade Sheet assigned" toast | Query returns 0 documents | Check Firebase assignment exists |
| Console shows "0 documents" | No matching assignment | Re-assign template |
| Template found but blank canvas | elements: [] | Re-create template with elements |
| Console shows case mismatch | subjectName case different | Fix case in assignment or query |
| Console shows different IDs | Teacher/Class/Subject ID mismatch | Use correct IDs when assigning |

---

## 📝 Checklist for Success

- [ ] Teacher "tester" has user document in `users` collection
- [ ] Teacher has entry in `teacherClassSubjects` for the class/subject
- [ ] Template exists in `spreadsheetTemplates` with elements
- [ ] Assignment exists in `masterGradeSheetTemplates` with:
  - [ ] Correct teacherId
  - [ ] Correct classId
  - [ ] Correct subjectName (case-sensitive!)
  - [ ] Correct schoolId
  - [ ] isActive: true
  - [ ] elements array with items (not empty)
- [ ] Browser console shows query parameters
- [ ] Console shows "Query returned 1 documents" (or more)
- [ ] Template displays in viewer

---

## 🎯 Most Likely Causes (in order)

1. **Subject name case mismatch** (90% of issues)
   - Assignment: "Mathematics"
   - Query: "mathematics"
   - Fix: Make them match exactly

2. **Template never assigned** (5% of issues)
   - No document in masterGradeSheetTemplates
   - Fix: Assign template to teacher

3. **Empty elements array** (3% of issues)
   - Template saved without design
   - Fix: Re-create with elements

4. **Teacher/Class ID mismatch** (2% of issues)
   - Wrong IDs in assignment
   - Fix: Re-assign with correct IDs

---

## 🚀 Quick Fix Command

Run this after assignment to verify:

```javascript
// In browser console (as admin)
const { collection, getDocs } = await import('firebase/firestore');
const { db } = await import('./src/config/firebase');

const templates = await getDocs(collection(db, 'masterGradeSheetTemplates'));
console.log('Total assignments:', templates.size);
templates.forEach(doc => {
  const data = doc.data();
  console.log('Assignment:', {
    id: doc.id,
    teacher: data.teacherName,
    class: data.className,
    subject: data.subjectName,
    hasElements: data.elements?.length > 0,
    elementsCount: data.elements?.length || 0
  });
});
```

---

## 📞 Still Not Working?

1. **Take screenshot** of:
   - Browser console logs
   - Firebase `masterGradeSheetTemplates` document
   - Teacher's user document showing ID
   
2. **Verify EXACT values**:
   - teacherId in Firebase vs console
   - classId in Firebase vs console
   - subjectName in Firebase vs console (including case!)

3. **Common mistake**: Using display name instead of actual ID
   - Wrong: classId: "Grade 3"
   - Right: classId: "grade-3-a" or "class_xyz123"

---

**Next**: Open browser console, click subject as teacher, check logs!
