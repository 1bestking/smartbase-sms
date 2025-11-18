# Advanced Template Editing Feature

## Overview
Admins now have **full editing control** over uploaded Excel templates in the preview modal. Edit columns, modify data, add/remove rows and columns - all before assigning templates to teachers.

---

## 🎯 Key Features

### 1. **Edit Mode Toggle**
- Switch between Preview and Edit modes
- Separate views for viewing vs. editing
- Unsaved changes warning

### 2. **Column Editing**
✅ Edit column properties:
- Name
- Weight (percentage)
- Max value
- Category (Quiz, Test, Exam, Assignment, Project, Attendance, Custom)

✅ Add new columns
✅ Remove columns
✅ Real-time weight calculation

### 3. **Data Editing**
✅ Edit table headers
✅ Edit any cell value
✅ Add new rows
✅ Delete rows
✅ Inline editing with visual feedback

### 4. **Validation & Safety**
✅ Weight validation (must sum to 100%)
✅ Duplicate column name detection
✅ Unsaved changes warning
✅ Confirm before discarding edits

---

## 🚀 How to Use

### Step 1: Upload Excel Template

1. Go to: **Admin Dashboard** → **Master Grade Sheets** → **Create New Sheet**
2. Fill in: Class, Subject, Teacher, Term/Year
3. Upload Excel file with your template
4. Click **"👁️ Preview Template"**

### Step 2: Enter Edit Mode

In the preview modal:
1. Click **"✏️ Edit Template"** button (bottom left)
2. Interface switches to Edit Mode
3. Badge changes from "✓ Complete File Content" to "✏️ Editing"

### Step 3: Edit Columns

**To Edit a Column:**
1. Find the column in "Column Configuration" section
2. Edit fields:
   - **Name**: Change column title
   - **Weight %**: Adjust grading weight
   - **Max**: Set maximum score
   - **Category**: Select type from dropdown

**To Add a Column:**
1. Click **"+ Add Column"** button
2. New column appears with default values
3. Edit the values as needed

**To Remove a Column:**
1. Click **"🗑️ Remove"** on the column card
2. Confirm deletion

### Step 4: Edit Table Data

**Edit Headers:**
- Click on any header cell (green background)
- Type new header name
- Press Tab or click away

**Edit Cell Values:**
- Click on any data cell
- Cell highlights (yellow background)
- Type new value
- Press Tab or click away

**Add Rows:**
1. Click **"+ Add Row"** button (top right of table)
2. New empty row appears at bottom
3. Fill in data

**Delete Rows:**
1. Click **"🗑️"** button in Actions column
2. Confirm deletion

### Step 5: Save Changes

1. Click **"✓ Save Changes"** button
2. System validates:
   - Total weight sums to 100% (warns if not)
   - No duplicate column names
3. If valid, changes are applied
4. Returns to Preview mode

**To Cancel:**
- Click **"✕ Cancel Edit"**
- Confirms if you have unsaved changes
- Discards all edits

---

## 📋 Visual Indicators

### Edit Mode Active
```
Badge: ✏️ Editing (orange)
Buttons: ✓ Save Changes | ✕ Cancel Edit
Warning: ⚠️ Unsaved changes (appears when editing)
```

### Preview Mode
```
Badge: ✓ Complete File Content (green)
Button: ✏️ Edit Template
```

### Editable Elements
- **Column Cards**: Input fields visible
- **Headers**: Green background with input
- **Cells**: Yellow highlight on focus
- **Actions Column**: Delete buttons visible

---

## 🔧 Features in Detail

### Column Configuration

**View Mode:**
```
┌─────────────────────────┐
│ 1. Quiz 1        [quiz] │
│ Weight: 20% Max: 50 Min:0│
└─────────────────────────┘
```

**Edit Mode:**
```
┌─────────────────────────┐
│ 1.            🗑️ Remove │
│ [Quiz 1____________]    │
│ [20__] [50__]          │
│ [Category▼]            │
└─────────────────────────┘
```

### Table Editing

**View Mode:**
- Read-only cells
- Scrollable view
- No actions column

**Edit Mode:**
- Actions column with delete buttons
- Editable headers (green inputs)
- Editable cells (yellow on focus)
- Add Row button

---

## ✅ Validation Rules

### 1. **Weight Validation**
```javascript
Total weight = Sum of all column weights
Required: 100%
Tolerance: ±0.1%
```
- **If not 100%**: Warning dialog
- **Option**: Continue anyway or go back to edit

### 2. **Duplicate Names**
```javascript
Column names must be unique (case-insensitive)
```
- **If duplicates found**: Error alert
- **Action**: Must fix before saving

### 3. **Empty Values**
- Columns can have 0 weight (warning shown)
- Empty cells are allowed
- Empty column names are allowed but not recommended

---

## 🎨 User Interface

### Color Coding
| Element | Color | Meaning |
|---------|-------|---------|
| Orange Badge | 🟠 | Edit mode active |
| Green Badge | 🟢 | Preview mode / saved |
| Yellow Cell | 🟡 | Cell being edited |
| Yellow Warning | 🟡 | Unsaved changes |
| Green Button | 🟢 | Save (enabled when changes exist) |
| Red Button | 🔴 | Delete action |

### Button States
| Button | State | Action |
|--------|-------|--------|
| ✏️ Edit Template | Always enabled | Enter edit mode |
| ✓ Save Changes | Enabled when changes | Save and exit edit |
| ✕ Cancel Edit | Always enabled | Discard and exit |
| + Add Column | Always enabled | Add new column |
| + Add Row | Always enabled | Add new row |
| 🗑️ Remove | Always enabled | Delete item |

---

## 💡 Tips & Best Practices

### For Optimal Editing:

1. **Review First**: Preview the entire template before editing
2. **Plan Changes**: Know what you want to change
3. **Edit in Sections**: 
   - First: Column configuration
   - Then: Headers
   - Finally: Data rows
4. **Check Weights**: Ensure they add up to 100%
5. **Unique Names**: Use clear, distinct column names
6. **Save Often**: Save after major changes (exits edit mode, but you can re-enter)

### Common Workflows:

**Scenario 1: Fix Column Weights**
```
1. Enter Edit Mode
2. Find columns with wrong weights
3. Adjust weight values
4. Verify total = 100%
5. Save Changes
```

**Scenario 2: Add Missing Assessment**
```
1. Enter Edit Mode
2. Click "+ Add Column"
3. Name it (e.g., "Final Project")
4. Set weight, max, category
5. Adjust other weights to maintain 100%
6. Save Changes
```

**Scenario 3: Remove Unwanted Column**
```
1. Enter Edit Mode
2. Find column to remove
3. Click "🗑️ Remove"
4. Confirm deletion
5. Redistribute weights if needed
6. Save Changes
```

**Scenario 4: Edit Student Names**
```
1. Enter Edit Mode
2. Click on student name cells
3. Correct spelling/formatting
4. Save Changes
```

---

## ⚠️ Warnings & Limitations

### Warnings

⚠️ **Unsaved Changes**
- Displayed when any edit is made
- Prevents accidental data loss
- Confirms before closing/canceling

⚠️ **Weight Total ≠ 100%**
- Warning dialog shown
- Can continue (not recommended)
- Should fix for accurate grading

⚠️ **Duplicate Column Names**
- Blocks saving
- Must be resolved
- Check for typos/case differences

### Limitations

- **No Undo**: Changes can't be undone (cancel to discard all)
- **No Column Reordering**: Columns stay in current order
- **Save Exits Edit**: Must re-enter to make more changes
- **One Editor**: Only one admin can edit at a time (local state)

---

## 🐛 Troubleshooting

### "Can't save changes"
**Causes:**
- Weights don't sum to 100%
- Duplicate column names
- System validation error

**Solutions:**
- Check total weight calculation
- Ensure unique column names
- Review console for errors

### "Lost my changes"
**Causes:**
- Clicked Cancel instead of Save
- Closed modal with unsaved changes
- Browser/tab closed

**Solutions:**
- Always click "✓ Save Changes"
- Heed unsaved changes warnings
- Re-upload Excel and edit again

### "Edit button doesn't work"
**Causes:**
- Already in edit mode
- Modal not fully loaded
- Excel parse error

**Solutions:**
- Check current mode (badge color)
- Wait for template to load
- Re-upload Excel file

---

## 📊 Example Workflow

### Complete Editing Session

```plaintext
1. Upload Excel (50 students, 5 columns)
   → Click "Preview Template"

2. Review Preview
   → Notice: "Quiz 2" should be "Midterm"
   → Notice: Weight distribution off

3. Enter Edit Mode
   → Click "✏️ Edit Template"
   → Badge changes to "✏️ Editing"

4. Fix Column Name
   → Find "Quiz 2" in Column Configuration
   → Change name to "Midterm"
   → Change category from "quiz" to "test"

5. Adjust Weights
   → Quiz 1: 10% → 15%
   → Midterm: 20% → 25%
   → Final: 30% → 30%
   → Project: 40% → 30%
   → Total: 100% ✓

6. Fix Student Name
   → Find row with "Jhon Doe"
   → Click cell, change to "John Doe"

7. Add Missing Student
   → Click "+ Add Row"
   → Fill in: "Jane Smith" and empty grades

8. Save
   → Click "✓ Save Changes"
   → Validation passes
   → Returns to Preview
   → Changes applied!

9. Verify & Assign
   → Review updated template
   → Click "Create & Assign to Teacher"
```

---

## 🎓 Advanced Tips

### Power User Tricks:

1. **Tab Navigation**: Press Tab to move between editable fields quickly

2. **Batch Editing**: Make all related changes before saving (editing exits and re-entering loses undo ability)

3. **Weight Distribution**: If removing a column, distribute its weight proportionally to remaining columns

4. **Template Variants**: Edit and save, then re-upload modified version for different classes

5. **Validation Preview**: Before saving, mentally check:
   - ✓ All column names unique?
   - ✓ Weights sum to 100%?
   - ✓ Max values reasonable?
   - ✓ Categories correct?

---

## 📝 Summary

### What You Can Edit:
✅ Column names, weights, max values, categories  
✅ Add/remove columns  
✅ All table headers  
✅ All cell data  
✅ Add/remove data rows  

### Safety Features:
✅ Validation before saving  
✅ Unsaved changes warnings  
✅ Confirmation dialogs  
✅ Cancel without saving  

### Result:
🎯 **Complete control over templates before teacher assignment!**

No more re-uploading Excel files for small fixes. Edit directly in the preview, validate, and assign with confidence.

---

**Last Updated**: 2025-10-17  
**Version**: 1.0 (Advanced Editing Release)  
**Status**: ✅ Production Ready
