# Grade Sheet Selector - Quick Start Guide

## For Administrators

### Step 1: Open the Grade Sheet Selector
- Navigate to the **Academics** dashboard
- Click the **"Student Grade Sheets"** floating button (purple/pink gradient, bottom-right corner)

### Step 2: Select Classes
- Browse the list of all classes in your school
- Click on classes to select them (checkboxes will appear checked)
- Use the search bar to find specific classes quickly
- Click **"Select All"** to select all visible classes at once
- Selected classes show with a blue highlight

### Step 3: Proceed to Templates
- Review your selected classes at the top of the modal
- Click the **"Proceed to Templates"** button
- You'll be taken to the Template Library

### Step 4: Assign a Template
- Look for the blue banner showing your selected classes
- Browse available grade sheet templates
- Click **"Assign to Students"** on your chosen template
- A success message will confirm the assignment

### Step 5: Done!
- All students in the selected classes now have access to the template
- Students will see the template automatically when they log in
- No further action needed!

## For Developers

### Quick Integration - Student Dashboard

```typescript
import { useStudentGradeSheet } from '../hooks/useStudentGradeSheet';

const StudentGrades = ({ student }) => {
  const { template, loading, hasAssignedTemplate } = useStudentGradeSheet(
    student.schoolId,
    student.id,
    student.classId
  );

  if (loading) return <Spinner />;
  if (!hasAssignedTemplate) return <NoTemplateMessage />;
  
  return <TemplateViewer template={template} />;
};
```

### Quick Integration - Admin View

```typescript
import { getAllClassAssignments } from '../services/studentGradeSheetService';

// Get all assignments for your school
const assignments = await getAllClassAssignments(schoolId);

// Check which template is assigned to a specific class
const classAssignment = await getClassTemplateAssignment(schoolId, classId);
```

## Key Features

✅ **Multi-Select** - Assign to multiple classes at once
✅ **Search** - Quickly find specific classes
✅ **Visual Feedback** - See which classes already have templates
✅ **Instant Updates** - Students see changes immediately
✅ **Easy Management** - Reassign or update templates anytime

## Common Use Cases

### Scenario 1: Assign Same Template to Multiple Grades
1. Open Grade Sheet Selector
2. Select Grade 5, Grade 6, and Grade 7
3. Click "Proceed to Templates"
4. Choose "Q1 Math Grade Sheet"
5. Click "Assign to Students"
✅ All students in Grades 5, 6, and 7 now have the same grade sheet

### Scenario 2: Update Template for a Single Class
1. Open Grade Sheet Selector
2. Select "Grade 8 Section A"
3. Click "Proceed to Templates"
4. Choose new template
5. Click "Assign to Students"
✅ Previous assignment is replaced with the new template

### Scenario 3: View Current Assignments
1. Open Grade Sheet Selector
2. Browse the class list
3. Green checkmark shows assigned templates for each class
✅ No assignment needed, just viewing

## Troubleshooting

**Q: Students can't see the template**
- Verify the template was assigned to the correct class
- Check that students are in the assigned class
- Ensure template ID is valid in Firestore

**Q: Can I assign different templates to different sections of the same grade?**
- Yes! Each class/section can have its own template
- Select only the specific sections you want

**Q: What happens if I reassign a different template?**
- The new template replaces the old one immediately
- Students will see the new template on their next login/refresh

## Firebase Collections

**studentGradeSheetAssignments**
- Stores all class-to-template mappings
- Document ID: `{schoolId}_{classId}`
- Contains: templateId, templateName, className, etc.

## Support Files

- Service: `services/studentGradeSheetService.ts`
- Modal: `components/dashboard/academics/GradeSheetSelectorModal.tsx`
- Hook: `hooks/useStudentGradeSheet.ts`
- Docs: `docs/GRADE_SHEET_SELECTOR_FEATURE.md`
