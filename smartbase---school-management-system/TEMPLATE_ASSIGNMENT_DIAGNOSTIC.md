# Template Assignment Diagnostic

## Problem
Teacher sees "No Template Assigned" for **Grade 2 B - Art** even though templates are assigned.

## Root Cause
There's a **mismatch** between:
1. The `classId` stored in `teacherClassSubjects` (where teacher gets their classes)
2. The `classId` stored in `templateAssignments` (where templates are stored)

## How to Diagnose

### Step 1: Check Teacher's Class Assignment
Open your browser console when logged in as the teacher and look for this log:
```
🔎 Checked Firebase with query: {
  teacherId: 'xxx',
  classId: 'WHAT_IS_THIS_VALUE?',  // ← Check this!
  subject: 'Art',
  schoolId: 'wEuNSEqRVFRWUxamD7iM'
}
```

### Step 2: Check Template Assignment in Firebase
Go to Firebase Console → Firestore → `templateAssignments` collection

Find the document for this teacher/class/subject and check:
- `instructorId`: Should match teacher's ID
- `classId`: **THIS MUST MATCH** what's in Step 1
- `subject`: Should be "Art"
- `schoolId`: Should be 'wEuNSEqRVFRWUxamD7iM'

## Common Mismatches

### Mismatch #1: Section Format
**Teacher's classId:** `wEuNSEqRVFRWUxamD7iM_grade2_B`  
**Template classId:** `wEuNSEqRVFRWUxamD7iM_grade2B` (no underscore before B)

### Mismatch #2: Missing schoolId
**Teacher's classId:** `undefined_grade2_B`  
**Template classId:** `wEuNSEqRVFRWUxamD7iM_grade2_B`

### Mismatch #3: Case Sensitivity
**Teacher's classId:** `wEuNSEqRVFRWUxamD7iM_grade2_b` (lowercase b)  
**Template classId:** `wEuNSEqRVFRWUxamD7iM_grade2_B` (uppercase B)

## Solution Options

### Option 1: Re-assign Teacher to Class (RECOMMENDED)
1. As admin, go to Teacher Management
2. Find the teacher for Grade 2 B
3. **Remove** the current assignment
4. **Re-assign** them to Grade 2 B - Art
5. This will create a new `teacherClassSubjects` record with correct classId format

### Option 2: Re-assign Template
1. As admin, go to Template Management
2. Find the template assignment for Grade 2 B - Art
3. **Delete** the current assignment
4. **Re-assign** the template using the correct teacher/class/subject
5. Make sure to use the EXACT same classId format

### Option 3: Manual Fix in Firebase (Advanced)
1. Go to Firebase Console → `teacherClassSubjects`
2. Find the record for this teacher/class
3. Note the exact `classId` value (e.g., `wEuNSEqRVFRWUxamD7iM_grade2_B`)
4. Go to `templateAssignments` collection
5. Find the template assignment document
6. Update the `classId` field to match EXACTLY

## How to Prevent This

The fix I made ensures:
1. Teacher class assignments use: `${schoolId}_grade${grade}${section ? '_' + section : ''}`
2. Template assignments should use the same format

### Format Rules:
- **Grade without section**: `schoolId_gradeX` (e.g., `wEuNSEqRVFRWUxamD7iM_grade2`)
- **Grade with section**: `schoolId_gradeX_SECTION` (e.g., `wEuNSEqRVFRWUxamD7iM_grade2_B`)
- Always use **underscore** before section letter
- Section letter should match case (usually uppercase)

## Quick Test

Run this in your browser console (as teacher):
```javascript
// Get the selected class info
console.log('Selected Class:', {
  classId: document.querySelector('[class*="EnhancedGradebook"]'),
  // This will show what classId is being used
});
```

Or look for the console log starting with `🔎 Checked Firebase with query:`

---

## Current Status

For **Grade 2 B - Art**:
- ✅ Teacher is assigned to the class
- ✅ Template is created and assigned
- ❌ ClassId formats don't match (query returns 0 results)

**Next Action:** Follow Option 1 or Option 2 above to fix the mismatch.
