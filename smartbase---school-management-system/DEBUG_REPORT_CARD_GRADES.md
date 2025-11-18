# Debug Report Card Grades - Step by Step

## Problem
Grades are successfully published (admin sees success message), but students can't see grades in their report card table.

## Debugging Steps

### Step 1: Verify Grades in Firestore

1. Open Firebase Console
2. Go to Firestore Database
3. Navigate to `studentReportCards` collection
4. Find document: `{schoolId}_{studentId}` (e.g., `u6YqWsGCL9FVYPNFiXQX_BdixpOke0Cgw1zBqI3a2cpEy8wu2`)
5. Check the `grades` field

**Expected Structure:**
```json
{
  "grades": {
    "Art": {
      "1st period": "85",
      "quiz": "90",
      "assignment": "88"
    },
    "Music": {
      "1st period": "92",
      "quiz": "87"
    }
  }
}
```

**Also check `templateElements`** - this is an array containing the table with cells.

### Step 2: Check Browser Console (Student View)

When student logs in and views report card:

1. Open DevTools (F12)
2. Go to Console tab
3. Look for these messages:

**Success Messages:**
```
✅ Report card loaded/updated in real-time
📊 Grades count: 2
📚 Grades available: 2 subjects
```

**Grade Replacement Messages:**
```
📊 Processing table #1: 5 rows, 2 subjects available
📚 Found subject "Art" in row 2, grades: { "1st period": "85", ... }
✅ Matched column "1st period" with keyword "1st period" → value: 85
✅ Updated cell[2][1]
```

**Failure Messages:**
```
❌ No grades in grades object
⚠️ Subject "Art" not found in grades
❌ Could not match column "1st period" with any keyword
```

### Step 3: Inspect Actual Table Data

In browser console (student logged in), run:

```javascript
// Get the report card element
const canvas = document.querySelector('[style*="position: relative"]');
const tables = canvas?.querySelectorAll('[style*="position: absolute"]');

// Find the grade table (usually the one with subjects)
tables?.forEach((table, idx) => {
  console.log(`Table ${idx}:`, table.textContent);
});
```

This shows what's actually rendered in the UI.

### Step 4: Check Firestore Directly

In browser console (must be logged in):

```javascript
const { doc, getDoc } = await import('firebase/firestore');
const { db } = await import('./src/config/firebase');

// Replace with actual IDs
const schoolId = 'u6YqWsGCL9FVYPNFiXQX';
const studentId = 'BdixpOke0Cgw1zBqI3a2cpEy8wu2';
const docId = `${schoolId}_${studentId}`;

const rcRef = doc(db, 'studentReportCards', docId);
const snap = await getDoc(rcRef);
const data = snap.data();

console.log('📊 Grades object:', data.grades);
console.log('📋 Template elements count:', data.templateElements?.length);

// Find table element
const table = data.templateElements?.find(el => el.type === 'table');
console.log('🔍 Table element:', table);

// Check if table has grades in cells
if (table && table.data) {
  if (Array.isArray(table.data)) {
    // 2D array format
    console.log('Table format: 2D array');
    console.log('First row (headers):', table.data[0]);
    console.log('Second row (first subject):', table.data[1]);
  } else if (table._rowCount) {
    // Flattened format
    console.log('Table format: Flattened');
    console.log('Row count:', table._rowCount);
    console.log('Col count:', table._colCount);
    console.log('First 10 cells:', table.data.slice(0, 10));
  }
}
```

### Step 5: Common Issues & Solutions

| Issue | Symptom | Solution |
|-------|---------|----------|
| **Grades not in Firestore** | `grades: {}` or missing | Publishing didn't save grades correctly |
| **Table cells empty** | Cells have `content: ""` | Grade writing to cells failed |
| **Grades in wrong format** | `grades: {"Art": "85"}` instead of nested | Grade extraction format mismatch |
| **Subject name mismatch** | Can't find "Art" in table | Report card uses different subject name (e.g., "Arts", "Visual Art") |
| **Column header mismatch** | Can't match "1st period" | Report card column header different (e.g., "First", "Period 1") |

### Step 6: Verify Grade Replacement Logic

The system uses this matching logic:

**Subject Matching:**
- Exact match: `"Art" === "Art"`
- Contains: `"Art" in "Visual Art"` or `"Art" in "art"`
- Case-insensitive

**Column Matching:**
- Direct: `"1st period" === "1st period"`
- Contains: `"1st" in "1st period"`
- Number extraction: `"1st period"` matches `"First Period"`
- Ordinal: `"first"` matches `"1st"` matches `"1"`

### Step 7: Force Re-render

If grades ARE in Firestore but not showing:

```javascript
// In browser console
window.location.reload();
```

The real-time listener should pick up changes automatically, but refresh helps.

### Step 8: Check for JavaScript Errors

In DevTools Console, look for red error messages. Common errors:

```
TypeError: Cannot read property 'content' of undefined
```
= Table cell structure issue

```
grades is not iterable
```
= Grades object format issue

## Expected Flow

1. **Admin publishes** →
2. **Grades written to Firestore:**
   - `grades` object updated
   - `templateElements` table cells updated
3. **Student loads report card** →
4. **Viewer reads from Firestore:**
   - Loads `grades` object
   - Loads `templateElements`
5. **Keyword replacement runs:**
   - Deserializes table
   - Matches subjects to rows
   - Matches keywords to columns
   - Writes grades to cells
6. **UI renders** →
7. **Student sees grades!**

## Troubleshooting by Console Messages

### If you see: "✅ Grades count: 0"
**Problem:** Grades object is empty in Firestore
**Check:** Did publishing actually save grades?

### If you see: "📚 Found subject 'Art' in row 2, grades: {}"
**Problem:** Subject exists but has no grade data
**Check:** Grade extraction failed during publishing

### If you see: "❌ Could not match column 'quiz' with any keyword"
**Problem:** Column header doesn't match keyword
**Check:** Report card column headers match grade keywords

### If you see: "✅ Matched column... → value: 85" but grades still not visible
**Problem:** UI rendering issue or cell format problem
**Check:** Inspect actual DOM elements, check for React key issues

## Quick Fix Commands

### Re-publish Grades (as admin):
```javascript
// Go to Published Grade Sheets
// Click "Publish" button again
// Check console for errors
```

### Manually Update Student Report Card (emergency):
```javascript
const { doc, updateDoc } = await import('firebase/firestore');
const { db } = await import('./src/config/firebase');

const rcRef = doc(db, 'studentReportCards', 'schoolId_studentId');
await updateDoc(rcRef, {
  grades: {
    "Art": {
      "1st period": "85",
      "quiz": "90"
    }
  },
  updatedAt: new Date().toISOString()
});

console.log('✅ Manually updated grades');
```

## Success Indicators

✅ Publishing shows: "Published grades to 1 students!"
✅ Firestore shows non-empty `grades` object
✅ Console shows: "Found subject... grades: {...}"
✅ Console shows: "Matched column... → value: 85"
✅ Student sees grades in table cells
