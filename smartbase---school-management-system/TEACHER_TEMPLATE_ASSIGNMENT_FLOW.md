# Teacher Assignment Template Selection Flow - Implementation Summary

## Overview
This document describes the new routing and logic for assigning templates to teachers through the admin Teacher Assignment page.

## Flow Description

### 1. Admin Selects Subject
When an admin is on the Teacher Assignment page and selects a subject to assign to a teacher:
- **Location**: `TeacherAssignmentManager` → `TeacherClassAssignmentForm`
- **Action**: Clicking on a subject button triggers navigation to template selection
- **Implementation**: `handleSubjectClick()` saves current state to sessionStorage and calls `onNavigateToTemplates()`

### 2. Navigation to Template Selection
The admin is redirected to the Academics template selection view:
- **Component**: `AdminTemplateSelection`
- **Display**: Shows all templates from the Academics library
- **Features**:
  - View template previews
  - Select a template to assign
  - Back button to return to teacher assignment
- **Context Passed**:
  - Subject name
  - Class name
  - Teacher ID and name
  - Current assignment state (stored in sessionStorage)

### 3. Template Selection
Admin selects a template:
- **Action**: Clicks "Select" button on any template
- **Result**: Returns to teacher assignment page with selected template
- **Implementation**: `onSelectTemplate()` callback passes template data back

### 4. Return to Teacher Assignment
Admin is redirected back to the Teacher Assignment page:
- **Component**: `TeacherClassAssignmentForm`
- **Behavior**:
  - Restores previous assignment state from sessionStorage
  - Marks the subject as selected
  - Attaches the chosen template to the subject
  - Shows success toast notification
- **Implementation**: `useEffect` hook listens for `selectedTemplateFromAcademics` prop

### 5. Template Assignment Completion
When admin submits the teacher assignment:
- **Action**: Form submission with all selected subjects and their templates
- **Process**:
  - Calls `assignTemplateToClass()` for each subject with a template
  - Creates assignment records in Firebase (`teacherTemplates` collection)
  - Associates template with teacher, class, and subject

### 6. Template Appears in Teacher's Grade Books
The assigned template becomes available to the teacher:
- **Location**: Teacher Dashboard → Grade Books section
- **Access**: Teachers can view and use templates assigned to their subjects
- **Data Structure**:
  ```typescript
  {
    schoolId: string,
    teacherId: string,
    teacherName: string,
    classId: string,
    className: string,
    grade: number,
    subject: string,
    templateId: string,
    templateName: string,
    elements: array, // Full canvas design elements
    assignedBy: string,
    assignedAt: timestamp
  }
  ```

## Components Modified

### 1. TeacherClassAssignmentForm.tsx
**Location**: `src/components/admin/TeacherClassAssignmentForm.tsx`

**Changes**:
- Added `onNavigateToTemplates` prop for callback when subject is selected
- Added `selectedTemplateFromAcademics` prop to receive selected template
- Modified `handleSubjectClick()` to trigger navigation instead of opening modal
- Added `useEffect` to handle template selection on return
- Uses sessionStorage to persist state during navigation

**Props Added**:
```typescript
interface TeacherClassAssignmentFormProps {
  // ... existing props
  onNavigateToTemplates?: (context: {
    classIndex: number;
    subjectName: string;
    className: string;
    teacherId: string;
    teacherName: string;
    classAssignments: ClassAssignment[];
  }) => void;
  selectedTemplateFromAcademics?: { id: string; name: string; elements: any[] } | null;
}
```

### 2. AdminTemplateSelection.tsx (NEW)
**Location**: `components/dashboard/AdminTemplateSelection.tsx`

**Purpose**: Displays Academics templates for admin to select during teacher assignment

**Features**:
- Fetches templates from Academics using `useSpreadsheetTemplates` hook
- Shows template grid with preview images
- Full-screen template preview capability
- Select button on each template
- Back button to return to teacher assignment
- Loading states and empty states

**Props**:
```typescript
interface AdminTemplateSelectionProps {
  currentUser: any;
  subjectName: string;
  className: string;
  onBack: () => void;
  onSelectTemplate: (template: { id: string; name: string; elements: any[] }) => void;
}
```

### 3. TeacherAssignmentManager.tsx
**Location**: `components/dashboard/TeacherAssignmentManager.tsx`

**Changes**:
- Added state for template selection flow:
  - `showTemplateSelection`: Controls display of template selection view
  - `templateContext`: Stores context (subject, class info) during template selection
  - `selectedTemplate`: Holds the template selected from Academics
- Added handler functions:
  - `handleNavigateToTemplates()`: Triggered when subject is clicked
  - `handleTemplateSelected()`: Receives selected template from AdminTemplateSelection
  - `handleBackFromTemplates()`: Returns to assignment form without selection
- Modified render logic to show template selection view when appropriate
- Passes callbacks and selected template to TeacherClassAssignmentForm

## Data Flow

```
┌─────────────────────────────────────────────────────────────────┐
│  Admin: Teacher Assignment Page                                 │
│  Component: TeacherClassAssignmentForm                          │
│                                                                  │
│  [Subject: Mathematics] ◄── Admin clicks subject button        │
└──────────────────────┬──────────────────────────────────────────┘
                       │
                       │ onNavigateToTemplates(context)
                       │ • Save state to sessionStorage
                       │ • Pass subject & class info
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│  Admin: Template Selection View                                 │
│  Component: AdminTemplateSelection                              │
│                                                                  │
│  ┌──────┐ ┌──────┐ ┌──────┐                                   │
│  │Tmpl 1│ │Tmpl 2│ │Tmpl 3│ ◄── Templates from Academics      │
│  └──────┘ └──────┘ └──────┘                                   │
│  [Preview] [Select]  ◄── Admin selects template               │
└──────────────────────┬──────────────────────────────────────────┘
                       │
                       │ onSelectTemplate(template)
                       │ • Return template data
                       │ • Navigate back
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│  Admin: Teacher Assignment Page (Returned)                      │
│  Component: TeacherClassAssignmentForm                          │
│                                                                  │
│  • Restore state from sessionStorage                            │
│  • Attach template to subject                                   │
│  • Show success notification                                    │
│  [Subject: Mathematics ✓ Template: "Q1 Report Card"]          │
└──────────────────────┬──────────────────────────────────────────┘
                       │
                       │ Form Submission
                       │ • assignTemplateToClass()
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│  Firebase: teacherTemplates Collection                          │
│                                                                  │
│  Document: {                                                    │
│    teacherId: "teacher123",                                     │
│    templateId: "tmpl_abc",                                      │
│    templateName: "Q1 Report Card",                              │
│    subject: "Mathematics",                                      │
│    classId: "grade7_A",                                         │
│    elements: [...] // Full template design                      │
│  }                                                              │
└──────────────────────┬──────────────────────────────────────────┘
                       │
                       │ Teacher logs in
                       │ Query: teacherId == currentUser.id
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│  Teacher: Grade Books Section                                   │
│  Component: TeacherTemplates / Gradebook                        │
│                                                                  │
│  Assigned Templates:                                            │
│  📊 Q1 Report Card - Mathematics - Grade 7A                     │
│     [Open Template] [Enter Grades]                              │
└─────────────────────────────────────────────────────────────────┘
```

## Session Storage Schema

**Key**: `teacherAssignmentState`

**Value**:
```json
{
  "teacherId": "teacher123",
  "teacherName": "John Smith",
  "classAssignments": [...], // Full state of all class assignments
  "classIndex": 0,
  "subjectName": "Mathematics",
  "className": "Grade 7 - Section A"
}
```

**Lifecycle**:
- **Saved**: When subject is clicked (before navigation to templates)
- **Retrieved**: When returning from template selection with a selected template
- **Cleared**: After template is successfully assigned to the subject

## Key Benefits

1. **Unified Template Source**: All templates come from the Academics library, ensuring consistency
2. **Better UX**: Full-screen template browsing instead of cramped modal
3. **Context Preservation**: State is maintained during navigation using sessionStorage
4. **Flexible**: Admin can preview templates before selecting
5. **Traceable**: Full audit trail of template assignments in Firebase

## Testing Checklist

- [ ] Admin selects subject → navigates to template selection
- [ ] Template selection displays all Academics templates
- [ ] Preview button shows full template design
- [ ] Back button returns without selecting template
- [ ] Select button returns with chosen template
- [ ] Template is correctly attached to subject
- [ ] Form submission creates Firebase record
- [ ] Teacher can see assigned template in Grade Books
- [ ] SessionStorage is properly cleared after success
- [ ] Error handling for missing/invalid data

## Future Enhancements

1. **Filter Templates**: Allow filtering by type (student/master) or search
2. **Recent Templates**: Show recently assigned templates for quick access
3. **Template Metadata**: Display additional info (creator, date, subjects used)
4. **Bulk Assignment**: Assign same template to multiple subjects at once
5. **Template Analytics**: Track which templates are most used by teachers
6. **In-app Notifications**: Notify teachers when new templates are assigned

## Notes

- The implementation uses state-based navigation instead of React Router for compatibility with existing app structure
- SessionStorage is used for state persistence to handle potential page refreshes
- The template elements array contains the full canvas design, ensuring teachers get complete templates
- Templates are fetched in real-time from Firebase, so any admin updates are immediately available
