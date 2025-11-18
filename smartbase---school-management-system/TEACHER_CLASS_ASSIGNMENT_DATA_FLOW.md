# Teacher Class Assignment Data Flow

## ✅ Fixed: Gradebook Now Shows Same Classes as Dashboard

### Problem
The teacher dashboard was showing assigned classes, but the gradebook was showing "No classes assigned."

### Root Cause
The dashboard and gradebook were using different data sources:
- **Dashboard**: Used `useTeacherAssignments` hook → `teacherClassSubjects` collection
- **Gradebook**: Directly queried `teacherAssignments` collection (which might not exist)

### Solution
Updated `EnhancedGradebook` to use the **same hook** as the dashboard (`useTeacherAssignments`).

---

## Data Sources (Priority Order)

### 1. Primary: `teacherClassSubjects` Collection (Junction Table)

**Structure:**
```json
{
  "id": "junction_record_id",
  "teacherId": "teacher_uid",
  "schoolId": "school_001",
  "classId": "class_10a",
  "className": "Class 10-A",
  "grade": 10,
  "subjectId": "math_001",
  "subjectName": "Mathematics",
  "isActive": true
}
```

**Query:**
```javascript
teacherClassSubjects
  .where('schoolId', '==', schoolId)
  .where('teacherId', '==', teacherId)
  .where('isActive', '==', true)
```

**Advantages:**
- Many-to-many relationship (teacher → classes → subjects)
- Can assign different teachers to different subjects in same class
- Active/inactive status per assignment
- Most flexible and scalable

---

### 2. Fallback: User Document `assignedClasses` Field

**Structure:**
```json
{
  "id": "teacher_uid",
  "role": "teacher",
  "schoolId": "school_001",
  "assignedClasses": [
    {
      "classId": "class_10a",
      "className": "Class 10-A",
      "grade": 10,
      "subjects": [
        {
          "subjectId": "math_001",
          "subjectName": "Mathematics"
        },
        {
          "subjectId": "physics_001",
          "subjectName": "Physics"
        }
      ]
    }
  ]
}
```

**When Used:**
- If `teacherClassSubjects` returns no results
- Simpler setup for testing
- Quick way to assign classes without creating junction records

---

## Current Implementation

### Hook: `useTeacherAssignments`

**Location:** `hooks/useTeacherAssignments.ts`

**Usage:**
```typescript
const { assignedClasses, gradesAssigned, subjects, loading, error } = 
  useTeacherAssignments(teacherId, schoolId);
```

**Returns:**
- `assignedClasses`: Array of `ClassAssignment` objects
- `gradesAssigned`: Unique array of grade numbers (e.g., [10, 11, 12])
- `subjects`: Unique array of subject names (e.g., ["Mathematics", "Physics"])
- `classSubjectMappings`: Raw junction table records
- `loading`: Boolean
- `error`: Error object or null

**Used By:**
- ✅ `EnhancedTeacherOverview` (Dashboard)
- ✅ `EnhancedGradebook` (Gradebook)
- ✅ `useTeacherStudents` hook

---

## How to Assign Classes to Teachers

### Option 1: Using Junction Table (Recommended)

Create documents in `teacherClassSubjects`:

```javascript
// Example: Assign Math and Physics to Teacher for Class 10-A
await addDoc(collection(db, 'teacherClassSubjects'), {
  teacherId: 'teacher_uid',
  schoolId: 'school_001',
  classId: 'class_10a',
  className: 'Class 10-A',
  grade: 10,
  subjectId: 'math_001',
  subjectName: 'Mathematics',
  isActive: true,
  assignedAt: serverTimestamp(),
  assignedBy: 'admin_uid'
});

await addDoc(collection(db, 'teacherClassSubjects'), {
  teacherId: 'teacher_uid',
  schoolId: 'school_001',
  classId: 'class_10a',
  className: 'Class 10-A',
  grade: 10,
  subjectId: 'physics_001',
  subjectName: 'Physics',
  isActive: true,
  assignedAt: serverTimestamp(),
  assignedBy: 'admin_uid'
});
```

### Option 2: Using User Document (Simple/Testing)

Update the teacher's user document:

```javascript
await updateDoc(doc(db, 'users', 'teacher_uid'), {
  assignedClasses: [
    {
      classId: 'class_10a',
      className: 'Class 10-A',
      grade: 10,
      subjects: [
        { subjectId: 'math_001', subjectName: 'Mathematics' },
        { subjectId: 'physics_001', subjectName: 'Physics' }
      ]
    }
  ]
});
```

---

## Debugging Guide

### Check What Data Exists

**1. Check Console Logs:**

The hook outputs detailed logs:
```
🔍 useTeacherAssignments: Starting fetch
📊 teacherClassSubjects found: 2 records
📝 Junction record: {...}
👤 User data: {...}
📚 User assignedClasses: [...]
✅ Final assignedClasses count: 1
```

**2. Verify in Firestore:**

Check these locations in order:
1. `teacherClassSubjects` collection → filter by teacherId
2. `users/{teacherId}` → check `assignedClasses` field

**3. Common Issues:**

❌ **"No classes assigned"**
- No data in `teacherClassSubjects` AND no `assignedClasses` in user doc
- Solution: Create junction records or update user doc

❌ **"Classes show in dashboard but not gradebook"**
- This is now FIXED - both use same hook

❌ **"Some classes missing"**
- Check `isActive` flag in junction records (must be `true`)
- Check `schoolId` matches exactly

---

## Testing Checklist

✅ **Teacher Dashboard shows classes**
- Open teacher dashboard
- Should see stats: Total Classes, Subjects, Students
- Should see class cards with subjects

✅ **Gradebook shows same classes**
- Go to Gradebook tab
- Class dropdown should show same classes as dashboard
- Select a class → subjects should appear

✅ **Students load correctly**
- After selecting class and subject
- Should show list of students in that grade

✅ **Grade submission works**
- Enter grades for students
- Click "Submit for Approval"
- Should succeed without errors

---

## Data Consistency Rules

1. **SchoolId must match** across all records
2. **Grade numbers must match** between class assignment and students
3. **Subject names must be consistent** (case-sensitive)
4. **ClassId should be unique** per school per class
5. **isActive flag** determines visibility

---

## Migration Path

If you have existing teachers with no data:

### Quick Setup (Testing):
```javascript
// Update user document
await updateDoc(doc(db, 'users', teacherId), {
  assignedClasses: [/* ... */]
});
```

### Production Setup:
```javascript
// Create junction records
// This allows for more flexibility and better data management
for (const assignment of assignments) {
  await addDoc(collection(db, 'teacherClassSubjects'), {
    teacherId,
    schoolId,
    classId: assignment.classId,
    className: assignment.className,
    grade: assignment.grade,
    subjectId: assignment.subjectId,
    subjectName: assignment.subjectName,
    isActive: true,
    assignedAt: serverTimestamp(),
    assignedBy: adminId
  });
}
```

---

## Summary

✅ **Fixed**: EnhancedGradebook now uses `useTeacherAssignments` hook  
✅ **Consistent**: Dashboard and Gradebook use same data source  
✅ **Flexible**: Supports two data models (junction table + user field)  
✅ **Debuggable**: Comprehensive console logging  
✅ **Production-ready**: Real-time updates via Firestore snapshots  

**Both dashboard and gradebook will now show the same classes!**
