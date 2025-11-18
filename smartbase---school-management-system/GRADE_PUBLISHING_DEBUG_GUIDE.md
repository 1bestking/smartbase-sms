# Grade Publishing Debug Guide

## Issue
When publishing grades from teacher templates to student report cards, the grades are not appearing in the student's report card.

## Fix Applied
Changed `loadGradeKeywords()` to load regular **keywords** instead of **reportCardKeywords**.

### Before (Wrong):
```javascript
const reportCardKeywords = data.reportCardKeywords || [];
// These are placeholders like {{studentName}}, not grade columns!
```

### After (Correct):
```javascript
const keywords = data.keywords || [];
// These are grade columns like "1st period", "Midterm", etc.
```

## How to Debug

### Step 1: Check Browser Console
When you click "Publish Grades", open browser console (F12) and look for logs:

```
🚀 GRADE PUBLISHING SERVICE - STARTED
📋 Step 1: Loading grade keywords...
  ✅ Loaded 3 active keywords: ["1st period", "2nd period", "Midterm"]
👥 Step 2: Loading students in class...
  ✅ Found 25 students
📖 Step 3: Loading teacher templates for class...
  ✅ Found 5 teacher templates
🔄 Step 4: Processing students...
```

### Step 2: Check Keyword Loading
Look for this line:
```
  ✅ Loaded X active keywords: [keyword list]
```

**Expected:** Should show your grade keywords like "1st period", "Midterm", etc.
**Wrong:** If empty `[]` or showing `{{studentName}}` style keywords, keywords aren't configured

### Step 3: Check Student Processing
For each student, you should see:
```
  📝 Processing: John Doe (STU-001)
    🔍 Processing subject: Mathematics
      ✓ Matched by ID: STU-001 in row 2
        → 1st period: 85
        → 2nd period: 90
      ✅ Extracted 2 grades: { "1st period": "85", "2nd period": "90" }
    ✅ Queued update (1 subjects, 2 grades)
```

**If you see:**
- `⚠️ Student not found in teacher table` → Student ID/name doesn't match
- `⚠️ No grades found` → Column headers don't match keywords
- `⚠️ No report card found` → Student has no report card assigned

### Step 4: Check Firestore
Go to Firestore Console and check `studentReportCards` collection:

**Document ID:** `{schoolId}_{studentId}`

**Expected structure:**
```javascript
{
  grades: {
    "Mathematics": {
      "1st period": "85",
      "2nd period": "90",
      "Midterm": "88"
    },
    "English": {
      "1st period": "78",
      "2nd period": "82"
    }
  },
  lastPublishedAt: Timestamp,
  lastPublishedBy: "admin-uid",
  lastPublishedByName: "Admin Name"
}
```

## Common Issues

### Issue 1: No Keywords Loaded
**Symptom:** `Loaded 0 active keywords: []`

**Solution:**
1. Go to Grade Settings Modal
2. Add keywords like "1st period", "2nd period", "Midterm"
3. Make sure they're marked as Active
4. Save settings
5. Try publishing again

### Issue 2: Student Not Found in Teacher Table
**Symptom:** `⚠️ Student not found in teacher table`

**Causes:**
- Student ID in first column doesn't match student's `publicId` or `studentId`
- Student name is spelled differently
- First column of teacher table is empty

**Solution:**
- Make sure teacher's table first column has student IDs or exact names
- Check student profiles to see their `publicId`/`studentId` values
- Names are fuzzy-matched, but IDs must be exact (case-insensitive)

### Issue 3: No Grades Extracted
**Symptom:** `⚠️ No grades found for Student Name`

**Causes:**
- Column headers in teacher table don't match keywords
- Keywords not active
- No data in student's row

**Solution:**
- Teacher table headers must include keyword text
  - ✅ "1st period grade" → Matches keyword "1st period"
  - ✅ "Midterm Score" → Matches keyword "Midterm"
  - ❌ "Test 1" → Doesn't match any keyword
- Make keywords active in Grade Settings
- Ensure student's row has data in those columns

### Issue 4: No Report Card Found
**Symptom:** `⚠️ No report card found - skipping`

**Solution:**
1. Admin must first assign a report card template to the class
2. Use "Assign Template" feature
3. Select student report card template
4. Assign to the class
5. Then publishing will work

### Issue 5: Grades Not Visible in Report Card
**Symptom:** Grades published successfully but not visible

**Possible Causes:**
1. Report card template doesn't have table to display grades
2. Table in report card not configured to read from `grades` object
3. Different subject names between teacher and report card

**Solution:**
- Check report card template has a table element
- Verify table is configured to show grades data
- Match subject names exactly (case-sensitive)

## Testing Checklist

### Before Publishing:
- [ ] Grade keywords configured (e.g., "1st period", "Midterm")
- [ ] Keywords marked as Active
- [ ] Teacher templates have tables with student data
- [ ] First column has student IDs or names
- [ ] Column headers include keyword text
- [ ] Student rows have grade values
- [ ] Students have report cards assigned
- [ ] Subject names match between teacher and report card

### During Publishing:
- [ ] Open browser console (F12)
- [ ] Click "Publish Grades"
- [ ] Watch console logs
- [ ] Check for errors or warnings
- [ ] Note how many students/grades extracted

### After Publishing:
- [ ] Check Firestore `studentReportCards` collection
- [ ] Verify `grades` object has data
- [ ] Check `lastPublishedAt` timestamp updated
- [ ] Open student report card in app
- [ ] Verify grades appear correctly

## Data Flow

```
1. Admin configures keywords in Grade Settings
   └─> "1st period", "2nd period", "Midterm"

2. Teacher fills grade table:
   ┌─────────────┬────────────┬────────────┬─────────┐
   │ Student ID  │ 1st period │ 2nd period │ Midterm │
   ├─────────────┼────────────┼────────────┼─────────┤
   │ STU-001     │ 85         │ 90         │ 88      │
   │ STU-002     │ 78         │ 82         │ 80      │
   └─────────────┴────────────┴────────────┴─────────┘

3. Admin clicks "Publish Grades"
   └─> Service loads keywords
   └─> Finds all students in class
   └─> Finds all teacher templates for class
   └─> For each student:
       └─> Match student ID/name in teacher table
       └─> Extract grades from keyword columns
       └─> Write to studentReportCards/{schoolId}_{studentId}/grades

4. Grades stored in Firestore:
   grades: {
     "Mathematics": {
       "1st period": "85",
       "2nd period": "90", 
       "Midterm": "88"
     }
   }

5. Student views report card
   └─> App reads grades from Firestore
   └─> Displays in report card template
```

## Quick Fixes

### Fix 1: Re-save Grade Settings
Sometimes settings don't load properly. Re-save them:
1. Open Grade Settings Modal
2. Click "Save Settings" (even without changes)
3. Try publishing again

### Fix 2: Check Subject Names
Make sure subject names match EXACTLY:
- Teacher template: `subjectName: "Mathematics"`
- Report card expects: `grades["Mathematics"]`
- Must be same case and spelling

### Fix 3: Verify Student IDs
Check that student IDs in teacher table match student profiles:
1. Go to Users → Students
2. Note student's ID (publicId or studentId field)
3. Put exact ID in first column of teacher table
4. Republish

### Fix 4: Clear and Republish
If data seems corrupted:
1. Manually delete student's report card document in Firestore
2. Admin re-assigns report card template
3. Teacher re-submits grades
4. Admin publishes again

## Need More Help?

If publishing still doesn't work:

1. **Check Console Logs:**
   - Copy all console output from publishing
   - Look for red errors
   - Share with developer

2. **Check Firestore:**
   - Go to Firestore console
   - Check `gradeSettings` document
   - Check `templateAssignments` collection
   - Check `studentReportCards` collection
   - Verify data structure

3. **Test with One Student:**
   - Create test class with 1 student
   - Create simple teacher template
   - Add 1 keyword
   - Try publishing
   - Debug step by step

## Success Indicators

Publishing is working correctly when you see:

✅ `Loaded X active keywords` (X > 0)
✅ `Found X students` (matches class size)
✅ `Found X teacher templates` (X > 0)
✅ `Matched by ID` or `Matched by name` for each student
✅ `Extracted X grades` for each subject
✅ `✅ GRADE PUBLISHING COMPLETED`
✅ `Published: X students` (X > 0)
✅ Firestore shows updated `grades` object
✅ Student report card displays grades

## Additional Notes

- Publishing is **additive** - it merges with existing grades
- Publishing is **per-class** - affects all students in class
- Publishing is **immediate** - no undo button
- Republishing **overwrites** previous values for same subject/keyword
- Different subjects maintain separate grade sets
