# Update Assignments Button Feature

## Overview
The designer page now includes a dedicated "Update Assignments" button that allows admins to manually push template changes to teacher assignments. This button appears only when there are saved changes that haven't been synchronized yet.

## How It Works

### Button Visibility Logic
```
┌──────────────────────────────────────┐
│  Admin makes changes in designer     │
└────────────────┬─────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────┐
│  Admin saves template (Ctrl+S)       │
│  hasUnsyncedChanges = true           │
└────────────────┬─────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────┐
│  "Update Assignments" button appears │
│  (Purple button in header)           │
└────────────────┬─────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────┐
│  Admin clicks "Update Assignments"   │
└────────────────┬─────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────┐
│  syncTemplateUpdatesToAssignments()  │
│  - Finds all teacher assignments     │
│  - Updates each assignment           │
│  - Preserves teacher grades          │
└────────────────┬─────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────┐
│  Success message shows count         │
│  hasUnsyncedChanges = false          │
│  Button disappears                   │
└──────────────────────────────────────┘
```

## Implementation Details

### State Variables Added
```typescript
const [hasUnsyncedChanges, setHasUnsyncedChanges] = useState(false);
const [isUpdatingAssignments, setIsUpdatingAssignments] = useState(false);
```

### When Button Appears
- ✅ After saving template changes (`setHasUnsyncedChanges(true)`)
- ✅ Only if template has been saved at least once (`templateId` exists)
- ✅ Positioned in the header next to template name

### When Button Disappears
- ✅ After successfully updating assignments
- ✅ If no teacher assignments found for this template
- ✅ When admin starts a new template (no `templateId`)

## User Flow

### Scenario 1: Making Changes and Updating
1. Admin opens existing template "Math Final Exam"
2. Adds new column "Bonus Points"
3. Presses **Ctrl+S** or clicks Save
   - Toast: "Template saved successfully!"
   - **"Update Assignments"** button appears (purple, animated)
4. Admin clicks **"Update Assignments"**
   - Button shows: "Updating..." with spinner
5. System finds 3 teacher assignments
6. Updates all 3 assignments
   - Toast: "Successfully updated 3 teacher assignment(s)!"
7. Button disappears
8. Teachers see new "Bonus Points" column instantly

### Scenario 2: Multiple Save Cycles
1. Admin modifies template
2. Saves → Button appears
3. Admin makes more changes
4. Saves again → Button still visible (changes not yet pushed)
5. Admin clicks "Update Assignments"
6. Button disappears
7. Admin makes NEW changes
8. Saves → Button appears again
9. Repeat cycle

### Scenario 3: No Assignments
1. Admin creates new template "Test Template"
2. Saves template
3. Button appears
4. Admin clicks "Update Assignments"
   - Toast: "No teacher assignments found for this template"
5. Button disappears (nothing to sync)

## Button Appearance

### Visual Design
```
┌─────────────────────────────────────┐
│ Header Bar                          │
│  ┌──────────────────────────────┐   │
│  │ [🔄 Update Assignments] ←─── Purple gradient button
│  └──────────────────────────────┘   │
└─────────────────────────────────────┘
```

### States
1. **Normal State**
   - Purple gradient background
   - Refresh icon + "Update Assignments" text
   - Hover: Slightly darker, shadow increases

2. **Loading State**
   - Spinning icon
   - Text: "Updating..."
   - Disabled (can't click again)

3. **Hidden State**
   - Button not rendered at all
   - Only appears when `hasUnsyncedChanges={true}`

## Code Changes

### File: DedicatedDesigner.tsx

#### 1. New State Variables (Lines 122-123)
```typescript
const [hasUnsyncedChanges, setHasUnsyncedChanges] = useState(false);
const [isUpdatingAssignments, setIsUpdatingAssignments] = useState(false);
```

#### 2. Modified saveTemplate Function (Lines 165-169)
```typescript
// After saving template to Firestore
toast.success('Template saved successfully!');
setHasUnsyncedChanges(true); // Show update button
```

#### 3. New handleUpdateAssignments Function (Lines 257-295)
```typescript
const handleUpdateAssignments = async () => {
  if (!templateId) {
    toast.error('Please save the template first');
    return;
  }
  
  setIsUpdatingAssignments(true);
  
  try {
    const syncResult = await syncTemplateUpdatesToAssignments(
      templateId,
      elements,
      schoolId
    );
    
    if (syncResult.updated > 0) {
      toast.success(`Successfully updated ${syncResult.updated} teacher assignment(s)!`);
      setHasUnsyncedChanges(false); // Hide button
    } else {
      toast.info('No teacher assignments found for this template');
      setHasUnsyncedChanges(false);
    }
    
    if (syncResult.failed > 0) {
      toast.error(`Warning: ${syncResult.failed} assignment(s) failed to update`);
    }
  } catch (error) {
    toast.error('Failed to update teacher assignments. Please try again.');
  } finally {
    setIsUpdatingAssignments(false);
  }
};
```

#### 4. Update Assignments Button in Header (Lines 378-403)
```typescript
{hasUnsyncedChanges && templateId && (
  <button
    onClick={handleUpdateAssignments}
    disabled={isUpdatingAssignments}
    className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-sm font-medium rounded-lg..."
  >
    {isUpdatingAssignments ? (
      <><svg className="animate-spin w-4 h-4">...</svg><span>Updating...</span></>
    ) : (
      <><svg className="w-4 h-4">🔄</svg><span>Update Assignments</span></>
    )}
  </button>
)}
```

#### 5. Enhanced Back Button Warning (Lines 303-306)
```typescript
if (hasUnsyncedChanges) {
  const confirmExit = window.confirm('You have unsaved changes to teacher assignments. Are you sure you want to leave?');
  if (!confirmExit) return;
}
```

## Benefits

### For Admins
1. **Control**: Decide exactly when to push changes to teachers
2. **Safety**: Review changes before affecting teacher gradebooks
3. **Visibility**: Clear indication when updates are pending
4. **Feedback**: Immediate confirmation of how many assignments updated

### For Teachers
1. **Stability**: Their gradebooks don't change unexpectedly
2. **Preparation**: Admin can coordinate timing of updates
3. **Confidence**: Changes only appear after admin explicitly pushes them

### For System
1. **Performance**: Reduces unnecessary syncs
2. **Reliability**: Manual trigger allows for verification
3. **Transparency**: Clear separation between save and sync operations

## Comparison: Old vs New Behavior

### Old Behavior (Auto-Sync on Save)
```
Admin saves → Automatically syncs to ALL assignments → Teachers see changes immediately
```
**Issues:**
- No control over when changes push
- Can't test changes before affecting teachers
- Updates happen even if admin isn't ready

### New Behavior (Manual Update Button)
```
Admin saves → Button appears → Admin clicks button when ready → Teachers see changes
```
**Advantages:**
- ✅ Admin control over timing
- ✅ Can save multiple times before pushing
- ✅ Clear indication of pending updates
- ✅ Better for testing and validation

## Edge Cases Handled

### 1. Template Not Saved Yet
- Button doesn't appear (requires `templateId`)
- If clicked somehow: "Please save the template first"

### 2. No Assignments Found
- Shows info message: "No teacher assignments found"
- Button disappears (nothing to sync)

### 3. Partial Failure
- Updates successful assignments
- Shows warning for failed ones
- Example: "Successfully updated 5 teacher assignment(s)! Warning: 1 assignment(s) failed to update"

### 4. Network Error
- Shows error message
- Button remains visible
- Admin can retry

### 5. Leaving Page with Unsynced Changes
- Warning: "You have unsaved changes to teacher assignments"
- Admin can cancel and update assignments first

## Testing Checklist

- [ ] Create new template → Save → Button appears
- [ ] Click button → Assignments update → Button disappears
- [ ] Make changes → Save → Button reappears
- [ ] Click button with no assignments → Info message → Button disappears
- [ ] Click button during update → Button disabled, shows "Updating..."
- [ ] Multiple teachers assigned → All get updated
- [ ] One assignment fails → Warning shown, others succeed
- [ ] Try to leave with unsynced changes → Warning appears
- [ ] Update assignments → Leave page → No warning
- [ ] Mobile view → Button text changes to "Update"

## Future Enhancements

1. **Preview Changes**: Show what will change before updating
2. **Selective Update**: Choose which teachers to update
3. **Schedule Updates**: Set a time for automatic sync
4. **Change Log**: Show history of updates
5. **Rollback**: Undo last update to assignments

## Summary

The Update Assignments button provides admins with:
- ✅ Manual control over when template changes push to teachers
- ✅ Clear visual feedback about pending updates
- ✅ Confirmation of successful synchronization
- ✅ Better workflow for testing and validating changes

This feature transforms template updates from automatic/uncontrolled to manual/controlled, giving admins the power to decide exactly when teachers should see new changes.
