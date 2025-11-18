# Teacher Gradebook Manual Save Workflow

## Overview
The Enhanced Gradebook uses a **manual save** system where teachers explicitly click the "Save Grades" button to persist their work. This ensures teachers have full control over when their data is saved.

## How It Works

### 1. **Teacher Edits Grades**
```
Teacher types in a cell
  ↓
handleElementUpdate() captures the change
  ↓
localElements state is updated (in-memory)
  ↓
Changes are visible immediately in the UI
  ⚠️ NOT YET SAVED TO FIRESTORE
```

### 2. **Teacher Clicks "Save Grades"**
```
Click "💾 Save Grades" button
  ↓
handleSaveGrades() is triggered
  ↓
Serialize elements (flatten 2D arrays + materialize calculated values)
  ↓
Save to Firestore: templateAssignments/{assignmentId}
  ├── editedElements: [...] ✅ Teacher's work saved here
  ├── lastModified: timestamp
  ├── lastModifiedBy: teacherId
  └── lastModifiedByName: "Teacher Name"
  ↓
Show success toast: "✅ Grades saved successfully!"
```

### 3. **Teacher Submits to Admin**
```
Click "📤 Submit for Review" button
  ↓
Automatically calls handleSaveGrades() first (ensures latest data)
  ↓
Re-fetch editedElements from Firestore (double-check saved data)
  ↓
Create/update gradeSubmission document
  ├── templateElements: [...] ✅ Contains teacher's saved work
  ├── status: "submitted"
  ├── schoolId, classId, subject, etc.
  └── submittedAt: timestamp
  ↓
Admin sees this submission with ALL teacher inputs preserved
```

## Data Persistence Flow

### When Template Loads (Priority Order):
1. **Has `templateSyncedAt`?** → Use `templateElements` (admin's latest update)
2. **Has `editedElements`?** → Use `editedElements` ✅ (teacher's saved work)
3. **Fallback** → Use `elements` (original template)

### Critical: editedElements is the Source of Truth
- **Before Save**: Changes only in `localElements` (React state, NOT persistent)
- **After Save**: Changes written to `editedElements` (Firestore, persistent)
- **On Reload**: `editedElements` is loaded back into `localElements`

## Serialization Process

The `serializeElements()` function performs two critical operations:

### 1. Materialize Calculated Values
```typescript
// Convert 2D array if needed
let tableDataAs2D = reconstructIfFlat(tableEl.data);

// Materialize calculated columns (Average, Final Grade, etc.)
tableDataToSave = materializeCalculatedValues(
  tableDataAs2D,
  gradeSettings,
  readOnlyKeywords,
  [] // No protected columns
);
```

**Why?** Calculated values (like averages) must be permanently stored so admin sees them.

### 2. Flatten to Firestore Format
```typescript
// Convert 2D array to flat structure with _row/_col metadata
tableDataToSave.forEach((row, rowIdx) => {
  row.forEach((cell, colIdx) => {
    flatData.push({
      _row: rowIdx,
      _col: colIdx,
      ...cell // content, styles, etc.
    });
  });
});

return {
  ...element,
  _rowCount: tableDataToSave.length,
  _colCount: tableDataToSave[0].length,
  data: flatData
};
```

**Why?** Firestore doesn't support nested arrays, so we flatten before saving.

## Key Functions

### `handleElementUpdate(id, updates)`
- Updates `localElements` state when teacher edits a cell
- Changes are ONLY in memory (not saved yet)
- Fast and responsive UI

### `handleSaveGrades()`
```typescript
const handleSaveGrades = async () => {
  // 1. Get current elements from state
  const elementsToSave = localElements;
  
  // 2. Serialize (flatten + materialize calculated values)
  const serializedElements = await serializeElements(elementsToSave);
  
  // 3. Save to Firestore
  await updateDoc(assignmentRef, {
    editedElements: serializedElements,
    lastModified: serverTimestamp(),
    lastModifiedBy: currentUser.id,
    lastModifiedByName: `${currentUser.firstName} ${currentUser.lastName}`
  });
  
  // 4. Show success message
  toast.success('✅ Grades saved successfully!');
};
```

### `handleSubmitGrades()`
```typescript
const handleSubmitGrades = async () => {
  // 1. Save first (ensures everything is persisted)
  await handleSaveGrades();
  
  // 2. Re-fetch from Firestore to get confirmed saved data
  const latestAssignment = await getDoc(assignmentRef);
  const elementsToSubmit = latestAssignment.data().editedElements;
  
  // 3. Serialize again (ensures consistent format)
  const serializedElements = await serializeElements(elementsToSubmit);
  
  // 4. Create grade submission for admin
  await addDoc(collection(db, 'gradeSubmissions'), {
    templateElements: serializedElements, // ✅ Admin gets this
    status: 'submitted',
    // ... other metadata
  });
};
```

## Admin Publishing

When admin publishes grades:

```typescript
// Admin clicks "Publish Grades"
const submission = await getDoc(submissionDoc);
const teacherTemplateElements = submission.data().templateElements; // ✅ Has teacher's saved data

// Deserialize for display/verification
const deserializedElements = deserializeTableElements(teacherTemplateElements);

// Publish to student report cards
await publishToStudentReportCards(deserializedElements);
```

**Result**: Students see EXACTLY what the teacher saved, including:
- All entered grades
- Calculated averages/totals
- Any custom formatting
- Cell content and styles

## Best Practices for Teachers

### ✅ Do This:
1. Edit grades in the template
2. Click "💾 Save Grades" frequently
3. Verify data is saved (success toast appears)
4. Click "📤 Submit for Review" when ready
5. Wait for admin approval

### ❌ Don't Do This:
1. Edit grades and close browser without saving
2. Assume changes are auto-saved
3. Submit without saving first (though submit auto-saves)

## Testing Checklist

- [ ] Edit a cell → Don't save → Reload page → Verify changes are LOST
- [ ] Edit a cell → Click "Save" → Reload page → Verify changes PERSIST
- [ ] Edit multiple cells → Save → Check Firestore `editedElements`
- [ ] Save → Submit → Verify admin sees correct grades
- [ ] Admin publishes → Verify students see correct grades
- [ ] Verify calculated columns (Average) are materialized and saved

## Troubleshooting

### Issue: "Changes not saving"
**Check:**
1. Is "Save Grades" button clicked?
2. Does success toast appear?
3. Check browser console for errors
4. Verify Firestore rules allow teacher writes to `templateAssignments`

### Issue: "Admin sees wrong grades"
**Check:**
1. Did teacher click "Save" before "Submit"?
2. Check `gradeSubmissions/{id}/templateElements` in Firestore
3. Verify serialization didn't corrupt data

### Issue: "Calculated values missing"
**Check:**
1. Are grade settings configured for the school?
2. Are formulas active in grade settings?
3. Check `serializeElements()` logs for materialization

## Technical Flow Diagram

```
┌─────────────────────────────────────────────────┐
│  Teacher Gradebook UI                           │
│  ┌─────────────────────────────────────┐       │
│  │  Table Cells (editable)              │       │
│  │  - Student names                     │       │
│  │  - Grade columns                     │       │
│  │  - Calculated columns (readonly)     │       │
│  └─────────────────────────────────────┘       │
│          ↓ Edit                                 │
│  localElements (React state)                    │
│          ↓ Click "Save Grades"                  │
│  serializeElements()                            │
│  - Flatten 2D arrays                            │
│  - Materialize calculated values                │
│          ↓                                       │
│  Firestore: templateAssignments                 │
│  {                                              │
│    editedElements: [...],  ← SAVED HERE        │
│    lastModified: timestamp                      │
│  }                                              │
│          ↓ Click "Submit"                       │
│  Firestore: gradeSubmissions                    │
│  {                                              │
│    templateElements: [...], ← SUBMITTED HERE    │
│    status: "submitted"                          │
│  }                                              │
│          ↓ Admin publishes                      │
│  Firestore: studentReportCards                  │
│  {                                              │
│    elements: [...],         ← PUBLISHED HERE    │
│    status: "published"                          │
│  }                                              │
└─────────────────────────────────────────────────┘
```
