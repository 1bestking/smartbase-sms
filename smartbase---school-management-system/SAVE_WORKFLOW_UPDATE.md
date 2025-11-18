# Save Workflow Update - DedicatedDesigner

## Changes Made

### 1. **Disabled Auto-Save**
- Removed the automatic draft saving that occurred every 2 seconds after changes
- Removed the `autoSaveDraft` function and its timer logic
- Elements changes now only mark the template as having unsaved changes without triggering saves

### 2. **Implemented Proper Ctrl+S Workflow**
- **Ctrl+S** (or Cmd+S on Mac) now saves the template permanently
- First time: Opens modal to enter template name
- Subsequent saves: Directly updates the existing template without creating duplicates

### 3. **Single Template Persistence**
- Once a template is saved with a name, all future saves (Ctrl+S or manual) update the **same template**
- Template ID is tracked and reused for all updates
- No more multiple templates created from repeated saves

### 4. **State Management Updates**

**Removed:**
- `draftId` - No longer needed since we don't save drafts
- `isAutoSaving` - No auto-save state
- `lastAutoSave` - No auto-save timestamp
- `autoSaveTimerRef` - No timer needed

**Added:**
- `templateId` - Tracks the permanent template ID
- `isSaving` - Indicates when a save operation is in progress
- `lastSaveTime` - Timestamp of last manual save
- `isTemplateSaved` - Boolean flag to track if template has been named/saved at least once

### 5. **Save Function Behavior**

#### `saveTemplate(currentElements, currentName)`
- Single function handling all save operations
- If `templateId` exists: **Updates** existing template (no new document)
- If no `templateId`: **Creates** new template and stores the ID
- Serializes elements properly for Firestore compatibility
- Shows success/error toasts

#### `handleSaveClick(savedElements)`
- Called when user clicks save button or uses Ctrl+S
- If template has been saved before: Calls `saveTemplate` directly
- If first time: Opens modal to get template name

#### `handleConfirmSave(name)`
- Called when user confirms template name in modal
- Saves the template with the provided name
- Sets `isTemplateSaved = true` so future saves don't show modal

### 6. **UI Updates**

**Status Badge:**
- Shows "Saving" with spinner when save is in progress
- Shows "Unsaved" with amber dot when there are unsaved changes
- Shows "Saved" with green checkmark after successful save

**Keyboard Shortcut Label:**
- Changed from "Publish" to "Save" for clarity

**Back Button:**
- Shows confirmation dialog if there are unsaved changes
- Prevents accidental loss of work

## User Experience Flow

### First Time Save:
1. User designs template
2. Presses Ctrl+S or clicks Save
3. Modal opens asking for template name
4. User enters name and clicks "Save Template"
5. Template is created in Firestore
6. Template ID is stored locally

### Subsequent Saves:
1. User makes changes to the template
2. Presses Ctrl+S or clicks Save
3. Template is **updated directly** (no modal)
4. Success toast shows "Template saved successfully!"
5. Same template ID is used - no duplicates created

### Editing Existing Template:
1. User opens an existing template for editing
2. `templateId` is loaded from `initialTemplate.id`
3. `isTemplateSaved` starts as `true`
4. All saves update the existing template

## Benefits

✅ **No Auto-Save Interruptions**: Designer works exactly as user intends without background saves
✅ **Explicit Control**: User decides when to save with Ctrl+S
✅ **No Duplicates**: Single template is maintained across all saves
✅ **Clear Feedback**: Status badge shows save state clearly
✅ **Data Safety**: Confirmation on exit if unsaved changes exist
✅ **Efficient**: Updates existing document instead of creating new ones

## Technical Details

### Firestore Operations
- **First Save**: `addDoc()` to `spreadsheetTemplates` collection
- **Subsequent Saves**: `updateDoc()` on the same document reference
- **No Drafts**: All saves mark `isDraft: false` and `isActive: true`

### Serialization
- Table elements with nested arrays are properly serialized before saving
- Uses `serializeElementsForFirestore()` utility function
- Prevents Firestore "nested arrays not supported" errors

### Keyboard Handling
- Ctrl+S is intercepted with `e.preventDefault()` to avoid browser save dialog
- Works with both Ctrl (Windows/Linux) and Cmd (Mac)
- Event listener is properly cleaned up on unmount

## Testing Checklist

- [ ] Create new template with Ctrl+S - should show modal
- [ ] Enter name and save - should create template
- [ ] Make changes and press Ctrl+S - should update without modal
- [ ] Check Firestore - should see one template, not multiple
- [ ] Edit existing template - should update same template
- [ ] Press back with unsaved changes - should show confirmation
- [ ] Status badge shows correct states: Unsaved → Saving → Saved

## Migration Notes

**For existing templates:**
- Opening an existing template will load its ID
- All subsequent saves will update that template
- No changes needed to existing data

**For users:**
- Must explicitly save with Ctrl+S (no auto-save safety net)
- First save requires entering a template name
- Template name can be edited in the header input field
