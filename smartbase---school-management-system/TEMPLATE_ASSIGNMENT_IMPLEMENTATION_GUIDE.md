# Template Assignment Feature - Implementation Guide

## Overview

This feature allows admins to assign grading templates to teachers when assigning classes and subjects. When teachers click on a subject, they automatically see their assigned template for grade entry.

## Files Created

### 1. **TemplateSelectionModal.tsx**
Location: `src/components/admin/TemplateSelectionModal.tsx`

A modal component that displays all available academic templates and allows admins to select one for assignment to a specific class and subject.

**Features:**
- Search functionality to filter templates
- Visual preview of templates
- Option to assign "No Template" (let teacher choose)
- Displays template metadata (name, type, creator)

### 2. **TeacherClassAssignmentForm.tsx**
Location: `src/components/admin/TeacherClassAssignmentForm.tsx`

The main form component for admins to assign teachers to classes with integrated template selection.

**Features:**
- Grade and section selection
- Subject selection with template assignment
- Visual indicators for selected subjects and assigned templates
- Support for multiple class assignments
- Auto-saves template assignments to Firebase

### 3. **AssignedTemplateView.tsx**
Location: `src/components/teacher/AssignedTemplateView.tsx`

Component for teachers to view and work with their assigned templates when clicking on a subject.

**Features:**
- Loads the assigned template for the selected subject
- Excel-like interface for entering grades and student names
- Auto-save functionality
- Status tracking (Assigned, In Progress, Completed)
- Error handling for missing templates

## Database Structure

### Collection: `teacherTemplateAssignments`

Documents in this collection store the relationship between teachers, classes, subjects, and templates:

```typescript
{
  id: string;
  schoolId: string;
  templateId: string;
  templateName: string;
  teacherId: string;
  teacherName: string;
  classId: string;
  className: string;
  grade: number;
  subject: string;  // e.g., "Mathematics", "English"
  elements: CanvasElement[];  // Original template structure
  editedElements?: CanvasElement[];  // Teacher's modified version
  status: 'assigned' | 'in-progress' | 'completed';
  assignedAt: string;
  lastEditedAt?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

## Integration Steps

### Step 1: Admin Side - Use TeacherClassAssignmentForm

In your admin dashboard/page where you manage teacher assignments:

```tsx
import { TeacherClassAssignmentForm } from '../components/admin/TeacherClassAssignmentForm';

function AdminTeacherManagement() {
  const selectedTeacher = {
    id: 'teacher123',
    name: 'john paul'
  };

  const handleAssignmentComplete = (assignments) => {
    console.log('Teacher assignments:', assignments);
    // Update your teacher records, navigate away, etc.
  };

  return (
    <TeacherClassAssignmentForm
      teacherId={selectedTeacher.id}
      teacherName={selectedTeacher.name}
      onSubmit={handleAssignmentComplete}
    />
  );
}
```

### Step 2: Teacher Side - Integrate AssignedTemplateView

In your teacher dashboard where subjects are displayed:

```tsx
import { useState } from 'react';
import { AssignedTemplateView } from '../components/teacher/AssignedTemplateView';

function TeacherSubjectView() {
  const [selectedSubject, setSelectedSubject] = useState(null);
  
  const currentClass = {
    id: 'school123_grade7',
    name: 'Grade 7',
  };

  const handleSubjectClick = (subject) => {
    setSelectedSubject(subject);
  };

  return (
    <div>
      {/* Subject Buttons */}
      <button
        className="px-3 py-2 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg"
        onClick={() => handleSubjectClick({ name: 'Music', id: 'music' })}
      >
        📊 Music
      </button>

      {/* Template View Modal */}
      {selectedSubject && (
        <AssignedTemplateView
          classId={currentClass.id}
          className={currentClass.name}
          subjectName={selectedSubject.name}
          onClose={() => setSelectedSubject(null)}
        />
      )}
    </div>
  );
}
```

### Step 3: Ensure Firebase Security Rules

Add these security rules to your `firestore.rules`:

```javascript
// Template Assignments - Teachers can read their own, admins can write
match /teacherTemplateAssignments/{assignmentId} {
  allow read: if request.auth != null && 
    (resource.data.teacherId == request.auth.uid || 
     get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
  
  allow write: if request.auth != null && 
    get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
  
  allow update: if request.auth != null && 
    resource.data.teacherId == request.auth.uid;
}

// Edit History
match /templateEditHistory/{historyId} {
  allow read: if request.auth != null;
  allow create: if request.auth != null;
}
```

## User Flow

### Admin Flow:
1. Admin navigates to teacher management
2. Selects a teacher to assign classes to
3. Chooses grade (e.g., Grade 7) and optional section
4. **Clicks on a subject** (e.g., Mathematics)
5. **Template Selection Modal opens automatically**
6. Admin selects a template or chooses "No Template"
7. Green checkmark appears on the subject button (template assigned)
8. Repeats for other subjects
9. Clicks "Assign Teacher" - all assignments saved to Firebase

### Teacher Flow:
1. Teacher logs in and sees their dashboard
2. Selects a class (e.g., Grade 7)
3. **Clicks on a subject button** (e.g., 📊 Music)
4. **Assigned template loads immediately** in full-screen mode
5. Teacher sees Excel-like interface with:
   - Student name fields
   - Grade entry cells
   - Any custom columns from the template
6. Teacher enters grades and student information
7. Changes auto-save as they work
8. Template status updates (Assigned → In Progress → Completed)

## Key Features

### 1. **Visual Feedback**
- Subject buttons show selected state (blue background)
- Green checkmark badge when template is assigned
- Template list shows assigned templates below subjects

### 2. **Flexibility**
- Admins can choose "No Template" to let teachers select their own
- Teachers can edit templates while maintaining original structure
- Multiple classes can be assigned at once

### 3. **Data Persistence**
- Template assignments stored in Firebase
- Teacher edits saved separately from original template
- Edit history tracked for auditing

### 4. **Error Handling**
- Graceful handling of missing templates
- Clear error messages for users
- Loading states for better UX

## Customization

### Modify Available Subjects

Edit `AVAILABLE_SUBJECTS` array in `TeacherClassAssignmentForm.tsx`:

```tsx
const AVAILABLE_SUBJECTS = [
  'Mathematics',
  'English Language',
  'Science',
  // Add your subjects here
];
```

### Customize Template Designer

The `TemplateDesigner` component is imported from `../dashboard/academics/TemplateDesigner`. 
You can customize the grading interface by modifying this component or creating a new one.

### Add Custom Fields

To add custom metadata to template assignments, modify the `assignTemplateToClass` call in `TeacherClassAssignmentForm.tsx`:

```tsx
await assignTemplateToClass(
  user.schoolId,
  subject.template.id,
  subject.template.name,
  teacherId,
  teacherName,
  classId,
  className,
  parseInt(assignment.grade),
  subject.name,
  subject.template.elements || [],
  // Add custom data here
);
```

## Troubleshooting

### Templates Not Showing for Teachers
- Check that templates have `isActive: true` in Firebase
- Verify `teacherTemplateAssignments` collection has correct documents
- Ensure `classId` and `subject` fields match exactly

### Template Modal Not Opening
- Check browser console for errors
- Verify Firebase config is correct
- Ensure `useAuth` context is providing user data

### Saving Issues
- Check Firebase permissions
- Verify network connection
- Look for errors in browser console

## Next Steps

1. **Test the flow end-to-end** with a test teacher account
2. **Customize styling** to match your design system
3. **Add analytics** to track template usage
4. **Implement notifications** when templates are assigned
5. **Add export functionality** for completed grade sheets

## Support

For issues or questions:
1. Check browser console for errors
2. Verify Firebase collections and documents
3. Ensure all dependencies are installed
4. Review Firebase security rules

---

**Created:** 2025-01-29
**Version:** 1.0.0
