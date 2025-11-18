# Duplicate Assignment Handling

## Overview
When an admin tries to assign a template to a teacher for a class-subject combination that already has a template, the system now handles this intelligently.

## Behavior

### Case 1: Same Template Already Assigned
**What happens:** If you try to assign the exact same template that's already assigned to this teacher/class/subject combination.

**Result:** 
```
⚠️ This exact template is already assigned to this teacher for this class-subject combination
```
- The operation is **blocked**
- No changes are made
- Toast notification displays the warning

### Case 2: Different Template Already Assigned
**What happens:** If a different template is already assigned to this teacher/class/subject combination.

**Result:** 
- A confirmation dialog appears:
  ```
  A template "[Old Template Name]" is already assigned.
  
  Do you want to REPLACE it with "[New Template Name]"?
  ```

**User Options:**
1. **Click OK/Yes** → Old template is deleted, new template is assigned
2. **Click Cancel/No** → Operation cancelled, old template remains

## Technical Details

### Duplicate Check Query
```typescript
const existingAssignmentQuery = query(
  collection(db, 'templateAssignments'),
  where('schoolId', '==', schoolId),
  where('instructorId', '==', teacherId),
  where('classId', '==', classId),
  where('subject', '==', subject)
);
```

### Replacement Flow
1. Check if assignment exists
2. Compare template IDs
3. If same → Block with error
4. If different → Prompt for replacement
5. If user confirms → Delete old, create new
6. Update UI and notify user

## Why This Matters

### Prevents Data Conflicts
- Ensures only ONE template per teacher/class/subject combination
- Prevents confusion about which template to use
- Maintains data integrity

### Allows Updates
- Teachers can be reassigned to different templates
- Admin can fix mistakes or update grading methods
- Provides flexibility while preventing accidents

## User Experience

### Admin View
When assigning templates:
- Clear warning if duplicate detected
- Option to replace if needed
- Confirmation before any destructive action

### Teacher View
- Only sees the active/current template
- No confusion from multiple assignments
- Grades are preserved when templates are replaced (stored separately)

## Example Scenarios

### Scenario 1: Accidental Re-assignment
**Action:** Admin assigns "Math Midterm Template" to Teacher A for Grade 5 Math (already assigned)

**Result:** 
```
⚠️ This exact template is already assigned to this teacher for this class-subject combination
```
✅ No duplicate created

### Scenario 2: Template Update
**Action:** Admin wants to change from "Math Template v1" to "Math Template v2" for Teacher A, Grade 5 Math

**Process:**
1. Admin selects new template and clicks assign
2. System detects "Math Template v1" already assigned
3. Dialog: "Replace Math Template v1 with Math Template v2?"
4. Admin clicks OK
5. Old template removed, new template assigned
6. Success message: "Template assigned to [Teacher Name]"

✅ Clean replacement, no duplicates

### Scenario 3: Cancelled Update
**Action:** Admin starts to replace template but changes mind

**Process:**
1. System detects existing assignment
2. Dialog appears with replacement option
3. Admin clicks Cancel
4. Info message: "Assignment cancelled"

✅ No changes made

## For Developers

### Location
File: `components/dashboard/academics/TemplateManagement.tsx`

### Function
Part of `handleAssignTemplate()` function (lines ~156-193)

### Database Impact
- **Read**: Queries `templateAssignments` for existing assignment
- **Delete**: Removes old assignment if user confirms replacement
- **Create**: Adds new assignment (existing flow)

### Future Enhancements
Consider adding:
- Batch replacement (multiple classes at once)
- Assignment history/audit log
- Warning if teacher has already entered grades
- Option to merge or migrate data between templates

---

**Note:** This duplicate check ensures data consistency and provides a better user experience when managing template assignments.
