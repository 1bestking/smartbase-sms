# Academic Management Data Structure

## Firestore Collections Schema

### 1. **users** Collection (Extended Teacher Fields)
```typescript
{
  id: string;
  schoolId: string;
  role: 'teacher' | 'student' | 'admin';
  firstName: string;
  lastName: string;
  email: string;
  
  // Teacher-specific fields
  assignedClasses?: ClassAssignment[];  // Array of class-subject mappings
  gradesAssigned?: number[];            // Quick reference for grades [7, 8, 9]
  subjects?: string[];                  // Quick reference for subjects
  
  // Student-specific fields
  grade?: number;                       // Student's grade level
  classId?: string;                     // Reference to class document
  assignedTeacherId?: string;           // Auto-assigned teacher ID
}

interface ClassAssignment {
  classId: string;           // e.g., "grade-7"
  className: string;         // e.g., "Grade 7"
  grade: number;            // e.g., 7
  subjects: SubjectAssignment[];
}

interface SubjectAssignment {
  subjectId: string;        // e.g., "math-7"
  subjectName: string;      // e.g., "Mathematics"
  isActive: boolean;
}
```

### 2. **classes** Collection
```typescript
{
  id: string;               // e.g., "grade-7"
  schoolId: string;
  name: string;             // e.g., "Grade 7"
  grade: number;            // 7
  academicYear: string;     // "2024-2025"
  assignedTeachers: string[]; // Teacher IDs
  subjects: string[];       // Subject IDs
  studentCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
```

### 3. **subjects** Collection
```typescript
{
  id: string;               // e.g., "math-7"
  schoolId: string;
  name: string;             // "Mathematics"
  classId: string;          // "grade-7"
  grade: number;            // 7
  assignedTeachers: string[]; // Multiple teachers can teach same subject
  isActive: boolean;
  createdAt: string;
}
```

### 4. **masterGradeSheetTemplates** Collection
```typescript
{
  id: string;
  schoolId: string;
  name: string;             // "Master Grade Sheet - Grade 7 Math"
  type: 'master';
  elements: CanvasElement[]; // Grade sheet design elements
  
  // Assignment info
  assignedTeacherId: string;
  teacherName: string;
  classId: string;
  className: string;
  grade: number;
  subjectId: string;
  subjectName: string;
  
  academicYear: string;
  status: 'assigned' | 'in-progress' | 'submitted' | 'approved';
  
  assignedAt: string;
  assignedBy: string;       // Admin ID
  
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
```

### 5. **gradeSheetSubmissions** Collection
```typescript
{
  id: string;
  schoolId: string;
  templateId: string;       // Reference to masterGradeSheetTemplate
  teacherId: string;
  teacherName: string;
  classId: string;
  className: string;
  grade: number;
  subjectId: string;
  subjectName: string;
  academicYear: string;
  
  // Student grades data
  studentGrades: StudentGradeData[];
  
  status: 'draft' | 'submitted' | 'confirmed' | 'published';
  submittedAt?: string;
  confirmedAt?: string;
  confirmedBy?: string;
  
  createdAt: string;
  updatedAt: string;
}

interface StudentGradeData {
  studentId: string;
  studentName: string;
  grades: { [columnId: string]: number | string };
  total?: number;
  average?: number;
  comments?: string;
}
```

### 6. **teacherClassSubjects** Collection (Junction Table)
```typescript
{
  id: string;
  schoolId: string;
  teacherId: string;
  teacherName: string;
  classId: string;
  className: string;
  grade: number;
  subjectId: string;
  subjectName: string;
  academicYear: string;
  isActive: boolean;
  assignedAt: string;
  assignedBy: string;
}
```

## Data Flow Examples

### Admin Assigns Teacher to Class + Subjects
```typescript
// 1. Create/Update teacher document
await updateDoc(doc(db, 'users', teacherId), {
  assignedClasses: [
    {
      classId: 'grade-7',
      className: 'Grade 7',
      grade: 7,
      subjects: [
        { subjectId: 'math-7', subjectName: 'Mathematics', isActive: true },
        { subjectId: 'english-7', subjectName: 'English', isActive: true }
      ]
    }
  ],
  gradesAssigned: [7],
  subjects: ['Mathematics', 'English']
});

// 2. Create junction records
for each class-subject pair:
  await addDoc(collection(db, 'teacherClassSubjects'), {
    teacherId, classId, subjectId, ...
  });

// 3. Update class document
await updateDoc(doc(db, 'classes', classId), {
  assignedTeachers: arrayUnion(teacherId)
});
```

### Admin Assigns Master Grade Sheet Template
```typescript
// 1. Fetch teacher's assigned classes and subjects
const teacher = await getDoc(doc(db, 'users', teacherId));
const assignedClasses = teacher.data().assignedClasses;

// 2. Admin selects class and subject from dropdown
// 3. Create template assignment
await addDoc(collection(db, 'masterGradeSheetTemplates'), {
  assignedTeacherId: teacherId,
  classId: selectedClass.classId,
  subjectId: selectedSubject.subjectId,
  status: 'assigned',
  assignedBy: adminId,
  ...
});
```

### Student Auto-Links to Teacher
```typescript
// When admin creates student with class assignment
await addDoc(collection(db, 'users'), {
  role: 'student',
  grade: 7,
  classId: 'grade-7',
  ...
});

// Cloud Function or client-side logic:
// 1. Query teachers assigned to this class
const teachersQuery = query(
  collection(db, 'teacherClassSubjects'),
  where('classId', '==', 'grade-7'),
  where('isActive', '==', true)
);
const teachers = await getDocs(teachersQuery);

// 2. Update student with primary teacher
if (!teachers.empty) {
  await updateDoc(doc(db, 'users', studentId), {
    assignedTeacherId: teachers.docs[0].data().teacherId
  });
}
```

## Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Teachers can read their own assignments
    match /masterGradeSheetTemplates/{templateId} {
      allow read: if request.auth != null && 
        (resource.data.assignedTeacherId == request.auth.uid ||
         request.auth.token.role == 'admin');
      allow write: if request.auth.token.role == 'admin';
    }
    
    // Teachers can submit grades
    match /gradeSheetSubmissions/{submissionId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && 
        request.resource.data.teacherId == request.auth.uid;
      allow update: if request.auth != null && 
        (resource.data.teacherId == request.auth.uid ||
         request.auth.token.role == 'admin');
    }
    
    // Teachers can read their class assignments
    match /teacherClassSubjects/{assignmentId} {
      allow read: if request.auth != null && 
        (resource.data.teacherId == request.auth.uid ||
         request.auth.token.role == 'admin');
      allow write: if request.auth.token.role == 'admin';
    }
  }
}
```

## Indexes Required

Create these composite indexes in Firebase Console or firestore.indexes.json:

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
