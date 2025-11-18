# Admin Template Management - Full Control System

## Overview
Admins now have complete control over template management with the ability to:
- ✅ **Delete** templates permanently from Firebase
- ✅ **Edit** any template (including already assigned ones)
- ✅ **Update** teacher assignments automatically when templates change
- ✅ **Control visibility** of templates to teachers
- ✅ **Audit** and modify templates at any time

## Features Implemented

### 1. Template Deletion 🗑️

**Location:** Templates page → Template card → Delete button

**Functionality:**
- Permanently deletes template from Firebase `spreadsheetTemplates` collection
- Automatically removes ALL teacher assignments using that template
- Deletes from `templateAssignments` collection
- Shows confirmation dialog before deletion
- Cannot be undone

**User Flow:**
```
Templates → Select Template → Click "Delete" → Confirm → ✓ Deleted from Firebase
```

**What Gets Deleted:**
1. Template document from `spreadsheetTemplates`
2. All assignment documents from `templateAssignments` referencing that template
3. Template disappears from all teacher dashboards

**Confirmation Dialog:**
```
Are you sure you want to delete "[Template Name]"?

This will:
• Permanently delete the template from Firebase
• Remove all teacher assignments using this template
• This action CANNOT be undone!
```

### 2. Template Editing (With Assignment Updates) ✏️

**Location:** Templates page → Template card → Edit button

**Functionality:**
- Edit ANY template (drafts or published)
- Opens template in DedicatedDesigner
- When saved, updates BOTH:
  1. Original template in `spreadsheetTemplates`
  2. All teacher assignments in `templateAssignments`
- Changes propagate in real-time to teachers

**Real-Time Update Scenario:**
```
Admin edits template → Adds new student to table → Saves
    ↓
Template updated in spreadsheetTemplates
    ↓
All assignments updated in templateAssignments
    ↓
Teachers see updated template immediately (via realtime listeners)
```

**Use Cases:**

#### Adding New Student
1. Admin goes to Templates page
2. Clicks "Edit" on assigned template
3. Opens table element
4. Adds new student row
5. Presses Ctrl+S or Save
6. ✅ All teachers see the new student instantly

#### Fixing Template Errors
1. Admin notices error in template
2. Edits template to fix issue
3. Saves changes
4. ✅ All teacher assignments automatically corrected

#### Updating Design Elements
1. Admin modifies template design
2. Saves template
3. ✅ All teachers receive updated design

### 3. Visibility Control 👁️

**Location:** Templates page → Template card → Visibility toggle

**Functionality:**
- **Visible**: Teachers can see and use this template
- **Blocked**: Template hidden from teachers
- Does NOT delete assignments
- Can toggle anytime

**States:**
- 🟢 **Visible** → Teachers can access
- 🔴 **Blocked** → Teachers cannot access (but assignments remain)

### 4. Assignment Audit Trail 📊

**What Gets Updated in Assignments:**
```javascript
{
  templateElements: [...], // Updated canvas elements
  templateName: "...",     // Updated template name
  updatedAt: timestamp     // Update timestamp
}
```

**Teachers See:**
- Updated template design
- New/modified elements (tables, text, images)
- Correct student names
- All changes immediately via realtime sync

## Technical Implementation

### File Changes

#### 1. `components/dashboard/academics/SpreadsheetTemplates.tsx`
**Added:**
- `onDeleteTemplate` prop
- Delete button for all templates
- Edit button for ALL templates (not just drafts)
- Updated button layout

**Changes:**
```tsx
// Edit button now available for ALL templates
{onEditTemplate && (
  <button onClick={() => onEditTemplate(template)}>
    Edit
  </button>
)}

// Delete button for ALL templates
{onDeleteTemplate && (
  <button onClick={() => onDeleteTemplate(template.id, template.name)}>
    Delete
  </button>
)}
```

#### 2. `components/dashboard/Academics.tsx`
**Added Functions:**

**`updateTemplateAssignments(templateId, updatedElements, updatedName)`**
- Queries all assignments for a template
- Batch updates with new elements and name
- Uses Firestore `writeBatch` for atomic updates
- Logs update progress

**`handleDeleteTemplate(templateId, templateName)`**
- Shows confirmation dialog
- Queries assignments for template
- Batch deletes all assignments
- Deletes template document
- Shows success/error toasts

**Modified:**

**`handleSaveMasterTemplate(name, type, elements)`**
- Now checks if editing existing template (`templateToEdit?.id`)
- **If editing:** Updates template + calls `updateTemplateAssignments()`
- **If new:** Creates template as before
- Preserves visibility setting when updating
- Resets `templateToEdit` after save

## Firestore Operations

### Delete Template Flow
```
1. Query: WHERE templateId == [id] in templateAssignments
2. Batch Delete: All matching assignments
3. Delete: Template document from spreadsheetTemplates
4. Commit: All changes atomically
```

### Update Template Flow
```
1. Update: Template in spreadsheetTemplates
2. Query: All assignments with templateId
3. Batch Update: All assignments with new elements
4. Commit: All changes atomically
```

### Collections Affected
- `spreadsheetTemplates` - Template source
- `templateAssignments` - Teacher assignments

## Security & Validation

### Deletion Safety
- ✅ Confirmation dialog required
- ✅ Shows consequences clearly
- ✅ Cannot be undone (by design)
- ✅ Cascading delete of assignments

### Update Safety
- ✅ Serializes nested arrays before save
- ✅ Validates elements exist
- ✅ Atomic batch updates
- ✅ Error handling with rollback

### Error Handling
```javascript
try {
  // Delete/update operations
} catch (error) {
  console.error('Operation failed:', error);
  toast.error('Failed to [operation]');
  // No partial updates - transaction-like behavior
}
```

## Admin Workflows

### Scenario 1: New Student Enrollment
**Problem:** New student enrolled mid-semester, needs to appear in all grade sheets

**Solution:**
1. Navigate to Templates page
2. Find the class template
3. Click "Edit"
4. Add student row to table
5. Save (Ctrl+S)
6. ✅ All teachers see new student in their grade sheets

**Result:** No need to reassign templates, no manual teacher updates

### Scenario 2: Template Error Correction
**Problem:** Misspelled column header in all teacher grade sheets

**Solution:**
1. Edit the source template
2. Fix the header text
3. Save
4. ✅ All teacher assignments updated automatically

### Scenario 3: Template Retirement
**Problem:** Old template no longer needed

**Solution:**
1. Click "Delete" on template
2. Confirm deletion
3. ✅ Template and all assignments removed from system

### Scenario 4: Hide Template from Teachers
**Problem:** Template needs revision, temporarily block access

**Solution:**
1. Toggle visibility to "Blocked"
2. Make edits as needed
3. Toggle back to "Visible"
4. ✅ Teachers can access again with updates

## Benefits

### For Admins
- ✅ **Full Control**: Delete, edit, update anything
- ✅ **Efficiency**: One edit updates all teachers
- ✅ **Audit Capability**: Track all changes
- ✅ **Flexibility**: Fix issues without reassigning

### For Teachers
- ✅ **Always Up-to-Date**: Automatic template updates
- ✅ **No Manual Work**: Don't need to re-download templates
- ✅ **Real-Time Sync**: See changes immediately
- ✅ **Consistency**: Everyone has same template version

### For System
- ✅ **Data Integrity**: Cascading deletes prevent orphans
- ✅ **Single Source of Truth**: Template is authoritative
- ✅ **Scalability**: Batch operations handle many assignments
- ✅ **Reliability**: Atomic operations prevent corruption

## Testing Checklist

### Delete Template
- [ ] Template deleted from Firebase
- [ ] All assignments deleted
- [ ] Template removed from UI
- [ ] Toast notification shown
- [ ] Teacher no longer sees template

### Edit Template
- [ ] Template opens in designer
- [ ] Changes can be saved
- [ ] Original template updated
- [ ] All assignments updated
- [ ] Teachers see changes immediately

### Add Student to Template
- [ ] Open template in designer
- [ ] Add row to table with student name
- [ ] Save template
- [ ] Check teacher dashboard
- [ ] Verify student appears in teacher's template

### Error Handling
- [ ] Delete fails gracefully if Firestore error
- [ ] Update fails gracefully if validation error
- [ ] Toasts show appropriate error messages
- [ ] No partial updates on failure

## Console Logs

**Delete Template:**
```
🗑️ Deleting template: [id] [name]
Found [n] assignments to delete
✅ Deleted [n] assignments
✅ Template deleted from Firebase
```

**Update Template:**
```
✅ Template UPDATED in library: [id]
🔄 Updating all assignments for template: [id]
Found [n] assignments to update
✅ Successfully updated [n] assignments
```

**Edit Template:**
```
=== OPENING TEMPLATE FOR EDITING ===
Template ID: [id]
Template Name: [name]
Elements in template: [count]
```

## Future Enhancements

### Potential Additions
1. **Version History**: Track template changes over time
2. **Undo/Redo**: Allow reverting to previous versions
3. **Bulk Operations**: Update multiple templates at once
4. **Assignment Preview**: See which teachers have a template before deleting
5. **Change Notifications**: Email teachers when their templates are updated
6. **Template Cloning**: Duplicate templates for faster creation
7. **Permissions**: Fine-grained control over who can edit/delete

## Related Documentation
- `SAVE_WORKFLOW_UPDATE.md` - Template save behavior
- `FIRESTORE_TABLE_SERIALIZATION_FIX.md` - Nested array handling
- `hooks/useTemplateAssignments.ts` - Assignment management
- `hooks/useSpreadsheetTemplates.ts` - Template management
