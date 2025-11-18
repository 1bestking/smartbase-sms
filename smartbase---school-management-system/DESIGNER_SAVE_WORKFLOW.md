# Designer Save & Sync Workflow - Fixed

## Date: 2025-11-04

## Overview
The Template Designer has two separate save operations that work together:

1. **Save Template** (Ctrl+S) - Saves the template to the database
2. **Update Assignments** (Button) - Pushes template changes to teacher assignments

---

## How It Works

### 🎨 **Step 1: Design Your Template**
- Create/edit grade sheet templates in the designer
- Changes are tracked in real-time
- Status badge shows: **"Unsaved"** (amber dot)

### 💾 **Step 2: Save Template**
- Press **Ctrl+S** or click Save button
- Template is saved to `spreadsheetTemplates` collection
- Status badge changes to: **"Saved"** (green checkmark)
- **Important**: `hasUnsyncedChanges` is set to `true`

### 🔄 **Step 3: Update Assignments (Optional)**
- A purple **"Update Assignments"** button appears in the header
- This button only appears when there are unsynced changes
- Clicking it pushes the template updates to all teacher assignments
- After successful update, the button disappears

---

## State Management

### `hasUnsavedChanges`
- **True**: Template has changes that haven't been saved to database
- **False**: All changes are saved to database
- **Warning on exit**: "⚠️ Your template has unsaved changes!"

### `hasUnsyncedChanges`
- **True**: Template is saved, but changes haven't been pushed to teacher assignments
- **False**: All changes are synced to assignments
- **Warning on exit**: "✅ Template is saved, but changes haven't been pushed to teacher assignments yet."

---

## User Experience Flow

### Scenario 1: Save and Leave (Without Syncing)
```
1. User edits template
2. User presses Ctrl+S
   ✅ Template saved to database
   🟣 "Update Assignments" button appears
3. User clicks "Back"
   ⚠️ Warning: "Template is saved, but changes haven't been pushed to teacher assignments yet."
4. User can:
   - Cancel → Go back and click "Update Assignments"
   - OK → Leave (template saved, but teachers won't see changes yet)
```

**Result**: Template IS saved (no data loss), but teachers won't see the updates until admin clicks "Update Assignments" button.

### Scenario 2: Save and Sync (Complete Workflow)
```
1. User edits template
2. User presses Ctrl+S
   ✅ Template saved
   🟣 "Update Assignments" button appears
3. User clicks "Update Assignments"
   ✅ Changes pushed to all teacher assignments
   🟣 Button disappears
4. User clicks "Back"
   ✅ No warnings - everything is synced
```

**Result**: Template saved AND teachers can see the updates immediately.

### Scenario 3: Leave Without Saving
```
1. User edits template
2. User clicks "Back" (without saving)
   ⚠️ Warning: "Your template has unsaved changes!"
3. User can:
   - Cancel → Go back and save
   - OK → Lose all changes
```

**Result**: Changes are lost if user clicks OK.

---

## Recent Fixes Applied

### Fix 1: Clarified Warning Messages
**Before:**
- "You have unsaved changes to teacher assignments. Are you sure you want to leave?"
- **Problem**: Confusing - template IS saved, user doesn't know if they're losing data

**After:**
- "✅ Template is saved, but changes haven't been pushed to teacher assignments yet."
- **Benefit**: Clear that no data is lost, but teachers won't see updates

### Fix 2: Visual Feedback
- ✅ Green checkmark: Template saved
- 🟣 Purple button: Click to sync to assignments
- 🟡 Amber dot: Unsaved changes

---

## Technical Details

### Auto-save on Ctrl+S
```typescript
// Keyboard shortcut handler (lines 220-240)
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      if (isTemplateSaved && templateName.trim()) {
        saveTemplate(elements, templateName, canvasStateToSave);
      }
    }
  };
  
  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}, [elements, templateName, isTemplateSaved, canvasStateToSave, saveTemplate]);
```

### Template Save Function
```typescript
// Saves to spreadsheetTemplates collection
const saveTemplate = async (currentElements, currentName, currentCanvasState) => {
  // Serialize elements for Firestore
  const serializedElements = serializeElementsForFirestore(currentElements);
  
  // Save/update template
  if (templateId) {
    await updateDoc(templateRef, templateData);
    setHasUnsyncedChanges(true); // Mark as needing sync
  } else {
    const docRef = await addDoc(templatesRef, templateData);
    setTemplateId(docRef.id);
  }
  
  setHasUnsavedChanges(false); // Mark as saved
  setLastSaveTime(new Date());
};
```

### Update Assignments Function
```typescript
// Pushes changes to templateAssignments collection
const handleUpdateAssignments = async () => {
  const syncResult = await syncTemplateUpdatesToAssignments(
    templateId,
    elements,
    schoolId
  );
  
  if (syncResult.updated > 0) {
    toast.success(`Successfully updated ${syncResult.updated} teacher assignment(s)!`);
    setHasUnsyncedChanges(false); // Hide button
  }
};
```

---

## Collections Involved

1. **`spreadsheetTemplates`**
   - Stores master templates created by admins
   - Updated when you press Ctrl+S or click Save
   - Fields: `name`, `elements`, `schoolId`, `createdBy`, etc.

2. **`templateAssignments`**
   - Stores individual assignments to teachers
   - Links a template to a specific teacher/class/subject
   - Updated when you click "Update Assignments" button
   - Fields: `templateId`, `instructorId`, `elements`, `templateElements`, etc.

---

## Best Practices

### For Admins:
1. ✅ **Always save first** (Ctrl+S)
2. ✅ **Click "Update Assignments"** if teachers need the changes immediately
3. ✅ **Check the status badge** - green checkmark means saved
4. ✅ **Look for purple button** - it means changes need to be synced

### For Developers:
1. ✅ `hasUnsavedChanges` = template not saved to DB (data loss risk)
2. ✅ `hasUnsyncedChanges` = template saved but not pushed to teachers (no data loss)
3. ✅ Keep both states separate for clarity
4. ✅ Use clear warning messages

---

## FAQ

**Q: I saved my work but still see a warning. Did I lose data?**
A: No! Your template is saved. The warning means you haven't pushed changes to teacher assignments yet. Click "Update Assignments" button if teachers need the updates.

**Q: What happens if I leave without clicking "Update Assignments"?**
A: Template is safe in the database. Teachers will continue using the old version until you click "Update Assignments".

**Q: Is there auto-save?**
A: Yes! Press Ctrl+S anytime to save. The keyboard shortcut works throughout the designer.

**Q: How do I know if my changes are synced to teachers?**
A: If you don't see the purple "Update Assignments" button, everything is synced.

---

## Status: ✅ Working Correctly

The designer now properly:
- ✅ Saves templates without data loss
- ✅ Tracks unsaved vs unsynced states separately
- ✅ Shows clear warnings with context
- ✅ Provides visual feedback (badges, buttons)
- ✅ Supports Ctrl+S keyboard shortcut
- ✅ Syncs changes to teacher assignments on demand
