# Table Control Buttons Restoration

## Date: January 31, 2025

## Overview
Restored the table control buttons (Add Row, Add Column, Import Students) and delete buttons that were previously removed. These buttons now only appear in **admin designer mode**, not in teacher gradebook view.

---

## Problem Statement

The table modification buttons were removed to prevent teachers from modifying template structure. However, this also removed them from the admin template designer, making it impossible for admins to:
- Add new rows to tables
- Add new columns to tables
- Import student lists
- Delete rows or columns

---

## Solution

Introduced a new `designerMode` prop that travels through the component chain to control when table modification buttons should be visible.

### Key Principle
- **`readOnly`**: Controls whether cells can be edited
- **`designerMode`**: Controls whether structure can be modified (add/delete rows/columns)

### Component Flow

```
Admin Designer (readOnly=false)
└── Canvas (designerMode=!readOnly → true)
    └── DraggableElement (designerMode=true)
        └── TableRenderer (designerMode=true)
            ✅ Shows: Add Row, Add Column, Import Students, Delete buttons

Teacher Gradebook (no designerMode prop)
└── TemplateGradeView (designerMode=false by default)
    └── DraggableElement (designerMode=false)
        └── TableRenderer (designerMode=false)
            ❌ Hides: Add Row, Add Column, Import Students, Delete buttons
            ✅ Shows: Editable cells for grade entry
```

---

## Files Modified

### 1. **`components/dashboard/TemplateGradeView.tsx`**
**Changes:**
- Added `designerMode?: boolean` prop to interface (defaults to false)
- Passes `designerMode` to DraggableElement

```typescript
interface TemplateGradeViewProps {
  // ... existing props
  designerMode?: boolean; // If true, shows add/delete buttons for rows/columns
}

// Usage
<DraggableElement
  {...props}
  readOnly={readOnly}
  designerMode={designerMode}  // ← New
  schoolId={schoolId}
/>
```

### 2. **`components/dashboard/academics/DraggableElement.tsx`**
**Changes:**
- Added `designerMode?: boolean` prop to component interface
- Updated `renderElement` function signature to include `designerMode`
- Passes `designerMode` to TableRenderer

```typescript
export const DraggableElement: React.FC<{
  // ... existing props
  designerMode?: boolean;  // ← New
}> = ({ ..., designerMode, ... }) => {
  // ...
  {renderElement(element, onUpdate, cellSelection, anchorCell, onCellSelectionChange, readOnly, designerMode, protectedColumns, schoolId)}
}
```

### 3. **`components/dashboard/academics/TableRenderer.tsx`**
**Changes:**
- Added `designerMode?: boolean` prop (defaults to false)
- Restored floating action buttons (Add Row, Add Column, Import Students)
- Restored delete column buttons
- Restored delete row buttons
- All modification buttons now conditional on `designerMode === true`

**Floating Action Buttons:**
```typescript
{/* Only visible in designer mode */}
{designerMode && (
  <div className="sticky bottom-4...">
    <button onClick={() => addRow(...)}>Add Row</button>
    <button onClick={() => addCol(...)}>Add Column</button>
    {schoolId && (
      <button onClick={() => setShowClassModal(true)}>
        Import Students
      </button>
    )}
  </div>
)}
```

**Delete Column Button:**
```typescript
{/* Only in designer mode */}
{designerMode && i > 0 && (
  <button
    onClick={(e) => { removeCol(i); }}
    className="absolute top-1 right-1 w-5 h-5 bg-red-500..."
    title="Delete column"
  >
    <TrashIcon className="w-3 h-3" />
  </button>
)}
```

**Delete Row Button:**
```typescript
{/* Only in designer mode and on first cell */}
{isFirstCell && designerMode && rowIndex > 0 && (
  <button
    onClick={(e) => { removeRow(rowIndex); }}
    className="absolute top-1 left-1 w-5 h-5 bg-red-500..."
    title="Delete row"
  >
    <TrashIcon className="w-3 h-3" />
  </button>
)}
```

### 4. **`components/dashboard/academics/Canvas.tsx`**
**Changes:**
- Passes `designerMode={!readOnly}` to DraggableElement
- When admin is designing (readOnly=false), designerMode=true
- When in preview/read-only mode, designerMode=false

```typescript
<DraggableElement
  {...props}
  readOnly={readOnly}
  designerMode={!readOnly}  // ← New: true when designing, false when viewing
  schoolId={schoolId}
/>
```

---

## Button Visibility Matrix

| Context | `readOnly` | `designerMode` | Buttons Visible? | Cell Editing? |
|---------|------------|----------------|------------------|---------------|
| **Admin Designer** | false | true | ✅ Yes | ✅ Yes |
| **Admin Preview** | true | false | ❌ No | ❌ No |
| **Teacher Gradebook** | false | false | ❌ No | ✅ Yes |
| **Admin Submissions View** | true | false | ❌ No | ❌ No |

---

## Buttons Restored

### Floating Action Buttons (Bottom of Table)
These appear when hovering over the table in designer mode:

1. **Add Row** (Blue Button)
   - Icon: Plus circle
   - Action: Adds a new row at the end of the table
   - Keyboard: None
   - Visibility: `designerMode === true`

2. **Add Column** (Green Button)
   - Icon: Plus circle
   - Action: Adds a new column at the end of the table
   - Keyboard: None
   - Visibility: `designerMode === true`

3. **Import Students** (Purple Button)
   - Icon: Plus icon
   - Action: Opens modal to select class and import students
   - Requires: `schoolId` to be present
   - Visibility: `designerMode === true && schoolId !== undefined`

### Delete Buttons

1. **Delete Column** (Red Button)
   - Position: Top-right corner of header cell
   - Icon: Trash icon
   - Action: Removes the entire column
   - Visibility: `designerMode === true && columnIndex > 0`
   - Note: Cannot delete first column (usually Name/ID)

2. **Delete Row** (Red Button)
   - Position: Top-left corner of first cell in row
   - Icon: Trash icon
   - Action: Removes the entire row
   - Visibility: `designerMode === true && rowIndex > 0`
   - Note: Cannot delete header row (rowIndex === 0)

---

## User Experience

### For Admins (Template Designer)
✅ **Can modify table structure:**
- Add rows and columns as needed
- Import students from classes
- Delete unwanted rows and columns
- Resize rows and columns by dragging
- All buttons appear on hover

### For Teachers (Gradebook)
✅ **Can edit grades:**
- Click cells to edit grades
- Protected columns (Name, ID) are read-only
- Auto-calculated columns are read-only
- Cannot modify table structure

❌ **Cannot modify structure:**
- No Add Row/Column buttons
- No Import Students button
- No Delete buttons
- Template structure remains fixed

---

## Testing Checklist

### Admin Designer Testing
- [ ] Open Academics → Designer → Create new template
- [ ] Add a table element to canvas
- [ ] Hover over table - verify floating buttons appear
- [ ] Click "Add Row" - verify new row appears
- [ ] Click "Add Column" - verify new column appears
- [ ] Click "Import Students" - verify modal opens (if schoolId present)
- [ ] Hover over column header - verify delete button appears
- [ ] Click delete column - verify column is removed
- [ ] Hover over first cell of row - verify delete button appears
- [ ] Click delete row - verify row is removed
- [ ] Save template - verify structure is preserved

### Teacher Gradebook Testing
- [ ] Login as teacher
- [ ] Navigate to Gradebook
- [ ] Select class and subject with assigned template
- [ ] Verify table loads with student data
- [ ] Hover over table - verify NO floating buttons appear
- [ ] Hover over columns - verify NO delete buttons
- [ ] Hover over rows - verify NO delete buttons
- [ ] Click cell to edit grade - verify editing works
- [ ] Verify Name/ID columns are protected
- [ ] Click Save - verify grades are saved
- [ ] Click Submit to Admin - verify submission works

### Edge Cases
- [ ] Template with no schoolId - Import button should not appear
- [ ] Single column table - Delete column on first column disabled
- [ ] Single row table (header only) - Delete row should not appear
- [ ] Read-only preview mode - No buttons should appear

---

## Technical Notes

### Prop Defaults
- `designerMode` defaults to `false` to ensure safety
- Must be explicitly set to `true` in admin designer contexts
- Teacher components don't need to know about this prop

### Performance
- Buttons use CSS `opacity` transitions for smooth hover effects
- Conditional rendering prevents unnecessary DOM nodes in teacher view
- No performance impact on cell editing functionality

### Backwards Compatibility
- Components without `designerMode` prop default to `false` (safe mode)
- Existing templates and data are not affected
- No database migrations required

---

## Future Enhancements

1. **Keyboard Shortcuts**
   - Ctrl+Shift+R: Add row
   - Ctrl+Shift+C: Add column
   - Del: Delete selected row/column

2. **Bulk Operations**
   - Add multiple rows at once
   - Add multiple columns at once
   - Batch delete rows/columns

3. **Undo/Redo**
   - Undo table structure changes
   - History of add/delete operations

4. **Templates**
   - Pre-defined table structures
   - Quick insert common table layouts

---

## Rollback Instructions

If issues arise, revert these commits:
1. Revert `Canvas.tsx` - Remove `designerMode={!readOnly}`
2. Revert `DraggableElement.tsx` - Remove `designerMode` prop
3. Revert `TableRenderer.tsx` - Remove `designerMode` conditional buttons
4. Revert `TemplateGradeView.tsx` - Remove `designerMode` prop

Alternatively, set `designerMode={false}` globally to disable all buttons.

---

## Summary

✅ **Successfully restored table control buttons for admin designer**

✅ **Buttons remain hidden in teacher gradebook view**

✅ **Clear separation between design mode and grade entry mode**

✅ **No breaking changes to existing functionality**

The system now provides full table editing capabilities for admins while maintaining strict structure enforcement for teachers.
