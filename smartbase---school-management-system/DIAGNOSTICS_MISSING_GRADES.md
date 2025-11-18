# Diagnostics - Missing Grades in Report Card

## What Happened
✅ Publishing completed successfully  
⚠️ But grades aren't showing in student report card

## Possible Causes

### 1. No Grades Were Extracted (Most Likely)
**Check console for:**
```
⚠️ No grades found for nat bat
```

**Why:** Column headers don't match keywords

**Solution:** See section below

---

### 2. Student Doesn't Have a Report Card Table
**Check:** Does the student's report card have a table element?

**How to verify:**
1. Go to Firestore
2. Navigate to: `studentReportCards/gXz6L5xv4limb7OV68Fj_V0b3kHnO1ZTUzfIqDsUqx8vcN4h2`
3. Look for `templateElements` field
4. Check if there's a table with subjects

**If missing:** Create a report card template with a table

---

### 3. Subject Names Don't Match
**Example:**
- Teacher template: Subject = "Mathematics"  
- Report card table: Row = "math" or "science"

**Check console for:**
```
⚠️ No row found for subject: Unknown Subject
```

**Solution:** Update `subjectName` in teacher templates

---

## Step-by-Step Diagnosis

### Step 1: Check Console Output
Look for this section in your console (scroll up):

```
🔍 Analyzing table headers and keywords...
📋 Table headers: ['...', '...', '...']
🔑 Available keywords: ['1st period', '2nd period', 'exam', 'quiz', 'assignment']

📊 Column 1: "..." = "..."
📊 Column 2: "..." = "..."
```

**Share this output with me!**

---

### Step 2: Verify Firestore Data

#### Check Student Report Card:
**Path:** `studentReportCards/gXz6L5xv4limb7OV68Fj_V0b3kHnO1ZTUzfIqDsUqx8vcN4h2`

**Should contain:**
```json
{
  "grades": {
    // Should have data here if grades were extracted
  },
  "templateElements": [
    {
      "type": "table",
      "data": "[...serialized table...]",
      "_serialized": true
    }
  ],
  "lastPublishedAt": "...",
  "lastPublishedBy": "B8I5UxQuxiguG0Tj6gqdMjhAdrz1"
}
```

**What to check:**
- ✅ `grades` object exists
- ✅ `grades` object has data (not empty `{}`)
- ✅ `templateElements` array exists
- ✅ `templateElements` has a table element

#### Check Teacher Template Assignment:
**Path:** `templateAssignments/[assignmentId]`

**Should contain:**
```json
{
  "subjectName": "Mathematics",  // ← NOT "Unknown Subject"
  "classId": "grade-11-a",
  "elements": [
    {
      "type": "table",
      "data": "[...serialized table...]"
    }
  ]
}
```

**What to check:**
- ✅ `subjectName` is set (not "Unknown Subject")
- ✅ Table has student data
- ✅ Table headers match your keywords

---

## Most Likely Issue: Headers Don't Match

Your console showed:
```
⚠️ No grades found for nat bat
```

This means the student was found in the table, but no grades were extracted because **column headers don't match keywords**.

### Your Configured Keywords:
- `1st period`
- `2nd period`
- `exam`
- `quiz`
- `assignment`

### Teacher's Column Headers Must Match:
The teacher's table needs columns named EXACTLY like the keywords above.

**Example of CORRECT teacher table:**

| Student Name | 1st period | 2nd period | exam | quiz |
|-------------|-----------|-----------|------|------|
| nat bat     | 85        | 90        | 95   | 88   |

**Example of INCORRECT teacher table (won't work):**

| Student Name | Grade | Test Score | Final | Quiz 1 |
|-------------|-------|------------|-------|--------|
| nat bat     | 85    | 90         | 95    | 88     |

❌ "Grade" doesn't match "1st period"  
❌ "Test Score" doesn't match "2nd period"  
❌ "Final" doesn't match "exam"  
❌ "Quiz 1" doesn't match "quiz"

---

## Quick Fix Options

### Option A: Change Teacher's Column Headers
1. Go to the teacher's template
2. Edit the table
3. Rename columns to match keywords:
   - Change "Grade" → "1st period"
   - Change "Test" → "2nd period"
   - Change "Final" → "exam"
4. Save the template
5. Publish again

### Option B: Change Keywords to Match Headers
1. Go to Firestore
2. Navigate to: `schools/gXz6L5xv4limb7OV68Fj/gradeSettings/default`
3. Edit the `keywords` array:
   ```json
   {
     "keywords": [
       {"id": "...", "keyword": "Grade", "isActive": true},
       {"id": "...", "keyword": "Test", "isActive": true},
       {"id": "...", "keyword": "Final", "isActive": true}
     ]
   }
   ```
4. Publish again

---

## What to Share With Me

1. **Console output showing the header analysis:**
   ```
   🔍 Analyzing table headers and keywords...
   📋 Table headers: [...]
   ```

2. **Screenshot or text of:**
   - Teacher's table (just the column headers)
   - Keywords configured in Firestore

3. **Firestore check:**
   - Does `studentReportCards/.../grades` have data?
   - Is it empty `{}` or does it have content?

---

## Expected Success Output

When it works correctly, console should show:
```
🔍 Analyzing table headers and keywords...
📋 Table headers: ['Student Name', '1st period', '2nd period', 'exam']
🔑 Available keywords: ['1st period', '2nd period', 'exam', 'quiz', 'assignment']

📊 Column 1: "1st period" = "85"
  ✅ Matched "1st period" with keyword "1st period" → value: "85"

📊 Column 2: "2nd period" = "90"
  ✅ Matched "2nd period" with keyword "2nd period" → value: "90"

✅ Extracted 2 grades: {1st period: '85', 2nd period: '90'}

📝 Writing grades to report card table cells...
  ✏️ Wrote "85" to Mathematics[1st period] at cell[1][1]
  ✏️ Wrote "90" to Mathematics[2nd period] at cell[1][2]
  ✅ Updated 2 table cells
```

Then grades will appear in the report card! ✅

---

**Next Step:** Please share the console output showing the table headers analysis! 🔍
