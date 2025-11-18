# Template Assignment Diagnostic Script

## Run This in Browser Console (As Admin)

Copy and paste this code into your browser console when logged in as **admin**:

```javascript
// CHECK TEMPLATE ASSIGNMENTS
(async function checkTemplateAssignments() {
  console.log('='.repeat(50));
  console.log('TEMPLATE ASSIGNMENT DIAGNOSTIC');
  console.log('='.repeat(50));
  
  // Get Firestore instance
  const { collection, query, where, getDocs } = await import('firebase/firestore');
  const { db } = await import('./src/config/firebase');
  
  const schoolId = 'wEuNSEqRVFRWUxamD7iM';
  
  // 1. Check teacherClassSubjects collection
  console.log('\n📚 TEACHER CLASS ASSIGNMENTS:');
  const teacherClassQuery = query(
    collection(db, 'teacherClassSubjects'),
    where('schoolId', '==', schoolId)
  );
  const teacherClassSnap = await getDocs(teacherClassQuery);
  
  console.log(`Found ${teacherClassSnap.size} teacher-class assignments`);
  teacherClassSnap.forEach(doc => {
    const data = doc.data();
    console.log(`  - Teacher: ${data.teacherName}`);
    console.log(`    ClassId: ${data.classId}`);
    console.log(`    ClassName: ${data.className}`);
    console.log(`    Subject: ${data.subjectName}`);
    console.log(`    TeacherId: ${data.teacherId}`);
    console.log('');
  });
  
  // 2. Check templateAssignments collection
  console.log('\n🎨 TEMPLATE ASSIGNMENTS:');
  const templateQuery = query(
    collection(db, 'templateAssignments'),
    where('schoolId', '==', schoolId)
  );
  const templateSnap = await getDocs(templateQuery);
  
  console.log(`Found ${templateSnap.size} template assignments`);
  templateSnap.forEach(doc => {
    const data = doc.data();
    console.log(`  - Template: ${data.templateName}`);
    console.log(`    InstructorId: ${data.instructorId}`);
    console.log(`    InstructorName: ${data.instructorName || 'N/A'}`);
    console.log(`    ClassId: ${data.classId}`);
    console.log(`    ClassName: ${data.className || 'N/A'}`);
    console.log(`    Subject: ${data.subject}`);
    console.log(`    Has Elements: ${!!(data.templateElements || data.elements)}`);
    console.log(`    Elements Count: ${(data.templateElements || data.elements || []).length}`);
    console.log('');
  });
  
  // 3. Cross-check mismatches
  console.log('\n🔍 CHECKING FOR MISMATCHES:');
  const teacherAssignments = [];
  teacherClassSnap.forEach(doc => {
    const data = doc.data();
    teacherAssignments.push({
      teacherId: data.teacherId,
      teacherName: data.teacherName,
      classId: data.classId,
      className: data.className,
      subject: data.subjectName
    });
  });
  
  const templateAssignments = [];
  templateSnap.forEach(doc => {
    const data = doc.data();
    templateAssignments.push({
      instructorId: data.instructorId,
      instructorName: data.instructorName,
      classId: data.classId,
      className: data.className,
      subject: data.subject,
      templateName: data.templateName
    });
  });
  
  console.log('\n❌ TEMPLATES WITHOUT MATCHING TEACHER ASSIGNMENTS:');
  templateAssignments.forEach(ta => {
    const hasMatch = teacherAssignments.some(tca => 
      tca.teacherId === ta.instructorId &&
      tca.classId === ta.classId &&
      tca.subject === ta.subject
    );
    
    if (!hasMatch) {
      console.log(`  ⚠️ MISMATCH FOUND:`);
      console.log(`     Template: ${ta.templateName}`);
      console.log(`     Teacher: ${ta.instructorName} (${ta.instructorId})`);
      console.log(`     ClassId: ${ta.classId}`);
      console.log(`     Subject: ${ta.subject}`);
      console.log(`     → Teacher NOT assigned to this class/subject combination!`);
      console.log('');
    }
  });
  
  console.log('\n✅ TEACHERS WITHOUT TEMPLATES:');
  teacherAssignments.forEach(tca => {
    const hasTemplate = templateAssignments.some(ta => 
      ta.instructorId === tca.teacherId &&
      ta.classId === tca.classId &&
      ta.subject === tca.subject
    );
    
    if (!hasTemplate) {
      console.log(`  📝 NO TEMPLATE:`);
      console.log(`     Teacher: ${tca.teacherName} (${tca.teacherId})`);
      console.log(`     ClassId: ${tca.classId}`);
      console.log(`     ClassName: ${tca.className}`);
      console.log(`     Subject: ${tca.subject}`);
      console.log('');
    }
  });
  
  console.log('='.repeat(50));
  console.log('DIAGNOSTIC COMPLETE');
  console.log('='.repeat(50));
})();
```

## Alternative: Manual Check in Firebase Console

1. Go to **Firebase Console** → **Firestore Database**

2. **Check `teacherClassSubjects` collection:**
   - Find the record for your teacher
   - Note these exact values:
     - `teacherId`
     - `classId`
     - `subjectName`
     - `schoolId`

3. **Check `templateAssignments` collection:**
   - Find the template assignment
   - Compare these values:
     - `instructorId` (should = teacherId from step 2)
     - `classId` (should = classId from step 2)
     - `subject` (should = subjectName from step 2)
     - `schoolId` (should match)

4. **Look for differences:**
   - Is `instructorId` different from `teacherId`?
   - Is `classId` format different? (e.g., with/without section)
   - Is `subject` spelled differently?

## Common Issues to Check:

### Issue 1: InstructorId vs TeacherId
```
teacherClassSubjects: teacherId = "abc123"
templateAssignments: instructorId = "xyz789"  ❌ MISMATCH!
```

### Issue 2: ClassId Format
```
teacherClassSubjects: classId = "wEu...M_grade2_B"
templateAssignments: classId = "wEu...M_grade2"  ❌ MISMATCH! (missing _B)
```

### Issue 3: Subject Name
```
teacherClassSubjects: subjectName = "Art"
templateAssignments: subject = "Arts"  ❌ MISMATCH! (different spelling)
```

### Issue 4: Missing Template Elements
```
templateAssignments: {
  templateElements: [],  ❌ EMPTY!
  elements: undefined
}
```

## Quick Fix Commands

### If classIds don't match:
```javascript
// Update template assignment classId
const { doc, updateDoc } = await import('firebase/firestore');
const { db } = await import('./src/config/firebase');

await updateDoc(doc(db, 'templateAssignments', 'DOCUMENT_ID_HERE'), {
  classId: 'CORRECT_CLASSID_HERE'
});
```

### If instructorId doesn't match teacherId:
```javascript
await updateDoc(doc(db, 'templateAssignments', 'DOCUMENT_ID_HERE'), {
  instructorId: 'CORRECT_TEACHER_ID_HERE'
});
```

---

**Next Steps:**
1. Run the diagnostic script above
2. Share the output with me
3. I'll tell you exactly what's wrong and how to fix it
