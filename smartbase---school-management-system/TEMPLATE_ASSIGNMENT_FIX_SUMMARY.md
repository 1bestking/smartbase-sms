# Template Assignment Display Fix

## Issue Summary
Teachers were unable to see templates assigned by admin in their gradebook section. The admin template page showed templates as assigned, but they didn't appear in the teacher's gradebook.

## Root Cause
The system had **two separate collection systems** that weren't communicating:

1. **Admin assigns templates** → Saved to `templateAssignments` collection (via `useGradeSheetTemplates` hook)
2. **Teacher gradebook queries** → Looked in `teacherTemplateAssignments` collection
3. **Missing template elements** → Admin assignments didn't include the template structure (elements)
4. **Field name mismatch** → Query used `teacherId` but admin stored `instructorId`

## Changes Made

### 1. Updated Gradebook Query (`components/dashboard/EnhancedGradebook.tsx`)
**Before:**
```typescript
collection(db, 'teacherTemplateAssignments'),
where('teacherId', '==', currentUser.id),
```

**After:**
```typescript
collection(db, 'templateAssignments'),
where('instructorId', '==', currentUser.id),
```

### 2. Added Template Elements to Admin Assignment (`components/dashboard/academics/TemplateManagement.tsx`)
- Fetches full template with elements from `spreadsheetTemplates` collection
- Includes `templateElements` in the assignment document
- Changed field names from `teacherId/teacherName` to `instructorId/instructorName` for consistency

```typescript
// Fetch template elements before assigning
const templateDocRef = doc(db, 'spreadsheetTemplates', assignmentForm.templateId);
const templateDoc = await getDoc(templateDocRef);
templateElements = templateData.elements || [];

// Include in assignment
await assignTemplate({
  ...
  instructorId: assignmentForm.teacherId,
  instructorName: `${teacher.firstName} ${teacher.lastName}`,
  templateElements: templateElements,
  ...
});
```

### 3. Updated Gradebook to Support Both Field Names
```typescript
// Support both 'elements' and 'templateElements' for compatibility
const rawElements = assignment.editedElements || assignment.templateElements || assignment.elements || [];
```

### 4. Fixed Save References
Updated all save operations to use `templateAssignments` collection instead of `teacherTemplateAssignments`:
- Grade save operation
- Grade submission
- Assignment status update

### 5. Updated TypeScript Interface (`hooks/useTemplateAssignments.ts`)
```typescript
export interface TemplateAssignment {
  ...
  templateElements?: any[]; // Canvas elements from the template
  elements?: any[]; // Alias for templateElements for compatibility
  grade?: string | number; // Support both string and number
  ...
}
```

## How It Works Now

### Admin Flow:
1. Admin creates template in Template Designer (saved to `spreadsheetTemplates`)
2. Admin assigns template to teacher via Template Management
3. System fetches template elements and includes them in assignment
4. Assignment saved to `templateAssignments` collection with:
   - `instructorId` (teacher ID)
   - `classId` (class identifier)
   - `subject` (subject name)
   - `templateElements` (the actual template structure)

### Teacher Flow:
1. Teacher opens Gradebook section
2. Selects class and subject
3. System queries `templateAssignments` with:
   - `instructorId` = teacher's ID
   - `classId` = selected class
   - `subject` = selected subject
4. Template displays with all elements intact
5. Teacher fills in grades and submits

## Testing Checklist

- [ ] Admin assigns a template to a teacher for a specific class/subject
- [ ] Template shows as "assigned" in Admin Template page
- [ ] Teacher logs in and navigates to Gradebook
- [ ] Teacher selects the assigned class
- [ ] Teacher selects the assigned subject
- [ ] Template displays correctly with all elements
- [ ] Teacher can fill in grades
- [ ] Teacher can save grades
- [ ] Teacher can submit grades to admin

## Collections Structure

### `templateAssignments` (Admin assignments to teachers)
```javascript
{
  schoolId: string,
  templateId: string,
  templateName: string,
  instructorId: string,  // Teacher ID
  instructorName: string,
  classId: string,
  className: string,
  grade: number,
  subject: string,
  templateElements: CanvasElement[],  // The template structure!
  academicYear: string,
  status: 'assigned' | 'in-progress' | 'completed',
  assignedAt: timestamp,
  editedElements?: CanvasElement[],  // Teacher's edits
}
```

### `teacherTemplateAssignments` (Teacher self-assignments)
- Used when teachers assign templates to themselves from the Templates page
- Separate from admin assignments
- Different use case

## Important Notes

1. **Two Template Systems**: The codebase has both `spreadsheetTemplates` (with canvas elements) and `gradeSheetTemplates` (with column definitions). Admin assignments use spreadsheet templates.

2. **Field Name Consistency**: Always use `instructorId/instructorName` in `templateAssignments` collection for clarity and consistency.

3. **Real-time Updates**: The gradebook uses real-time listeners via `onSnapshot`, so templates appear instantly when admin assigns them.

4. **Backward Compatibility**: The code supports both `elements` and `templateElements` field names to work with existing data.

## Files Modified

1. `components/dashboard/EnhancedGradebook.tsx`
2. `components/dashboard/academics/TemplateManagement.tsx`
3. `hooks/useTemplateAssignments.ts`

---

**Fix completed:** Templates assigned by admin will now properly display in teacher's gradebook section.
