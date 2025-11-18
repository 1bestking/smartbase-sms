# Template Auto-Sync Feature

## Overview
When an admin updates a template in the designer, all teacher assignments using that template are automatically updated with the latest changes. This ensures teachers always work with the most current template structure while preserving their grade entries.

## How It Works

### 1. Admin Updates Template (Designer Page)
- Admin opens a template in `DedicatedDesigner.tsx`
- Makes changes (add/remove columns, modify layout, etc.)
- Saves the template (Ctrl+S or Save button)

### 2. Automatic Sync to Assignments
When the admin saves:
1. Template is saved to `spreadsheetTemplates` collection
2. `syncTemplateUpdatesToAssignments()` function is called
3. System finds all `teacherTemplateAssignments` with matching `templateId`
4. Updates the `elements` field in each assignment
5. Applies placeholder replacements (teacher name, class, subject)
6. Preserves teacher's `editedElements` (grade entries)
7. Sets `templateSyncedAt` timestamp

### 3. Teacher Receives Updates (Gradebook)
- Teacher has real-time listener on `teacherTemplateAssignments`
- When admin updates template, listener fires automatically
- Teacher sees notification: "Template has been updated by admin"
- Template structure updates while preserving grades

## Data Structure

### spreadsheetTemplates Collection
```javascript
{
  id: "template123",
  name: "Boss Template",
  elements: [...], // Template structure
  schoolId: "school456",
  type: "master",
  createdBy: "admin789",
  lastModified: Timestamp
}
```

### teacherTemplateAssignments Collection
```javascript
{
  id: "assignment001",
  templateId: "template123", // Reference to template
  templateName: "Boss Template",
  teacherId: "teacher456",
  teacherName: "John Smith",
  classId: "class789",
  className: "Grade 5",
  subject: "Mathematics",
  elements: [...], // Admin's template structure (auto-updated)
  editedElements: [...], // Teacher's grade entries (preserved)
  templateSyncedAt: Timestamp, // Last sync from admin
  lastModified: Timestamp, // Last teacher edit
  schoolId: "school456"
}
```

## Key Features

### ✅ Automatic Updates
- No manual action required from teachers
- Changes apply instantly via real-time listeners
- Teachers see notification when template updates

### ✅ Grade Preservation
- Teacher's grade entries (`editedElements`) remain intact
- Only the base template structure (`elements`) updates
- Student data and grades are never lost

### ✅ Placeholder Handling
- Teacher name, class, and subject placeholders automatically replaced
- Each assignment gets personalized template structure

### ✅ Error Handling
- Failed updates don't block successful ones
- Admin sees count of successful/failed updates
- Detailed logging for troubleshooting

## Example Scenario

### Initial State
1. Admin creates "Boss Template" with columns: Name, ID, Period 1, Period 2
2. Admin assigns template to Teacher John for Grade 5 Mathematics
3. Teacher John enters grades for 30 students

### Admin Makes Changes
1. Admin opens "Boss Template" in designer
2. Adds new column: "Period 3"
3. Changes header color to blue
4. Saves template

### Automatic Sync
1. System finds Teacher John's assignment
2. Updates base template with new Period 3 column
3. Preserves all 30 students' grades for Period 1 and 2
4. Teacher John sees notification
5. Template refreshes with new structure
6. Period 3 column appears (empty, ready for grades)

### Teacher Continues Work
1. Teacher John sees the new Period 3 column
2. Enters grades for Period 3
3. Saves grades (updates `editedElements`)
4. All changes preserved

## Benefits

1. **Consistency**: All teachers use the latest template version
2. **Efficiency**: No manual re-assignment needed
3. **Safety**: Teacher grades are preserved during updates
4. **Real-time**: Changes reflect immediately
5. **Transparent**: Teachers notified of updates

## Technical Implementation

### Files Modified

1. **services/teacherTemplateService.ts**
   - Added `syncTemplateUpdatesToAssignments()` function
   - Handles batch updates to assignments
   - Applies placeholder replacements

2. **components/dashboard/academics/DedicatedDesigner.tsx**
   - Calls sync function after template save
   - Shows success/failure counts to admin
   - Handles sync errors gracefully

3. **components/dashboard/EnhancedGradebook.tsx**
   - Real-time listener detects assignment updates
   - Shows notification when template syncs
   - Preserves teacher's work (`editedElements`)

### Database Operations

```javascript
// 1. Admin saves template
await updateDoc(templateRef, {
  elements: serializedElements,
  lastModified: serverTimestamp()
});

// 2. Sync to all assignments
const assignments = await getDocs(
  query(collection(db, 'teacherTemplateAssignments'),
    where('templateId', '==', templateId),
    where('schoolId', '==', schoolId)
  )
);

// 3. Update each assignment
for (const assignment of assignments.docs) {
  await updateDoc(doc(db, 'teacherTemplateAssignments', assignment.id), {
    elements: updatedElements,
    templateSyncedAt: serverTimestamp()
  });
  // Note: editedElements NOT touched
}
```

## Monitoring & Logs

### Admin View
- Success message: "Template saved! Updated X teacher assignment(s)"
- Warning: "Y assignment(s) failed to update"

### Teacher View
- Notification: "Template has been updated by admin. Your grades are preserved."

### Console Logs
```
🔄 Syncing template updates to assignments for template: template123
📋 Found 5 assignments to update
✅ Updated assignment abc123 for teacher John Smith
✅ Updated assignment def456 for teacher Jane Doe
✅ Sync complete: 5 updated, 0 failed
```

## Future Enhancements

1. **Conflict Resolution**: Smart merging when teacher edits conflict with admin changes
2. **Change History**: Track what changed in each sync
3. **Rollback**: Allow teachers to revert to previous template version
4. **Selective Sync**: Admin option to sync specific assignments only
5. **Preview**: Show teachers what changed before applying

## Testing

### Test Cases
1. ✅ Admin updates template → Teachers see changes
2. ✅ Teacher grades preserved during sync
3. ✅ Multiple teachers updated simultaneously
4. ✅ Failed sync doesn't affect other assignments
5. ✅ Placeholders correctly replaced per teacher
6. ✅ Real-time listener triggers on sync

### Manual Testing Steps
1. Create template "Test Template"
2. Assign to teacher for Grade 5 Math
3. Teacher enters some grades
4. Admin adds new column to template
5. Admin saves template
6. Verify: Teacher sees new column
7. Verify: Existing grades preserved
8. Verify: Teacher gets notification
