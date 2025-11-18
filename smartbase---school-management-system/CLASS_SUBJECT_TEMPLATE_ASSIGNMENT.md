# Class-Subject Template Assignment Feature

## Overview
Admins can now assign templates directly to class-subject combinations, in addition to assigning them through teacher assignment. This provides a centralized way to manage grading templates for all classes and subjects.

## Key Features

### 1. **Dual Assignment Methods**

Admins have two ways to assign templates:

#### Method 1: Teacher Assignment (Existing)
- **Location**: Admin Dashboard → Teacher Assignments
- **Flow**: Select Teacher → Select Class/Subject → Assign Template
- **Purpose**: Assign templates to specific teachers
- **Scope**: Teacher-specific assignments

#### Method 2: Class-Subject Assignment (NEW)
- **Location**: Admin Dashboard → Class Templates
- **Flow**: Select Class → Select Subject → Assign Template
- **Purpose**: Assign templates at the class/subject level
- **Scope**: All teachers teaching that class-subject combination

### 2. **Template Selection Flow**

Both methods use the **same template selection interface**:

```
Admin selects Class + Subject
  ↓
Clicks "Assign Template"
  ↓
Redirected to AdminTemplateSelection View
  ↓
Browses Academics Templates Library
  ↓
Selects Template
  ↓
Redirected back with template assigned
  ↓
Template saved to Firebase
```

### 3. **Priority System**

When teachers access the Gradebook, the system checks for templates in this order:

1. **Teacher-Specific Assignment** (highest priority)
   - Collection: `teacherTemplateAssignments`
   - Query: teacherId + classId + subject

2. **Class-Subject Assignment** (fallback)
   - Collection: `classSubjectTemplates`
   - Query: classId + subject

3. **No Template Found** (show message)
   - Message: "No template assigned for this subject"

This ensures teacher-specific templates override general class templates when needed.

## Component Architecture

### New Component: ClassSubjectTemplateManager

**Location**: `components/dashboard/ClassSubjectTemplateManager.tsx`

**Features**:
- Class dropdown (auto-populated from students)
- Subject dropdown (standard subjects list)
- "Assign Template" button
- List of assigned templates for selected class-subject
- Same template selection flow as teacher assignment

**Props**:
```typescript
interface ClassSubjectTemplateManagerProps {
  currentUser: User;
}
```

**State Management**:
```typescript
const [classes, setClasses] = useState<ClassInfo[]>([]);
const [subjects, setSubjects] = useState<SubjectInfo[]>([]);
const [selectedClass, setSelectedClass] = useState<ClassInfo | null>(null);
const [selectedSubject, setSelectedSubject] = useState<string>('');
const [showTemplateSelection, setShowTemplateSelection] = useState(false);
```

### Modified Component: EnhancedGradebook

**Changes**:
- Now checks TWO Firebase collections for templates
- Falls back from teacher-specific to class-subject assignments
- Maintains same Excel-style grade entry interface

**Template Fetch Logic**:
```typescript
// 1. Check teacher-specific assignments first
const teacherQuery = query(
  collection(db, 'teacherTemplateAssignments'),
  where('teacherId', '==', currentUser.id),
  where('classId', '==', selectedClass.classId),
  where('subject', '==', selectedSubject)
);

// 2. If not found, check class-subject assignments
if (teacherQuery.empty) {
  const classQuery = query(
    collection(db, 'classSubjectTemplates'),
    where('classId', '==', selectedClass.classId),
    where('subject', '==', selectedSubject)
  );
}
```

## Firebase Collections

### Collection 1: teacherTemplateAssignments (Existing)

**Purpose**: Teacher-specific template assignments

**Document Structure**:
```typescript
{
  schoolId: string,
  teacherId: string,
  teacherName: string,
  classId: string,
  className: string,
  grade: number,
  section: string,
  subject: string,
  templateId: string,
  templateName: string,
  templateElements: CanvasElement[],
  assignedBy: string,
  assignedByName: string,
  assignedAt: Timestamp,
  isActive: boolean
}
```

### Collection 2: classSubjectTemplates (NEW)

**Purpose**: Class-subject level template assignments

**Document Structure**:
```typescript
{
  schoolId: string,
  templateId: string,
  templateName: string,
  classId: string,
  className: string,
  grade: number,
  section: string,
  subject: string,
  templateElements: CanvasElement[],
  assignedBy: string,
  assignedByName: string,
  assignedAt: Timestamp,
  isActive: boolean
}
```

**Key Difference**: No `teacherId` or `teacherName` fields (applies to all teachers)

## User Flows

### Admin Flow: Assign Template to Class-Subject

```
1. Admin Dashboard → Class Templates
   ↓
2. Select Class (e.g., "Grade 7 - Section A")
   ↓
3. Select Subject (e.g., "Mathematics")
   ↓
4. Click "Assign Template" button
   ↓
5. AdminTemplateSelection view loads
   - Shows all templates from Academics library
   - Preview available for each template
   ↓
6. Admin clicks "Select" on desired template
   ↓
7. System creates record in classSubjectTemplates
   ↓
8. Admin redirected back to Class Templates page
   ↓
9. Selected template appears in "Assigned Templates" list
   ↓
10. Success toast: "Template assigned to [Class] - [Subject]"
```

### Teacher Flow: Access Template from Gradebook

```
1. Teacher Dashboard → Gradebook
   ↓
2. Select Class from dropdown
   ↓
3. Select Subject from dropdown
   ↓
4. System queries Firebase:
   a. First checks teacherTemplateAssignments
   b. If not found, checks classSubjectTemplates
   ↓
5. Template found → Excel spreadsheet displays
   OR
   Template not found → "No template assigned" message
   ↓
6. Teacher enters grades in Excel-style interface
   ↓
7. Submit for admin approval
```

## Admin Dashboard Integration

### Navigation Tab Added

**Tab Name**: "Class Templates"

**Position**: After "Teacher Assignments" in admin menu

**Component**: `ClassSubjectTemplateManager`

### AdminDashboard.tsx Changes

```typescript
// Import added
import ClassSubjectTemplateManager from './ClassSubjectTemplateManager';

// Case added to renderActiveView switch
case 'Class Templates':
  return <ClassSubjectTemplateManager currentUser={props.currentUser} />;
```

## Use Cases

### Use Case 1: School-Wide Standard Template
**Scenario**: All Grade 7 Mathematics classes use the same grading template

**Solution**: 
- Admin goes to Class Templates
- Selects "Grade 7" and "Mathematics"
- Assigns standard template
- **Result**: All teachers teaching Grade 7 Math use this template

### Use Case 2: Teacher-Specific Override
**Scenario**: One teacher needs a different template for their specific class

**Solution**:
- Admin goes to Teacher Assignments
- Selects that specific teacher
- Assigns custom template
- **Result**: This teacher uses custom template, others use standard

### Use Case 3: Multiple Sections, Same Template
**Scenario**: Grade 7-A, 7-B, and 7-C all need the same Science template

**Solution**:
- Assign template to each section via Class Templates
- OR assign once at teacher level if same teacher teaches all
- **Result**: Consistent grading across all sections

## Benefits

1. **Centralized Management**
   - Manage templates at class level instead of per-teacher
   - Easier to ensure consistency across sections

2. **Flexibility**
   - Teacher-specific assignments can override class-level
   - Mix and match approaches as needed

3. **Scalability**
   - Assign template once for all teachers
   - Reduces admin workload for large schools

4. **Consistency**
   - Same grading criteria across all teachers
   - Standardized reporting

5. **Reduced Duplication**
   - Don't need to assign same template to multiple teachers
   - Single source of truth per class-subject

## Testing Checklist

### Admin Side
- [ ] Class dropdown populates with all classes
- [ ] Subject dropdown shows all subjects
- [ ] "Assign Template" button becomes enabled after selection
- [ ] Clicking button navigates to template selection
- [ ] Template library displays correctly
- [ ] Selecting template redirects back
- [ ] Template appears in assigned templates list
- [ ] Success toast displays
- [ ] Can assign different templates to different subjects
- [ ] Cannot assign same template twice to same class-subject

### Teacher Side
- [ ] Gradebook fetches teacher-specific template first
- [ ] Falls back to class-subject template if no teacher-specific
- [ ] Excel spreadsheet displays correctly
- [ ] Grade entry works as expected
- [ ] Submit button functions properly
- [ ] "No template assigned" message shows when appropriate

### Integration
- [ ] Teacher-specific assignment overrides class-subject
- [ ] Both assignment methods use same template selection UI
- [ ] Templates from both sources display identically
- [ ] No conflicts between assignment methods

## Future Enhancements

1. **Bulk Assignment**
   - Assign same template to multiple class-subject combinations at once
   
2. **Template Replacement**
   - Replace existing template with new one
   - Option to preserve or migrate existing grade data

3. **Assignment History**
   - Track when templates were changed
   - View previous templates used

4. **Template Usage Analytics**
   - See which templates are most used
   - Identify classes without templates

5. **Automatic Assignment**
   - Auto-assign templates based on rules
   - E.g., "All Grade 7 classes use Template X"

6. **Notification System**
   - Notify teachers when template is assigned
   - Alert if template is changed mid-term

## Files Modified/Created

### New Files
- `components/dashboard/ClassSubjectTemplateManager.tsx` - Main component
- `CLASS_SUBJECT_TEMPLATE_ASSIGNMENT.md` - This documentation

### Modified Files
- `components/dashboard/AdminDashboard.tsx` - Added new menu item
- `components/dashboard/EnhancedGradebook.tsx` - Dual template fetch logic

### Shared Components (Reused)
- `components/dashboard/AdminTemplateSelection.tsx` - Template selection UI
- `components/dashboard/ExcelGradeSheet.tsx` - Grade entry interface

## Conclusion

The Class-Subject Template Assignment feature provides admins with a powerful, centralized way to manage grading templates at the class level while maintaining the flexibility of teacher-specific assignments when needed. The dual-method approach ensures both scalability and customization.
