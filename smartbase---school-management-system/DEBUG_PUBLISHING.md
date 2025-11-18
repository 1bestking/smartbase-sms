# Debug Guide: Grade Publishing Flow

## Issue Description
Students are seeing static grade "40" instead of newly published grades like "27" for calculated period columns (e.g., "1st period").

## Complete Debugging Checklist

### Phase 1: Verify Teacher's Grades Are Calculated & Saved

**Location**: Teacher's gradebook page

1. **Open teacher's gradebook** for the subject (e.g., Mathematics)
2. **Check the table** - verify columns exist:
   - `assignment` column
   - `quiz` column  
   - `1st period` column (should show SUM of assignment + quiz)
3. **Verify calculated values appear** in the `1st period` column for all students
   - Example: If assignment=7, quiz=20, then 1st period should show 27
4. **Click "Save Grades"**
5. **Check browser console** for these logs:
   ```
   ✅ Loaded grade settings for materialization
   🧮 Materializing calculated values for table element
   ✅ Calculated values materialized into table data
   💾 Saving grades to Firestore...
   ✅ Successfully saved to Firestore
   ```
6. **Verify in Firestore**:
   - Open Firebase Console → Firestore Database
   - Navigate to `templateAssignments` collection
   - Find the teacher's assignment document
   - Check `editedElements` field → find the table → check if data contains the calculated values

**Expected Result**: The `editedElements` field should contain table data with calculated values already filled in.

**If calculated values are NOT in the table**:
- Grade settings might be missing or incorrectly configured
- The `materializeCalculatedValues` function might not be running
- Check that grade settings have:
  - Keywords defined (e.g., "assignment", "quiz", "1st period")
  - Formulas defined (e.g., "1st period" = "SUM(assignment, quiz)")
  - `readOnlyKeywords` array includes "1st period"

---

### Phase 2: Verify Publishing Extracts ALL Grades

**Location**: Admin dashboard → Report Cards → Class selection → Publish Grades

1. **Click "Publish Grades"** button
2. **Watch browser console** - look for these sections:

#### Section A: Grade Extraction
```
📊 GRADE EXTRACTION PHASE
  📚 Subject: Mathematics
    🔍 EXTRACTING GRADES FROM TEACHER TEMPLATE
      Looking for: [Student Name]
      Student IDs to match: ...
      
      ✅ Valid header row with X columns
      Headers: ["Name", "ID", "assignment", "quiz", "1st period", ...]
      
      🔎 SEARCHING FOR STUDENT IN TABLE
      ✅ MATCH FOUND by [method]: "[Student Name]" in row Y
      
      🔑 MATCHING COLUMN HEADERS TO KEYWORDS
        Column 3: "assignment"
          ✅ MATCHED with keyword "assignment"
          → Extracted value: 7
        
        Column 4: "quiz"
          ✅ MATCHED with keyword "quiz"
          → Extracted value: 20
        
        Column 5: "1st period"
          ✅ MATCHED with keyword "1st period"
          → Extracted value: 27
      
      📊 EXTRACTION SUMMARY
        ✅ SUCCESS: Extracted 3 grade(s)
           • assignment: 7 (from "assignment")
           • quiz: 20 (from "quiz")
           • 1st period: 27 (from "1st period")
```

**Expected**: ALL grade columns should be extracted, including calculated ones.

**If "1st period" is NOT extracted**:
- The teacher's table might not have this column header
- The keyword might not be defined in grade settings
- The column might be empty (no calculated value materialized)

#### Section B: Writing to Report Card
```
📊 WRITING TO REPORT CARD TABLE
  ✅ Found grade table with X rows
  📋 Report card table headers: ["Subject", "1st", "2nd", "3rd", "Total"]
  
  🔍 Processing subject: Mathematics
    Grades to write: { "assignment": "7", "quiz": "20", "1st period": "27" }
    
    ✅ Found subject at row 2
    
    🔑 Looking for period: "1st period" with value: "27"
      Available report card headers: ["Subject", "1st", "2nd", "3rd", "Total"]
      
      ✅ Column 1 NUMBER MATCH: "1st" (1) = "1st period" (1)
      ✅ Found column at index 1: "1st"
      
      ✅ UPDATED cell[2][1]
        Subject: Mathematics
        Period: 1st period
        Before: {"content":"40"}
        After: {"content":"27","_updated":1234567890,"_publishedGrade":true}
        Value: "40" → "27"
```

**Expected**: Grade "27" should replace "40" in the report card table cell.

**If "❌ NO COLUMN MATCH for keyword: '1st period'"**:
- The student's report card template doesn't have a matching column
- Fix: Add a column with header "1st period" OR "1st" OR "First" in the report card template

#### Section C: Firestore Update
```
💾 PREPARING FIRESTORE WRITE
  - Document: studentReportCards/schoolId_studentId
  - Subjects to write: Mathematics
  - Total grade entries: 3
  - Elements count: X
  - Table data size: Y cells

✅ ✅ ✅ SUCCESS: [Student Name] queued for update
  - Subjects: 1
  - Grades: 3
```

**Expected**: Firestore batch write is queued.

---

### Phase 3: Verify Student Sees Updated Grades

**Location**: Student dashboard → Report Card

1. **Login as the student** (or use student view)
2. **Navigate to Report Card page**
3. **Check browser console** for:
   ```
   📊 KEYWORD REPLACEMENT SERVICE - STARTING
   📚 Grades object structure: {
     "Mathematics": {
       "assignment": "7",
       "quiz": "20",
       "1st period": "27"
     }
   }
   
   🔍 Processing table with X rows
   📋 Table headers: ["Subject", "1st", "2nd", "3rd", "Total"]
   
   🔍 Row 2: Subject = "Mathematics"
     ✅ MATCHED subject: Mathematics
     
     Cell[2][1]: Header="1st"
       🔍 Checking against grades for "Mathematics"
       ✅ MATCHED keyword "1st period" to header "1st"
       ✅ Replacing cell content: "40" → "27"
   ```

**Expected**: The table cell should show "27" instead of "40".

**If still showing "40"**:
- The grades object might not have been updated in Firestore
- The keyword matching in `reportCardKeywordService.ts` might be failing
- There might be caching issues

---

## Common Issues & Fixes

### Issue 1: "No grades extracted for student"
**Cause**: Student not found in teacher's table, or IDs don't match

**Fix**: 
- Ensure teacher's table first column contains student ID or name
- Verify student ID format matches (e.g., "STU001" vs "stu001")
- Check that student is actually enrolled in the class

### Issue 2: "Column not matched" during publishing
**Cause**: Report card template column headers don't match keywords

**Fix**:
- Option A: Update report card template headers to include keyword text (e.g., change "1st" to "1st period")
- Option B: Add new keywords that match existing headers (e.g., add keyword "1st" if header is "1st")

### Issue 3: Calculated values are empty/null
**Cause**: Materialization didn't run or formulas are incorrect

**Fix**:
- Go to Grade Settings → verify formulas are active
- Verify formula syntax: `SUM(assignment, quiz)` or `assignment + quiz`
- Ensure `readOnlyKeywords` array includes the calculated column names
- Teacher must save grades after entering values (triggering materialization)

### Issue 4: Student still sees old value after publishing
**Cause**: Real-time listener not updating or caching

**Fix**:
- Hard refresh the student report card page (Ctrl+Shift+R)
- Check if Firestore document was actually updated:
  - Firebase Console → `studentReportCards` → find student doc → check `grades` field and `templateElements`
- Verify the `reportCardKeywordService.ts` matching logic is running

---

## Quick Test Case

### Setup
1. **Teacher gradebook** has table:
   ```
   | Name    | ID     | assignment | quiz | 1st period |
   | kix kix | STU003 | 7          | 20   | 27         |
   ```

2. **Student report card** has table:
   ```
   | Subject     | 1st | 2nd | 3rd | Total |
   | Mathematics | 40  |     |     |       |
   ```

### Expected Flow
1. Admin publishes → Console shows "Extracted 3 grades: assignment=7, quiz=20, 1st period=27"
2. Publishing writes → Console shows "UPDATED cell[X][1]: '40' → '27'"
3. Student views → Sees "27" in the "1st" column for Mathematics

### If It Fails
- Check Phase 1 logs: Are calculated values saved in teacher's template?
- Check Phase 2 logs: Are grades extracted and matched to columns?
- Check Phase 3 logs: Is the keyword service replacing the values?

---

## Emergency Fixes

### Fix A: Bypass Matching - Direct Cell Update
If matching is failing, manually update the student's report card in Firestore:

1. Open Firebase Console → `studentReportCards` collection
2. Find student document (ID format: `schoolId_studentId`)
3. Update `grades` field:
   ```json
   {
     "Mathematics": {
       "1st period": "27"
     }
   }
   ```
4. Update `templateElements` → find table → find correct cell → update `content` to "27"

### Fix B: Re-assign Report Card Template
If the student's report card has incorrect structure:

1. Admin dashboard → Report Cards tab
2. Select the class
3. Click "Assign Template" 
4. Re-assign the correct report card template
5. This will reset the student's report card with fresh structure

### Fix C: Rebuild Keywords
If keywords are misconfigured:

1. Admin dashboard → Grade Settings
2. Delete all keywords and formulas
3. Recreate keywords matching the table headers exactly:
   - "assignment"
   - "quiz"
   - "1st period"
4. Add formula: "1st period" = `SUM(assignment, quiz)`
5. Mark "1st period" as read-only
6. Save settings
7. Teacher re-saves grades (to re-materialize)
8. Admin re-publishes

---

## Console Commands for Debugging

### Check Student Report Card Data
```javascript
// Run in browser console on student report card page
import { doc, getDoc } from 'firebase/firestore';
import { db } from './src/config/firebase';

const schoolId = 'YOUR_SCHOOL_ID';
const studentId = 'YOUR_STUDENT_ID';
const docId = `${schoolId}_${studentId}`;

const snap = await getDoc(doc(db, 'studentReportCards', docId));
console.log('Grades:', snap.data().grades);
console.log('Elements:', snap.data().templateElements);
```

### Check Teacher Assignment Data
```javascript
// Run in browser console
const assignmentId = 'YOUR_ASSIGNMENT_ID';
const snap = await getDoc(doc(db, 'templateAssignments', assignmentId));
console.log('Edited Elements:', snap.data().editedElements);
```

---

## Success Criteria

✅ Teacher's table shows calculated values (e.g., 27 in "1st period" column)
✅ Admin publish console shows "Extracted X grades" including calculated columns
✅ Admin publish console shows "UPDATED cell" with new values
✅ Student's report card displays the new published grades
✅ No caching - hard refresh shows correct values
✅ Multiple students see their individual grades (not same value for all)

---

## Next Steps

1. Follow Phase 1 → Phase 2 → Phase 3 in order
2. At each phase, check the console logs and verify expected behavior
3. If any phase fails, use the corresponding fix from "Common Issues"
4. Document which phase failed and what error appeared
5. Share the console logs for further diagnosis

---

## Additional Resources

- `gradePublishingService.ts` - Main publishing logic
- `reportCardKeywordService.ts` - Student view keyword matching
- `TableRenderer.tsx` - Materialization function
- `EnhancedGradebook.tsx` - Teacher save/submit with materialization
- `STUDENT_REPORT_CARD_GRADES_FIX.md` - Previous analysis document
