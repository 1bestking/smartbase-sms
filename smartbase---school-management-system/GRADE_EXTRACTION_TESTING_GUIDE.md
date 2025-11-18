# Grade Extraction Testing Guide

## Quick Test Steps

### 1. Prepare Test Data

Ensure you have:
- ✅ A student in the system (e.g., "see me" with ID STU005)
- ✅ Teacher templates with grade tables containing that student
- ✅ Grade keywords configured (quiz, assignment, test, etc.)
- ✅ Student report card template with matching subjects

### 2. Verify Teacher Templates Have Grades

**Option A: Through UI**
1. Log in as a teacher
2. Open their grade template
3. Verify the student row has actual grade values filled in
4. Look for non-empty cells under quiz/assignment/test columns

**Option B: Through Firestore Console**
1. Go to Firebase Console → Firestore
2. Navigate to `templateAssignments` collection
3. Find the assignment document
4. Look at `editedElements` array → find table element → check `data` array
5. Verify cells have `content` property with grade values

### 3. Run the Publishing Process

1. Open browser Developer Tools (F12)
2. Go to Console tab
3. As an admin, navigate to Published Grade Sheets
4. Click "Publish" button for the template
5. **Watch the console output carefully**

### 4. Analyze Console Output

#### Look for Success Markers:

```
🚀 ENHANCED GRADE PUBLISHING SERVICE - STARTED
✅ Found 1 students
✅ Found 6 teacher templates
📝 Processing: see me (STU005)
✅ MATCH FOUND by Name: "see me" in row 3
🔬 DEBUGGING CELL STRUCTURE
   Cell 1: {"content": "STU005"}
   Cell 2: {"content": "85"}  ← GRADE FOUND!
   Cell 3: {"content": "90"}  ← GRADE FOUND!
✓ Extracted from cell.content: "85"
✅ MATCHED with keyword "assignment"
→ Extracted value: 85
✅ SUCCESS: Extracted 3 grade(s)
📊 WRITING GRADES TO REPORT CARD TABLE
✅ Updated 3 table cells
✅ Successfully published grades for see me
```

#### Look for Failure Markers:

**Empty Cells (Teacher hasn't entered grades):**
```
Column 2: "assignment"
   Full cell structure: {"content": ""}
❌ Could not extract value from cell
⏭️ Skipped (empty value after all extraction attempts)
❌ NO GRADES EXTRACTED
```
**Solution**: Teacher needs to enter grades in their template

**Student Not Found:**
```
❌ STUDENT NOT FOUND IN TABLE
Searched 2 rows
```
**Solution**: Teacher needs to add the student to their grade table

**Column Mismatch:**
```
Column 5: "1st period"
   Value: "85"
❌ No keyword match found
```
**Solution**: Add "1st period" as a grade keyword, or rename column to match existing keyword

### 5. Verify Report Card Update

After successful publishing:

1. Navigate to Student Report Card Viewer
2. Select the student (e.g., "see me")
3. Check that grades appear in the report card table
4. Grades should be in the correct subject rows and period columns

### 6. Common Debugging Scenarios

#### Scenario 1: Cell structure is unexpected

**Console shows:**
```
🔬 DEBUGGING CELL STRUCTURE
Cell 1: {"_row": 2, "_col": 1, "styles": {}}
Cell keys: ["_row", "_col", "styles"]
Cell values: [2, 1, {}]
❌ Could not extract value from cell
```

**This means**: The cell deserialization failed. The cell only has position metadata, no actual content.

**Action**: 
1. Check Firestore raw data
2. Verify `editedElements` vs `elements` are being used correctly
3. May need to re-save the teacher template

#### Scenario 2: Wrong field name

**Console shows:**
```
Cell structure: {"grade": "85", "comment": "Good work"}
❌ Could not extract value from cell
```

**This means**: The grade is stored in a `grade` field, not `content`

**Action**: Update the extraction code to also check `cell.grade`

#### Scenario 3: Grades in Firestore but not extracting

**Console shows:**
```
📊 Raw table data type: string
❌ Failed to parse table data
```

**This means**: Table data is double-serialized as JSON string

**Action**: Check if `deserializeElementsFromFirestore` was called correctly

### 7. Firestore Direct Inspection

To see the raw data structure:

```javascript
// In browser console (must be logged in):

// 1. Get the assignment document
const { doc, getDoc } = await import('firebase/firestore');
const { db } = await import('./src/config/firebase');

const assignmentId = 'YOUR_ASSIGNMENT_ID'; // Get from UI or Firestore
const assignmentRef = doc(db, 'templateAssignments', assignmentId);
const snap = await getDoc(assignmentRef);
const data = snap.data();

// 2. Inspect the table element
const tableElement = data.editedElements?.find(el => el.type === 'table') 
                     || data.elements?.find(el => el.type === 'table');

console.log('Table element:', tableElement);

// 3. If table data is flattened (has _rowCount)
if (tableElement._rowCount) {
  console.log('Table is in flattened format');
  console.log('Row count:', tableElement._rowCount);
  console.log('Col count:', tableElement._colCount);
  console.log('First 10 cells:', tableElement.data.slice(0, 10));
}

// 4. If table data is JSON string
if (typeof tableElement.data === 'string') {
  console.log('Table data is JSON string');
  const parsed = JSON.parse(tableElement.data);
  console.log('Parsed data:', parsed);
}

// 5. If table data is 2D array
if (Array.isArray(tableElement.data) && Array.isArray(tableElement.data[0])) {
  console.log('Table data is 2D array');
  console.log('Dimensions:', tableElement.data.length, 'x', tableElement.data[0].length);
  console.log('First row:', tableElement.data[0]);
  console.log('Second row:', tableElement.data[1]);
}
```

### 8. Expected vs Actual

#### Expected Flow:
1. Load teacher assignment from Firestore
2. Deserialize `editedElements` (or fallback to `elements`)
3. Find table element
4. Convert flattened format to 2D array if needed
5. Find student row by matching ID or name
6. Extract grades from cells with keyword-matching headers
7. Write grades to student report card
8. Save updated report card to Firestore

#### What to Check at Each Step:

| Step | Check Point | How to Verify |
|------|-------------|---------------|
| 1 | Assignment loaded | Console: "📝 Template {ID}: Using editedElements" |
| 2 | Deserialization | No errors in console |
| 3 | Table found | Console: "✅ Table has X rows" |
| 4 | Format conversion | Console: "✅ Converted to 2D array" OR skipped if already 2D |
| 5 | Student found | Console: "✅ MATCH FOUND by Name: 'see me' in row X" |
| 6 | Grade extraction | Console: "✓ Extracted from cell.content: '85'" |
| 7 | Writing to RC | Console: "✅ Updated X table cells" |
| 8 | Firestore save | Console: "✅ Successfully published grades" |

### 9. Quick Fixes for Common Issues

| Issue | Quick Fix |
|-------|-----------|
| No grades in teacher template | Have teacher enter grades and save |
| Student not in table | Teacher adds student row |
| Column header mismatch | Add keyword or rename column |
| Subject not in report card | Admin adds subject row to RC template |
| Cells appear empty but data exists | Check cell structure in console logs |
| "Already published" error | Check `status` field in gradeSubmissions |

### 10. Success Criteria

✅ Publishing should succeed when:
- Student exists in teacher table with non-empty grade cells
- Column headers match grade keywords
- Report card has matching subject rows
- Console shows "✅ SUCCESS: Extracted X grade(s)"
- Report card in UI displays the grades correctly

## Need More Help?

If grades still don't extract:
1. Copy the full console output
2. Check `GRADE_EXTRACTION_FIX.md` for detailed technical info
3. Inspect Firestore data directly using the commands in Section 7
4. Look for the exact error message in the console logs
