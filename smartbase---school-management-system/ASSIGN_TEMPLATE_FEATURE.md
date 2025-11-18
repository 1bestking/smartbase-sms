# Assign Template Feature - Complete Implementation

## Overview

The "Assign Template" modal in the Academics section automatically populates the **Class** and **Subject** dropdowns based on the instructor's assigned grades and subjects from their profile.

## How It Works

### Step 1: Admin Creates a Teacher

**Location:** Admin Dashboard → Manage User → Create New User

When creating a teacher, the admin fills in:

```
Role: Teacher
First Name: John
Last Name: Doe
Subjects (comma-separated): Physics, Mathematics, Chemistry
Assigned Grades (comma-separated): 10, 11, 12
Degree: M.Sc. Physics
Experience: 5
```

**What happens:**
- Data is sent to Firebase Cloud Function `createSchoolUser`
- Teacher profile is saved with:
  ```json
  {
    "firstName": "John",
    "lastName": "Doe",
    "role": "teacher",
    "subjects": ["Physics", "Mathematics", "Chemistry"],
    "gradesAssigned": [10, 11, 12],
    "degree": "M.Sc. Physics",
    "experience": 5
  }
  ```

### Step 2: Assign Template to Teacher

**Location:** Admin Dashboard → Academics → Template Management → Assign to Teacher

The modal contains three key fields:

#### 1. **Instructor Field** (Dropdown)
- Shows all registered teachers from the school
- Displays: `John Doe`, `Jane Smith`, etc.
- Multiple instructors can be selected from the list

#### 2. **Class Field** (Dropdown - Auto-populated)
- **Disabled** until an instructor is selected
- Automatically shows the **grades assigned** to the selected instructor
- Example: If John Doe has `gradesAssigned: [10, 11, 12]`, dropdown shows:
  - Grade 10
  - Grade 11
  - Grade 12

#### 3. **Subject Field** (Dropdown - Auto-populated)
- **Disabled** until an instructor is selected
- Automatically shows the **subjects assigned** to the selected instructor
- Example: If John Doe has `subjects: ["Physics", "Mathematics", "Chemistry"]`, dropdown shows:
  - Physics
  - Mathematics
  - Chemistry

### Step 3: Template Assignment Flow

1. **Select Template** → Choose from available templates
2. **Select Instructor** → Choose "John Doe"
3. **Class dropdown automatically populates** with:
   - Grade 10
   - Grade 11
   - Grade 12
4. **Subject dropdown automatically populates** with:
   - Physics
   - Mathematics
   - Chemistry
5. **Select Class** → "Grade 10"
6. **Select Subject** → "Physics"
7. **Submit** → Template assigned to John Doe for Physics in Grade 10

## Data Structure

### Teacher Profile in Firebase
```json
{
  "id": "teacher123",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@school.com",
  "role": "teacher",
  "schoolId": "school456",
  "subjects": ["Physics", "Mathematics", "Chemistry"],
  "gradesAssigned": [10, 11, 12],
  "degree": "M.Sc. Physics",
  "experience": 5,
  "createdAt": "2024-01-15T10:00:00Z"
}
```

### Template Assignment in Firebase
```json
{
  "id": "assignment789",
  "schoolId": "school456",
  "templateId": "template001",
  "templateName": "Physics Grade Sheet Q1",
  "teacherId": "teacher123",
  "teacherName": "John Doe",
  "classId": "Grade 10",
  "className": "Class Grade 10",
  "subject": "Physics",
  "academicYear": "2024/2025",
  "academicTerm": "First Term",
  "status": "assigned",
  "assignedBy": "admin001",
  "assignedByName": "School Admin",
  "assignedAt": "2024-01-20T14:30:00Z"
}
```

## Implementation Details

### File: `components/dashboard/academics/TemplateManagement.tsx`

#### State Management (Lines 43-46)
```typescript
// Get selected teacher's classes (grades) and subjects
const selectedTeacher = teachers.find((t: any) => t.id === assignmentForm.teacherId);
const teacherClasses = selectedTeacher?.gradesAssigned || []; // Classes are the grades assigned
const teacherSubjects = selectedTeacher?.subjects || [];
```

#### Instructor Dropdown (Lines 531-551)
```typescript
<select
  value={assignmentForm.teacherId}
  onChange={(e) => {
    // Reset class and subject when teacher changes
    setAssignmentForm(prev => ({ 
      ...prev, 
      teacherId: e.target.value,
      classId: '',
      subject: ''
    }));
  }}
  required
>
  <option value="">Select an instructor...</option>
  {teachers.map((teacher: any) => (
    <option key={teacher.id} value={teacher.id}>
      {teacher.firstName} {teacher.lastName}
    </option>
  ))}
</select>
```

#### Class Dropdown (Lines 557-575)
```typescript
<select
  value={assignmentForm.classId}
  onChange={(e) => setAssignmentForm(prev => ({ ...prev, classId: e.target.value }))}
  required
  disabled={!assignmentForm.teacherId}
>
  <option value="">{!assignmentForm.teacherId ? 'Select instructor first...' : 'Select a class...'}</option>
  {teacherClasses.map((grade: number) => (
    <option key={grade} value={`Grade ${grade}`}>
      Grade {grade}
    </option>
  ))}
</select>
{assignmentForm.teacherId && teacherClasses.length === 0 && (
  <p className="text-xs text-red-600 mt-1">⚠️ This instructor has no classes assigned</p>
)}
```

#### Subject Dropdown (Lines 577-595)
```typescript
<select
  value={assignmentForm.subject}
  onChange={(e) => setAssignmentForm(prev => ({ ...prev, subject: e.target.value }))}
  required
  disabled={!assignmentForm.teacherId}
>
  <option value="">{!assignmentForm.teacherId ? 'Select instructor first...' : 'Select a subject...'}</option>
  {teacherSubjects.map((subject: string) => (
    <option key={subject} value={subject}>
      {subject}
    </option>
  ))}
</select>
{assignmentForm.teacherId && teacherSubjects.length === 0 && (
  <p className="text-xs text-red-600 mt-1">⚠️ This instructor has no subjects assigned</p>
)}
```

## Key Features

### 1. **Automatic Population**
- Class and Subject dropdowns automatically populate when an instructor is selected
- No manual typing required
- Data comes directly from the instructor's profile

### 2. **Field Dependencies**
- Class and Subject fields are **disabled** until an instructor is selected
- Selecting a different instructor **clears** the Class and Subject selections
- Prevents invalid assignments

### 3. **Validation & Warnings**
- Shows warning if instructor has no classes assigned: "⚠️ This instructor has no classes assigned"
- Shows warning if instructor has no subjects assigned: "⚠️ This instructor has no subjects assigned"
- Prevents form submission if required fields are missing

### 4. **Data Consistency**
- Classes and subjects always match what's assigned to the instructor
- No typos or inconsistencies
- Standardized format (e.g., "Grade 10" instead of "10", "10A", "Class 10")

## Testing Checklist

### Test 1: Create Teacher and Assign Template

- [ ] Create a teacher with:
  - Subjects: "Physics, Mathematics, Chemistry"
  - Assigned Grades: "10, 11, 12"
- [ ] Navigate to Academics → Template Management
- [ ] Click "Assign to Teacher"
- [ ] Verify instructor dropdown shows the teacher
- [ ] Select the teacher
- [ ] Verify Class dropdown shows: Grade 10, Grade 11, Grade 12
- [ ] Verify Subject dropdown shows: Physics, Mathematics, Chemistry
- [ ] Select a class and subject
- [ ] Submit assignment
- [ ] Verify assignment is created in Firebase

### Test 2: Teacher with No Classes/Subjects

- [ ] Create a teacher WITHOUT subjects and grades
- [ ] Try to assign a template to this teacher
- [ ] Verify warning messages appear
- [ ] Verify dropdowns are empty
- [ ] Verify form cannot be submitted

### Test 3: Switching Instructors

- [ ] Select Instructor A
- [ ] Select a class and subject for Instructor A
- [ ] Change to Instructor B
- [ ] Verify class and subject fields are cleared
- [ ] Verify dropdowns show Instructor B's classes and subjects

### Test 4: Multiple Template Assignments

- [ ] Assign same template to multiple instructors
- [ ] Assign same template to same instructor for different classes
- [ ] Assign same template to same instructor for different subjects
- [ ] Verify all assignments are saved correctly

## Benefits

✅ **No Manual Typing** - Everything is selected from dropdowns  
✅ **Data Validation** - Only valid class/subject combinations can be assigned  
✅ **No Typos** - Consistent data across the system  
✅ **User-Friendly** - Clear instructions and warnings  
✅ **Automatic Detection** - Classes and subjects detected from teacher profile  
✅ **Scalability** - Easy to add more instructors, classes, or subjects

## Troubleshooting

### Issue: Dropdowns are empty after selecting instructor
**Cause:** Instructor profile doesn't have subjects or grades assigned  
**Solution:** Edit the instructor's profile and add subjects and grades

### Issue: Instructor doesn't appear in the dropdown
**Cause:** User role is not set to "teacher" or user belongs to different school  
**Solution:** Verify user role is "teacher" and schoolId matches

### Issue: Changes to instructor profile don't appear
**Cause:** Cloud Function not deployed or profile not saved correctly  
**Solution:** 
1. Verify Cloud Function is deployed: `firebase deploy --only functions:updateSchoolUser`
2. Re-edit instructor profile to save changes
3. Check Firebase Console to verify data

### Issue: Template assignment fails
**Cause:** Missing required fields or invalid data  
**Solution:** Verify all fields are filled and instructor has valid profile data

## Related Documentation

- [USER_REGISTRATION_FIREBASE_FIX.md](./USER_REGISTRATION_FIREBASE_FIX.md) - How teacher data is saved to Firebase
- [functions/src/index.ts](./functions/src/index.ts) - Cloud Functions for user management

## Summary

This feature ensures that template assignments are:
- ✅ Based on actual instructor capabilities
- ✅ Validated and consistent
- ✅ Easy to manage for administrators
- ✅ Automatically populated from teacher profiles

The system prevents invalid assignments and ensures data integrity across the platform.
