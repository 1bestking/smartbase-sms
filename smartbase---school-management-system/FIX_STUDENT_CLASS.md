# Fix Student Class Assignment

## The Issue

Your student is assigned to **Grade 11**, but you're trying to assign report cards to **Grade 6**.

```
Found 1 student:
  - classId: 'grade-11-a'
  - className: 'Grade 11'

Trying to assign to:
  - Class ID: 'grade-6'
  - Class Name: 'Grade 6'
```

## Solution Options

### Option 1: Assign Report Card to Grade 11 (Easiest)

Simply assign the report card template to **Grade 11** instead of Grade 6:

1. Go to Academics → Template Library
2. Click "Student Grade Sheets" button
3. Select **Grade 11** (not Grade 6)
4. Choose your template and click "Assign to Students"
5. Done! Your student will now see the report card

### Option 2: Move Student to Grade 6

If you really want the student in Grade 6, run this script in browser console:

```javascript
const db = firebase.firestore();
const schoolId = "gXz6L5xv4limb7OV68Fj";
const studentId = "V0b3kHnO1ZTUzfIqDsUqx8vcN4h2";  // The student from logs

// Update student to Grade 6
db.collection('users').doc(studentId).update({
  classId: 'grade-6',
  class: 'Grade 6',
  className: 'Grade 6',
  grade: 6,
  gradeLevel: 6
})
.then(() => {
  console.log('✅ Student moved to Grade 6!');
  console.log('Now you can assign Grade 6 report cards');
})
.catch(error => console.error('Error:', error));
```

Then assign the report card to Grade 6 again.

### Option 3: Create More Grade 6 Students

If you need to create actual Grade 6 students:

1. Go to your user management system
2. Create new students
3. Make sure to set their `classId` to `grade-6` or `class` to `Grade 6`
4. Then assign the report card template

## Quick Verification

After making changes, run this to check:

```javascript
const db = firebase.firestore();
const schoolId = "gXz6L5xv4limb7OV68Fj";

db.collection('users')
  .where('role', '==', 'student')
  .where('schoolId', '==', schoolId)
  .get()
  .then(snap => {
    console.log(`\n📊 Student Distribution:`);
    const byClass = {};
    snap.docs.forEach(doc => {
      const data = doc.data();
      const className = data.className || data.class || data.classId || 'Unknown';
      byClass[className] = (byClass[className] || 0) + 1;
    });
    Object.entries(byClass).forEach(([className, count]) => {
      console.log(`  ${className}: ${count} student(s)`);
    });
  });
```

## Recommended: Use Option 1

The easiest solution is to just assign the report card to **Grade 11** since that's where your student actually is!
