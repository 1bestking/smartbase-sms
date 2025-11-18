# Bug Fix: Malformed classId in Teacher-Class Assignments

## Problem
The gradebook query was using a malformed `classId` containing "undefined" instead of the actual `schoolId`, causing template assignments to not be found for teachers.

### Example of the Issue
- **Expected classId**: `wEuNSEqRVFRWUxamD7iM_grade2_A`
- **Actual classId**: `undefined_grade2_A`

This caused queries in the gradebook to fail to match any documents, resulting in teachers not seeing their assigned templates.

## Root Cause
The `TeacherClassAssignmentForm` component requires a `schoolId` prop to construct proper classIds. However, in the following places, this prop was not being passed:

1. `src/pages/AdminTeacherAssignment.tsx`
2. `src/examples/TemplateAssignmentExample.tsx`

When `schoolId` was undefined, the classId construction on line 282 of `TeacherClassAssignmentForm.tsx` resulted in:
```typescript
const classId = `${schoolId}_grade${assignment.grade}${assignment.section ? `_${assignment.section}` : ''}`;
// When schoolId is undefined: "undefined_grade2_A"
```

## Solution

### Changes Made

#### 1. Updated `src/pages/AdminTeacherAssignment.tsx`
- Added import for `useAuth` hook
- Retrieved `user.schoolId` from auth context
- Passed `schoolId` prop to `TeacherClassAssignmentForm`

```typescript
import { useAuth } from '../context/AuthContext';

export const AdminTeacherAssignment: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // ...
  
  <TeacherClassAssignmentForm
    teacherId={teacherInfo.id}
    teacherName={teacherInfo.name}
    schoolId={user?.schoolId || ''}
    onSubmit={handleAssignmentComplete}
  />
}
```

#### 2. Updated `src/examples/TemplateAssignmentExample.tsx`
- Added import for `useAuth` hook
- Retrieved `user.schoolId` from auth context
- Passed `schoolId` prop to `TeacherClassAssignmentForm`

```typescript
import { useAuth } from '../context/AuthContext';

export const AdminTeacherManagementPage: React.FC = () => {
  const [selectedTeacher, setSelectedTeacher] = useState<any>(null);
  const { user } = useAuth();
  
  // ...
  
  <TeacherClassAssignmentForm
    teacherId={selectedTeacher.id}
    teacherName={selectedTeacher.name}
    schoolId={user?.schoolId || ''}
    onSubmit={handleAssignmentComplete}
  />
}
```

#### 3. Added Validation in `src/components/admin/TeacherClassAssignmentForm.tsx`
- Added schoolId validation at the beginning of `handleSubmit` function
- Shows error toast if schoolId is missing
- Prevents creation of malformed teacher-class assignments

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  // Validate schoolId before proceeding
  if (!schoolId) {
    toast.error('School ID is missing. Cannot create teacher assignments.');
    console.error('❌ schoolId is undefined or empty');
    return;
  }
  
  setIsSubmitting(true);
  // ... rest of submission logic
}
```

- Removed unnecessary conditional check `if (schoolId)` after validation
- Simplified template assignment logic since schoolId is now guaranteed

## Impact

### Fixed Issues
1. ✅ Teacher-class assignments now create correct classIds with proper schoolId
2. ✅ Gradebook queries will now find assigned templates correctly
3. ✅ Teacher dashboards will display proper class assignments

### Data Migration
**Important**: Existing teacher-class assignments with malformed classIds (containing "undefined") need to be updated in the database.

#### Option 1: Manual Update
Admin users should:
1. Go to teacher management
2. Re-assign teachers to their classes
3. The form will automatically delete old assignments and create new ones with correct classIds

#### Option 2: Database Script (Recommended for bulk updates)
Create a migration script to update existing `teacherClassSubjects` documents:

```javascript
// Migration script (run once in Firebase console or as Cloud Function)
const teacherClassSubjects = await db.collection('teacherClassSubjects')
  .where('classId', '>=', 'undefined_')
  .where('classId', '<', 'undefined_\uf8ff')
  .get();

const batch = db.batch();
teacherClassSubjects.forEach(doc => {
  const data = doc.data();
  const schoolId = data.schoolId;
  
  if (schoolId && data.classId.startsWith('undefined_')) {
    // Reconstruct correct classId
    const classPart = data.classId.replace('undefined_', '');
    const newClassId = `${schoolId}_${classPart}`;
    
    batch.update(doc.ref, {
      classId: newClassId,
      subjectId: `${newClassId}-${data.subjectName}`
    });
  }
});

await batch.commit();
```

## Testing Checklist

- [ ] New teacher assignments create correct classIds
- [ ] Gradebook queries find assigned templates
- [ ] Teacher dashboard shows correct classes
- [ ] Form shows validation error if schoolId is missing
- [ ] Existing assignments can be updated by re-assigning

## Files Modified

1. `src/pages/AdminTeacherAssignment.tsx`
2. `src/examples/TemplateAssignmentExample.tsx`
3. `src/components/admin/TeacherClassAssignmentForm.tsx`

## Related Issues

This fix resolves the gradebook template query issue where teachers couldn't see their assigned templates due to classId mismatch.
