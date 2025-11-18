# Academic Management System - Integration Guide

This guide shows how to integrate the new Academic Management features into your existing School Management System.

## 📋 Table of Contents

1. [Quick Start](#quick-start)
2. [Admin Integration](#admin-integration)
3. [Teacher Integration](#teacher-integration)
4. [Student Auto-Linking](#student-auto-linking)
5. [Testing the Flow](#testing-the-flow)

---

## 🚀 Quick Start

### 1. Add Firestore Indexes

Add the following indexes to your `firestore.indexes.json` or Firebase Console:

```json
{
  "indexes": [
    {
      "collectionGroup": "masterGradeSheetTemplates",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "assignedTeacherId", "order": "ASCENDING" },
        { "fieldPath": "isActive", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "teacherClassSubjects",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "teacherId", "order": "ASCENDING" },
        { "fieldPath": "isActive", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "teacherClassSubjects",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "classId", "order": "ASCENDING" },
        { "fieldPath": "isActive", "order": "ASCENDING" }
      ]
    }
  ]
}
```

### 2. Update Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    match /masterGradeSheetTemplates/{templateId} {
      allow read: if request.auth != null && 
        (resource.data.assignedTeacherId == request.auth.uid ||
         request.auth.token.role == 'admin' ||
         request.auth.token.role == 'superAdmin');
      allow write: if request.auth != null && 
        (request.auth.token.role == 'admin' ||
         request.auth.token.role == 'superAdmin');
    }
    
    match /gradeSheetSubmissions/{submissionId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && 
        request.resource.data.teacherId == request.auth.uid;
      allow update: if request.auth != null && 
        (resource.data.teacherId == request.auth.uid ||
         request.auth.token.role == 'admin' ||
         request.auth.token.role == 'superAdmin');
    }
    
    match /teacherClassSubjects/{assignmentId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        (request.auth.token.role == 'admin' ||
         request.auth.token.role == 'superAdmin');
    }
  }
}
```

---

## 🔧 Admin Integration

### 1. Add Teacher Assignment Form to Admin Dashboard

In your `ManageUsers.tsx` or Admin User Management component:

```tsx
import TeacherAssignmentForm from './TeacherAssignmentForm';
import { useState } from 'react';

// Inside your component
const [showAssignmentForm, setShowAssignmentForm] = useState(false);
const [selectedTeacher, setSelectedTeacher] = useState<any>(null);

// Add button to teacher row
<button
  onClick={() => {
    setSelectedTeacher(teacher);
    setShowAssignmentForm(true);
  }}
  className="text-blue-600 hover:text-blue-800"
>
  Assign Classes & Subjects
</button>

// Render the form in a modal
{showAssignmentForm && selectedTeacher && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="max-w-4xl w-full max-h-screen overflow-y-auto">
      <TeacherAssignmentForm
        teacherId={selectedTeacher.id}
        teacherName={`${selectedTeacher.firstName} ${selectedTeacher.lastName}`}
        schoolId={selectedTeacher.schoolId}
        adminId={currentUser.id}
        existingAssignments={selectedTeacher.assignedClasses || []}
        onSuccess={() => {
          setShowAssignmentForm(false);
          // Refresh teacher list
        }}
        onCancel={() => setShowAssignmentForm(false)}
      />
    </div>
  </div>
)}
```

### 2. Add Template Assignment to Academics Section

In your `Academics.tsx` admin component:

```tsx
import AssignTemplateForm from './AssignTemplateForm';

// In your academics page
<button
  onClick={() => setShowAssignTemplateForm(true)}
  className="px-4 py-2 bg-primary-600 text-white rounded-lg"
>
  Assign Master Grade Sheet Template
</button>

{showAssignTemplateForm && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="max-w-2xl w-full">
      <AssignTemplateForm
        schoolId={currentUser.schoolId}
        adminId={currentUser.id}
        teachers={instructors} // From your existing teacher list
        templateElements={[]} // Your grade sheet template design
        onSuccess={() => {
          setShowAssignTemplateForm(false);
          toast.success('Template assigned successfully!');
        }}
        onCancel={() => setShowAssignTemplateForm(false)}
      />
    </div>
  </div>
)}
```

---

## 👨‍🏫 Teacher Integration

### Update Teacher Dashboard

In your `TeacherAcademics.tsx` or Teacher Dashboard:

```tsx
import TeacherAssignedTemplatesView from './TeacherAssignedTemplatesView';

// Add a new tab or section
const renderContent = () => {
  switch (activeView) {
    case 'home':
      return renderHome();
    case 'gradesheets':
      return (
        <TeacherAssignedTemplatesView
          schoolId={currentUser.schoolId}
          teacherId={currentUser.id}
          teacherName={`${currentUser.firstName} ${currentUser.lastName}`}
        />
      );
    // ... other cases
  }
};

// Add navigation tab
<button
  onClick={() => setActiveView('gradesheets')}
  className={`px-4 py-3 rounded-lg ${
    activeView === 'gradesheets' 
      ? 'bg-primary-500 text-white' 
      : 'text-neutral-600'
  }`}
>
  📋 Master Grade Sheets
</button>
```

---

## 👨‍🎓 Student Auto-Linking

### Integrate into Student Creation Form

In your `CreateUserModal.tsx` or student creation component:

```tsx
import { useStudentAutoLink } from '../../hooks/useStudentAutoLink';

const CreateStudentForm = () => {
  const { linkStudentToTeacher } = useStudentAutoLink();
  
  const handleCreateStudent = async (studentData: any) => {
    try {
      // 1. Create student in Firestore
      const docRef = await addDoc(collection(db, 'users'), {
        ...studentData,
        role: 'student',
        schoolId: currentUser.schoolId,
        createdAt: new Date().toISOString()
      });
      
      // 2. Auto-link to teachers
      if (studentData.grade) {
        await linkStudentToTeacher(
          docRef.id,
          currentUser.schoolId,
          studentData.grade
        );
      }
      
      toast.success('Student created and linked to teachers successfully!');
    } catch (error) {
      console.error('Error creating student:', error);
      toast.error('Failed to create student');
    }
  };
  
  return (
    // Your existing form JSX
  );
};
```

---

## ✅ Testing the Flow

### Test Scenario 1: Complete Flow

```typescript
// 1. Admin creates teacher with assignments
const teacherData = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@school.com',
  role: 'teacher'
};

const assignments: ClassAssignment[] = [
  {
    classId: 'grade-7',
    className: 'Grade 7',
    grade: 7,
    subjects: [
      { subjectId: 'mathematics-7', subjectName: 'Mathematics', isActive: true },
      { subjectId: 'english-language-7', subjectName: 'English Language', isActive: true }
    ]
  }
];

await assignTeacherToClasses(
  'teacher-id-123',
  'John Doe',
  'school-abc',
  assignments,
  'admin-id-456'
);

// 2. Admin assigns Master Grade Sheet template
await assignMasterGradeSheetTemplate({
  schoolId: 'school-abc',
  templateName: 'Master Grade Sheet - Grade 7 Mathematics',
  elements: [], // Your template design
  assignedTeacherId: 'teacher-id-123',
  teacherName: 'John Doe',
  classId: 'grade-7',
  className: 'Grade 7',
  grade: 7,
  subjectId: 'mathematics-7',
  subjectName: 'Mathematics',
  assignedBy: 'admin-id-456'
});

// 3. Teacher logs in and sees assigned template
const templates = await getTeacherAssignedTemplates('school-abc', 'teacher-id-123');
console.log('Teacher templates:', templates);

// 4. Admin creates student - auto-links to teacher
await autoLinkStudentToTeachers(
  'student-id-789',
  'school-abc',
  'grade-7',
  7
);

// 5. Teacher can see students and fill grades
const students = await getStudentsInClass('school-abc', 'grade-7');
console.log('Students in class:', students);
```

### Test Scenario 2: Check Data Integrity

```typescript
// Verify teacher assignment
const teacherDoc = await getDoc(doc(db, 'users', 'teacher-id-123'));
console.log('Teacher assignedClasses:', teacherDoc.data()?.assignedClasses);

// Verify junction table
const junctionQuery = query(
  collection(db, 'teacherClassSubjects'),
  where('teacherId', '==', 'teacher-id-123'),
  where('isActive', '==', true)
);
const junctionDocs = await getDocs(junctionQuery);
console.log('Junction records:', junctionDocs.size);

// Verify student linking
const studentDoc = await getDoc(doc(db, 'users', 'student-id-789'));
console.log('Student assignedTeacherId:', studentDoc.data()?.assignedTeacherId);
```

---

## 🎯 Usage Examples

### Example 1: Multiple Classes, Multiple Subjects

```typescript
const assignments: ClassAssignment[] = [
  {
    classId: 'grade-7',
    className: 'Grade 7',
    grade: 7,
    subjects: [
      { subjectId: 'mathematics-7', subjectName: 'Mathematics', isActive: true },
      { subjectId: 'science-7', subjectName: 'Science', isActive: true }
    ]
  },
  {
    classId: 'grade-8',
    className: 'Grade 8',
    grade: 8,
    subjects: [
      { subjectId: 'mathematics-8', subjectName: 'Mathematics', isActive: true }
    ]
  }
];

await assignTeacherToClasses(teacherId, teacherName, schoolId, assignments, adminId);
```

### Example 2: Query All Teachers for a Class

```typescript
import { collection, query, where, getDocs } from 'firebase/firestore';

const getTeachersForClass = async (schoolId: string, classId: string) => {
  const q = query(
    collection(db, 'teacherClassSubjects'),
    where('schoolId', '==', schoolId),
    where('classId', '==', classId),
    where('isActive', '==', true)
  );
  
  const snapshot = await getDocs(q);
  const teachers = new Set<string>();
  
  snapshot.forEach(doc => {
    const data = doc.data();
    teachers.add(data.teacherName);
  });
  
  return Array.from(teachers);
};

// Usage
const teachers = await getTeachersForClass('school-abc', 'grade-7');
console.log('Teachers for Grade 7:', teachers);
```

### Example 3: Get All Subjects Taught by a Teacher

```typescript
const getTeacherSubjects = async (schoolId: string, teacherId: string) => {
  const q = query(
    collection(db, 'teacherClassSubjects'),
    where('schoolId', '==', schoolId),
    where('teacherId', '==', teacherId),
    where('isActive', '==', true)
  );
  
  const snapshot = await getDocs(q);
  const subjects = new Map<string, Set<string>>();
  
  snapshot.forEach(doc => {
    const data = doc.data();
    if (!subjects.has(data.className)) {
      subjects.set(data.className, new Set());
    }
    subjects.get(data.className)!.add(data.subjectName);
  });
  
  return subjects;
};

// Usage
const subjectsMap = await getTeacherSubjects('school-abc', 'teacher-id-123');
subjectsMap.forEach((subjects, className) => {
  console.log(`${className}: ${Array.from(subjects).join(', ')}`);
});
```

---

## 🐛 Troubleshooting

### Issue: Templates not showing in Teacher Dashboard

**Solution:**
1. Check that teacher has `assignedClasses` array in their user document
2. Verify template has correct `assignedTeacherId`
3. Check that template `isActive` is `true`
4. Verify Firestore indexes are created

### Issue: Student not auto-linked to teacher

**Solution:**
1. Ensure teacher is assigned to the student's class
2. Check that `teacherClassSubjects` collection has active records for that class
3. Verify the classId format matches (e.g., "grade-7")

### Issue: Permission denied errors

**Solution:**
1. Update Firestore security rules as shown above
2. Verify user has correct role in auth custom claims
3. Check that schoolId matches between documents

---

## 📚 API Reference

### Service Functions

#### `assignTeacherToClasses()`
Assigns classes and subjects to a teacher.

**Parameters:**
- `teacherId: string` - Teacher's user ID
- `teacherName: string` - Teacher's full name
- `schoolId: string` - School ID
- `assignments: ClassAssignment[]` - Array of class-subject assignments
- `assignedBy: string` - Admin user ID

**Returns:** `Promise<void>`

#### `assignMasterGradeSheetTemplate()`
Assigns a Master Grade Sheet template to a teacher for a specific class and subject.

**Parameters:**
- `templateData: object` - Template assignment data including schoolId, teacherId, classId, subjectId, etc.

**Returns:** `Promise<string>` - Template ID

#### `getTeacherAssignedTemplates()`
Gets all Master Grade Sheet templates assigned to a teacher.

**Parameters:**
- `schoolId: string` - School ID
- `teacherId: string` - Teacher's user ID

**Returns:** `Promise<MasterGradeSheetTemplate[]>`

#### `autoLinkStudentToTeachers()`
Automatically links a student to teachers based on their class assignment.

**Parameters:**
- `studentId: string` - Student's user ID
- `schoolId: string` - School ID
- `classId: string` - Class ID (e.g., "grade-7")
- `grade: number` - Grade number

**Returns:** `Promise<void>`

#### `submitGradeSheet()`
Submits filled grade sheet from teacher to admin.

**Parameters:**
- `submissionData: object` - Grade submission data including studentGrades array

**Returns:** `Promise<string>` - Submission ID

---

## 🎓 Best Practices

1. **Always validate teacher assignments** before assigning templates
2. **Auto-link students immediately** after creation for seamless workflow
3. **Use transaction or batch writes** for large-scale operations
4. **Monitor Firestore usage** - junction tables can grow quickly
5. **Implement proper error handling** for all service function calls
6. **Cache teacher assignments** in state to reduce database reads
7. **Use real-time listeners** for collaborative grading scenarios
8. **Backup grade submissions** before confirming to prevent data loss

---

## 🚀 Next Steps

1. Test the complete flow in your development environment
2. Add validation and error handling as needed
3. Customize UI components to match your design system
4. Add analytics tracking for admin insights
5. Implement batch operations for bulk teacher assignments
6. Add email notifications for template assignments and submissions

---

## 📞 Support

For issues or questions:
- Check the troubleshooting section above
- Review Firestore logs for error details
- Verify all indexes are created
- Test with simple data first before scaling

Good luck with your implementation! 🎉
