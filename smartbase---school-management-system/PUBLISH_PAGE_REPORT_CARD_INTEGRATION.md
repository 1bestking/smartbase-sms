# Publish Page - Report Card Assignment Integration

## Summary
Successfully integrated the report card assignment system into the PublishPage component. The page now properly detects whether a report card template has been assigned to a class and displays appropriate UI accordingly.

## Changes Made

### 1. Added State Variables (Lines 75-76)
```typescript
const [reportCardAssignments, setReportCardAssignments] = useState<Record<string, string>>({});
const [reportCardTemplates, setReportCardTemplates] = useState<any[]>([]);
```

### 2. Added Report Card Assignment Loader (Lines 78-115)
Created a new `useEffect` hook that:
- Loads report card assignments from `reportCardAssignments/{schoolId}` collection
- Loads available report card templates from `spreadsheetTemplates` collection
- Filters templates by schoolId and isActive status
- Runs whenever schoolId changes

### 3. Conditional Report Card Publishing Section (Line 917)
**Before:**
```typescript
{allPublished && (
```

**After:**
```typescript
{allPublished && reportCardAssignments[selectedClassId] && (
```

Now the "Publish to Student Report Cards" button only appears when:
- All subjects are published (`allPublished`)
- AND a report card template is assigned to the selected class (`reportCardAssignments[selectedClassId]`)

### 4. Added Warning Message for Missing Template Assignment (Lines 1012-1060)
Created a new warning section that displays when:
- All subjects are published (`allPublished`)
- BUT no report card template is assigned (`!reportCardAssignments[selectedClassId]`)

The warning includes:
- ⚠️ Clear heading explaining the issue
- Step-by-step instructions to assign a template
- Navigation path: Academics → Grade Settings → Report Cards tab
- Helpful explanation of what happens after assignment

## User Experience Flow

### Scenario 1: No Report Card Template Assigned
1. Admin publishes all subject grades for a class
2. System shows yellow warning box instead of the purple "Publish to Report Cards" button
3. Warning guides admin to Grade Settings to assign a template
4. Clear 5-step instructions provided

### Scenario 2: Report Card Template Already Assigned
1. Admin publishes all subject grades for a class
2. System detects report card assignment exists
3. Purple "Publish to Student Report Cards" button appears
4. Admin can immediately publish grades to student report cards

## Data Structure

### reportCardAssignments Collection
```
reportCardAssignments/{schoolId} => {
  schoolId: string,
  assignments: {
    [classId]: templateId,
    [classId]: templateId,
    ...
  },
  updatedAt: string,
  updatedBy: string
}
```

### Example
```javascript
{
  schoolId: "school123",
  assignments: {
    "grade-9": "template_abc",
    "grade-10": "template_xyz"
  },
  updatedAt: "2025-01-15T10:30:00Z",
  updatedBy: "admin_user_id"
}
```

## Testing Checklist

- [ ] Verify report card assignments load correctly from Firestore
- [ ] Confirm warning appears when no template is assigned
- [ ] Confirm publish button appears when template IS assigned
- [ ] Test the complete flow: assign template → publish subjects → publish to report cards
- [ ] Check console logs for proper data loading
- [ ] Verify UI responsiveness on mobile devices

## Console Log Messages

The system logs the following for debugging:
- `📋 Loaded report card assignments:` - Shows which classes have templates assigned
- `📄 Loaded report card templates:` - Lists available templates
- `❌ Error loading report card assignments:` - If loading fails

## Benefits

1. **Prevents Errors**: Users can't attempt to publish to report cards if no template exists
2. **Clear Guidance**: Step-by-step instructions reduce support burden
3. **Better UX**: System proactively guides users through the correct workflow
4. **Validation**: Ensures data integrity by checking assignments before publishing

## Next Steps

If you need to further customize:
1. Add a direct link button to Grade Settings modal
2. Show which template is assigned in the success state
3. Add option to change template from Publish page
4. Display student count that will receive report cards
