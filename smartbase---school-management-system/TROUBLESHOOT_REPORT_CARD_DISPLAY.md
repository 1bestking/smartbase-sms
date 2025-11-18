# Troubleshooting: Report Card Not Displaying

## The Issue

You see this message even after assigning a report card:
```
Report Card Not Available
No report card assigned yet. Your administrator will assign one soon.
```

## Root Causes & Solutions

### Solution 1: Clear Cache and Refresh (MOST COMMON)

The JavaScript error was fixed in the code, but your browser is still using the old cached version.

**Steps**:
1. **Hard refresh** the page:
   - **Windows**: `Ctrl + F5` or `Ctrl + Shift + R`
   - **Mac**: `Cmd + Shift + R`
2. Or clear browser cache completely
3. Log in as student again
4. Check console for errors

### Solution 2: Verify Report Card Document Exists

Run this in browser console (F12) **while logged in as the student**:

```javascript
const db = firebase.firestore();
const user = firebase.auth().currentUser;

console.log("🔍 Checking current user's report card...\n");
console.log("User ID:", user.uid);

// Get school ID from custom claims
user.getIdTokenResult().then(token => {
  const schoolId = token.claims.schoolId;
  console.log("School ID:", schoolId);
  
  const docId = `${schoolId}_${user.uid}`;
  console.log("Looking for document:", docId);
  
  return db.collection('studentReportCards').doc(docId).get();
}).then(doc => {
  if (doc.exists()) {
    const data = doc.data();
    console.log("\n✅ REPORT CARD FOUND!");
    console.log("Template:", data.templateName);
    console.log("Student:", data.studentName);
    console.log("Public ID:", data.publicId);
    console.log("Elements:", data.templateElements?.length || 0);
    console.log("\nFull data:", data);
  } else {
    console.log("\n❌ NO REPORT CARD DOCUMENT");
    console.log("The admin needs to assign a template to your class");
  }
});
```

**If document NOT found**:
- Admin hasn't assigned template to your class yet
- Or assigned to wrong class
- Solution: Admin should assign template again

**If document FOUND but still not displaying**:
- Check for JavaScript errors in console
- Try hard refresh (Ctrl + F5)
- Check if `templateElements` has data

### Solution 3: Check for JavaScript Errors

**Steps**:
1. Open browser console (F12)
2. Go to Report Card page
3. Look for RED error messages
4. Copy and share the error

**Common errors**:
- ❌ `Cannot assign to read only property` → Fixed, need to refresh
- ❌ `templateElements is undefined` → Report card doc corrupted, reassign
- ❌ `User information not available` → Login issue, try logging out/in

### Solution 4: Verify Student's Class Match

Run this to check if student's class matches assigned template:

```javascript
const db = firebase.firestore();
const user = firebase.auth().currentUser;

user.getIdTokenResult().then(token => {
  const schoolId = token.claims.schoolId;
  
  // Get student info
  return db.collection('users').doc(user.uid).get().then(studentDoc => {
    const student = studentDoc.data();
    console.log("📊 Student Info:");
    console.log("  Name:", student.firstName, student.lastName);
    console.log("  Public ID:", student.publicId);
    console.log("  Class ID:", student.classId);
    console.log("  Class Name:", student.className);
    
    // Check report card
    return db.collection('studentReportCards')
      .doc(`${schoolId}_${user.uid}`)
      .get()
      .then(rcDoc => {
        if (rcDoc.exists()) {
          const rc = rcDoc.data();
          console.log("\n✅ Report Card:");
          console.log("  Template:", rc.templateName);
          console.log("  For Class:", rc.className);
          
          if (rc.className === student.className || rc.classId === student.classId) {
            console.log("\n✅ CLASS MATCH - Should work!");
          } else {
            console.log("\n⚠️ CLASS MISMATCH!");
            console.log("  Student class:", student.className || student.classId);
            console.log("  Report card class:", rc.className);
            console.log("  → Admin needs to reassign to correct class");
          }
        } else {
          console.log("\n❌ No report card assigned");
        }
      });
  });
});
```

### Solution 5: Re-assign Template

If all else fails, admin should re-assign the template:

**Admin Steps**:
1. Go to Academics → Template Library
2. Click "Student Grade Sheets"
3. Select the correct class (Grade 6, Grade 11, etc.)
4. Select template
5. Click "Assign to Students"
6. Watch console - should see: `Creating report card for [name]...`
7. Student logs out and back in
8. Should now see report card

## Where Report Card is Displayed

The report card displays in: `components/dashboard/StudentReportCardViewer.tsx`

**Display Flow**:
1. Student logs in → Dashboard loads
2. StudentReportCardViewer component mounts
3. Sets up real-time listener for document: `studentReportCards/{schoolId}_{studentId}`
4. If document exists:
   - Loads template elements
   - Personalizes with student data
   - Renders the report card
5. If document doesn't exist:
   - Shows "Report Card Not Available" message

**Console Logs to Watch For**:
```
🔊 Now listening for changes to this document...
✅ Report card loaded/updated in real-time at [time]
📋 Template: [name]
🎓 Student: [name] ([publicId])
📦 Personalizing [N] template elements...
✅ Personalization complete!
🎉 Report card ready to display!
```

If you see all these logs but still see "Not Available", there's a React state issue - try refreshing.

## Quick Checklist

- [ ] Hard refresh (Ctrl + F5)
- [ ] Check browser console for errors
- [ ] Verify report card document exists (run diagnostic script)
- [ ] Check student's classId matches assigned class
- [ ] Try logging out and back in
- [ ] If still broken, admin re-assigns template

## Still Not Working?

Copy and paste:
1. **All console logs** from Report Card page
2. **Output of diagnostic scripts** above
3. **Student's classId** and **className**
4. **Which class** admin assigned template to

This will help identify the exact issue!
