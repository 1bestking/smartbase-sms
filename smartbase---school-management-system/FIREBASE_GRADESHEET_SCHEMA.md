# Firebase Collections Schema for Grade Sheet System

## 📋 Collections Structure

### 1. `gradeSheetTemplates` Collection

**Purpose:** Store reusable grade sheet templates created by admins

```javascript
{
  "templateId123": {
    "name": "Smartbase Basic Template",
    "type": "GradeSheet",
    "canvasData": "{...FabricJS JSON...}",
    "createdBy": "adminUID",
    "schoolId": "schoolID",
    "updatedAt": "2025-01-21T10:30:00Z",
    "createdAt": "2025-01-21T10:30:00Z",
    "dimensions": {
      "width": 1000,
      "height": 1400
    },
    "thumbnail": "https://storage.googleapis.com/..."
  }
}
```

### 2. `masterGradeSheets` Collection

**Purpose:** Store master grade sheet assignments to teachers and classes

```javascript
{
  "masterSheetId001": {
    "templateId": "templateId123",
    "name": "Grade 10A Mathematics Master Sheet",
    "assignedToTeacher": "teacherUID001",
    "assignedToTeacherName": "John Smith",
    "assignedClass": "Grade 10A",
    "assignedClassId": "class001",
    "assignedSubject": "Mathematics",
    "assignedSubjectId": "subject001",
    "schoolId": "schoolID",
    "status": "active", // active, submitted, locked
    "canvasData": "{...FabricJS JSON...}",
    "studentGrades": {
      "student001": {
        "name": "Alice Johnson",
        "marks": {
          "term1": 85,
          "term2": 90,
          "average": 87.5
        },
        "remarks": "Excellent progress"
      }
    },
    "createdAt": "2025-01-21T10:30:00Z",
    "updatedAt": "2025-01-21T10:30:00Z",
    "submittedAt": null,
    "lockedAt": null
  }
}
```

### 3. Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Grade Sheet Templates - Admin only
    match /gradeSheetTemplates/{templateId} {
      allow read: if request.auth != null && 
                     (request.auth.token.role == 'admin' || 
                      request.auth.token.role == 'teacher');
      allow write: if request.auth != null && 
                      request.auth.token.role == 'admin' &&
                      request.resource.data.schoolId == request.auth.token.schoolId;
    }
    
    // Master Grade Sheets - Admin and assigned teacher
    match /masterGradeSheets/{sheetId} {
      allow read: if request.auth != null && 
                     (request.auth.token.role == 'admin' ||
                      resource.data.assignedToTeacher == request.auth.uid);
      allow create: if request.auth != null && 
                       request.auth.token.role == 'admin' &&
                       request.resource.data.schoolId == request.auth.token.schoolId;
      allow update: if request.auth != null && 
                       (request.auth.token.role == 'admin' ||
                        (resource.data.assignedToTeacher == request.auth.uid && 
                         resource.data.status != 'locked'));
      allow delete: if request.auth != null && 
                       request.auth.token.role == 'admin';
    }
  }
}
```

## 🔄 Data Flow

1. **Admin creates template** → Saves to `gradeSheetTemplates`
2. **Admin assigns to teacher** → Creates entry in `masterGradeSheets`
3. **Teacher accesses** → Queries `masterGradeSheets` where `assignedToTeacher == teacherUID`
4. **Teacher edits grades** → Updates `studentGrades` field
5. **Teacher submits** → Sets `status: "submitted"` and `submittedAt`
6. **Admin reviews** → Can lock sheet by setting `status: "locked"`

## 📊 Query Examples

### Get templates for school
```javascript
const templates = await getDocs(
  query(
    collection(db, 'gradeSheetTemplates'),
    where('schoolId', '==', schoolId)
  )
);
```

### Get teacher's assigned sheets
```javascript
const sheets = await getDocs(
  query(
    collection(db, 'masterGradeSheets'),
    where('assignedToTeacher', '==', teacherUID),
    where('status', '==', 'active')
  )
);
```
