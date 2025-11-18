# Student Report Card Fix - Students Not Found

## Problem Identified

From the console logs:
```
👥 Total students in school: 0
```

The system was looking for students in:
- `schools/{schoolId}/users`

But found **ZERO students**.

## Root Cause

Students are stored in the root `users` collection, not in `schools/{schoolId}/users`.

## Solution Applied

Updated `generateStudentReportCards()` function to search in **BOTH locations**:

1. **First**: Try `schools/{schoolId}/users` (nested)
2. **If none found**: Try `users` (root) with `schoolId` filter

This makes the system compatible with both Firebase structure patterns.

## What To Do Next

1. **Clear browser cache** and refresh
2. **Assign the template again** to Grade 6
3. **Check console logs** - you should now see:
   ```
   🔍 Searching for students in: schools/gXz6L5xv4limb7OV68Fj/users
     Found 0 students in nested collection
   
   🔍 No students in nested collection, trying: users (root)
     Found X students in root collection  ← Should show your students!
   ```

4. Report cards should now be created for all students
5. Log in as a student and check - report card should appear!

## Verification

After assigning the template, check:

1. **Firestore Console** → `studentReportCards` collection
   - Should have documents: `{schoolId}_{studentId}`
   
2. **Student Account** → Report Card page
   - Should display the template with personalized data

## If Still Not Working

Run this diagnostic in browser console (as admin):

```javascript
const db = firebase.firestore();
const schoolId = "gXz6L5xv4limb7OV68Fj";

// Check where students are stored
console.log("Checking root users collection:");
db.collection('users')
  .where('role', '==', 'student')
  .where('schoolId', '==', schoolId)
  .limit(5)
  .get()
  .then(snap => {
    console.log(`Found ${snap.size} students in root collection`);
    snap.docs.forEach(doc => {
      const data = doc.data();
      console.log(`- ${data.name}: classId="${data.classId}", class="${data.class}", grade=${data.grade}`);
    });
  });
```

Then assign the template again and it should work!
