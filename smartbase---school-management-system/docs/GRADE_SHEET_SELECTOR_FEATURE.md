# Grade Sheet Selector Feature

## Overview

The **Grade Sheet Selector** is a comprehensive feature that allows administrators to assign grade sheet templates to multiple classes at once. When a template is assigned to specific classes (e.g., Grade 5, Grade 6, and Grade 7), all students within those classes will automatically see that template as their assigned grade sheet.

## Key Components

### 1. GradeSheetSelectorModal
**Location:** `components/dashboard/academics/GradeSheetSelectorModal.tsx`

A modal component that displays all available classes in the school, allowing admins to:
- View all classes organized by grade level
- Select single or multiple classes using checkboxes
- Search and filter classes
- See which classes already have assigned templates
- Proceed to the template library with selected classes

**Features:**
- ✅ Multi-select with checkboxes
- ✅ Select All / Deselect All functionality
- ✅ Real-time search and filtering
- ✅ Shows current template assignments
- ✅ Sorted by grade level
- ✅ Responsive design

### 2. Student Grade Sheet Service
**Location:** `services/studentGradeSheetService.ts`

Core service handling all grade sheet assignment logic:

**Main Functions:**
- `assignTemplateToClasses()` - Assigns a template to multiple classes
- `getClassTemplateAssignment()` - Gets the assigned template for a specific class
- `getAllClassAssignments()` - Gets all template assignments for a school
- `getStudentGradeSheet()` - Gets the grade sheet for a specific student based on their class
- `removeClassTemplateAssignment()` - Removes a template assignment from a class
- `getClassesUsingTemplate()` - Gets all classes using a specific template

**Firebase Collection:**
- `studentGradeSheetAssignments` - Stores class-to-template mappings
- Document ID format: `{schoolId}_{classId}`

### 3. Enhanced Template Library
**Location:** `components/dashboard/academics/TemplateLibrary.tsx`

Updated to support student grade sheet assignments:

**New Features:**
- Displays a banner when classes are selected showing which classes will receive the assignment
- "Assign to Students" button replaces normal "Assign" button when in grade sheet mode
- Visual feedback showing selected classes
- Automatic toast notifications on successful assignment

### 4. Student Grade Sheet Hook
**Location:** `hooks/useStudentGradeSheet.ts`

React hook for student dashboard integration:

```typescript
const { gradeSheet, template, loading, error, hasAssignedTemplate } = useStudentGradeSheet(
  schoolId,
  studentId,
  studentClassId
);
```

Returns:
- `gradeSheet` - Assignment metadata
- `template` - Full template with elements
- `loading` - Loading state
- `error` - Error message if any
- `hasAssignedTemplate` - Boolean indicating if template exists

## User Flow

### Admin Workflow

1. **Open Grade Sheet Selector**
   - Admin clicks the "Student Grade Sheets" floating action button on the dashboard
   - The GradeSheetSelectorModal opens showing all classes

2. **Select Classes**
   - Admin can select one or multiple classes
   - Search functionality helps find specific classes
   - Current template assignments are shown for each class

3. **Navigate to Templates**
   - Admin clicks "Proceed to Templates"
   - Navigates to Template Library with selected classes context
   - A banner shows which classes are selected

4. **Assign Template**
   - Admin clicks "Assign to Students" on desired template
   - Template is automatically assigned to all selected classes
   - Success toast shows confirmation

5. **Automatic Student Access**
   - All students in the selected classes immediately have access to the template
   - No further action needed

### Student Workflow

1. **Login to Dashboard**
   - Student logs into their account

2. **Automatic Template Loading**
   - System checks student's class assignment
   - Retrieves the assigned grade sheet template for that class
   - Template is loaded and ready to use

3. **View Grade Sheet**
   - Student sees their assigned grade sheet template
   - Can view grades as they're published by teachers

## Firebase Data Structure

### studentGradeSheetAssignments Collection

```javascript
{
  "gXz6L5xv4limb7OV68Fj_69M543YTuIeN35s8nsNY": {
    schoolId: "gXz6L5xv4limb7OV68Fj",
    classId: "69M543YTuIeN35s8nsNY",
    className: "Grade 11 A",
    gradeLevel: 11,
    templateId: "template_xyz123",
    templateName: "Q1 Grade Sheet",
    assignedBy: "userId123",
    assignedByName: "John Admin",
    assignedAt: Timestamp,
    updatedAt: Timestamp
  }
}
```

## Integration Guide

### For Student Dashboard

```typescript
import { useStudentGradeSheet } from '../hooks/useStudentGradeSheet';

function StudentDashboard({ student }) {
  const { template, loading, hasAssignedTemplate } = useStudentGradeSheet(
    student.schoolId,
    student.id,
    student.classId
  );

  if (loading) return <LoadingSpinner />;
  
  if (!hasAssignedTemplate) {
    return <div>No grade sheet assigned yet</div>;
  }

  return <GradeSheetViewer template={template} />;
}
```

### For Custom Admin Views

```typescript
import { getAllClassAssignments } from '../services/studentGradeSheetService';

async function loadAssignments() {
  const assignments = await getAllClassAssignments(schoolId);
  
  // Process assignments
  assignments.forEach(assignment => {
    console.log(`${assignment.className} uses ${assignment.templateName}`);
  });
}
```

## Benefits

✅ **Bulk Assignment** - Assign templates to multiple classes at once
✅ **Real-time Updates** - Students see templates immediately after assignment
✅ **No Manual Work** - Automatic template distribution to all students
✅ **Centralized Management** - Single place to manage all grade sheet assignments
✅ **Visual Feedback** - Clear indication of which classes have templates
✅ **Flexibility** - Easy to reassign or update templates as needed

## Security Considerations

- Firestore security rules should restrict write access to admin/super-admin roles
- Students have read-only access to their assigned templates
- Class assignments are validated against school membership

## Future Enhancements

- [ ] Bulk template unassignment
- [ ] Template change notifications to students
- [ ] Assignment history and audit log
- [ ] Template usage analytics per class
- [ ] Schedule template assignments for future dates

## Testing Checklist

- [ ] Select single class and assign template
- [ ] Select multiple classes and assign template
- [ ] Search for classes in selector modal
- [ ] Verify student can see assigned template
- [ ] Reassign different template to same class
- [ ] Remove template assignment
- [ ] Test with classes at different grade levels
- [ ] Verify toast notifications appear correctly
- [ ] Test responsive design on mobile devices
- [ ] Verify security rules prevent unauthorized access

## Support

For issues or questions about this feature, please refer to:
- Service file: `services/studentGradeSheetService.ts`
- Modal component: `components/dashboard/academics/GradeSheetSelectorModal.tsx`
- Integration: `components/dashboard/Academics.tsx`
