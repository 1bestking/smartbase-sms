# Grade Publishing Troubleshooting Guide

## Issues Identified from Your Logs

### ❌ Issue 1: "Unknown Subject"
```
📖 Step 3: Loading teacher templates for class...
  ✅ Found 3 teacher templates
     1. Unknown Subject  ← PROBLEM
     2. Unknown Subject  ← PROBLEM
     3. Unknown Subject  ← PROBLEM
```

**Cause:** Teacher templates don't have `subjectName` field set in Firestore.

**Solution:**

#### Option A: Update Templates in Firestore
1. Go to Firestore Console
2. Navigate to `templateAssignments` collection
3. Find your teacher templates
4. Add/update the `subjectName` field:
   ```json
   {
     "subjectName": "Mathematics",
     "classId": "grade-6",
     "teacherId": "...",
     "elements": [...]
   }
   ```

#### Option B: Update When Creating Templates
When teachers create templates, ensure the subject is saved:
```typescript
const templateData = {
  subjectName: selectedSubject,  // ← Make sure this is set
  subject: selectedSubject,       // ← Alternative field
  classId: classId,
  teacherId: teacherId,
  // ... other fields
};
```

### ❌ Issue 2: "Header row is not an array"
```
⚠️ Header row is not an array
```

**Cause:** Teacher template table is in serialized/flattened format and not being deserialized correctly.

**What I Fixed:**
The code now handles 3 formats:
1. **JSON string** - Parses it
2. **Firestore flattened** - Converts to 2D array
3. **Regular 2D array** - Uses as-is

**If still failing, check:**
1. Teacher template table structure in Firestore
2. Whether `_rowCount` and `_colCount` fields exist
3. Table data format

### ✅ What You Should See After Fixes

```
📖 Step 3: Loading teacher templates for class...
  🔍 Template xyz123:
     - Subject from data.subjectName: Mathematics
     - Subject from data.subject: not set
     - Final subject name: Mathematics
  ✅ Found 3 teacher templates
     1. Mathematics    ← FIXED!
     2. English        ← FIXED!
     3. Science        ← FIXED!

📚 Subject: Mathematics
  🔍 EXTRACTING GRADES FROM TEACHER TEMPLATE
  📊 Raw table data type: object
  📊 Is array: true
  🔄 Converting from flattened format: 5x4
  ✅ Converted to 2D array
  ✅ Table has 5 rows
  ✅ Valid header row with 4 columns  ← FIXED!
  Headers: ["Student", "1st period", "2nd period", "Exam"]
```

## Testing Your Fixes

### Step 1: Check Firestore
```
1. Open Firestore Console
2. Go to: templateAssignments collection
3. Open each document
4. Verify fields:
   ✓ subjectName: "Mathematics" (or similar)
   ✓ elements: [array with table element]
   ✓ classId: "grade-6"
```

### Step 2: Check Table Structure
Look at the `elements` array in a template:
```json
{
  "elements": [
    {
      "type": "table",
      "data": [
        [
          {"content": "Student"},
          {"content": "1st period"},
          {"content": "2nd period"}
        ],
        [
          {"content": "STU003 - kix kix"},
          {"content": "85"},
          {"content": "90"}
        ]
      ]
    }
  ]
}
```

Or flattened format:
```json
{
  "elements": [
    {
      "type": "table",
      "_rowCount": 2,
      "_colCount": 3,
      "data": [
        {"_row": 0, "_col": 0, "content": "Student"},
        {"_row": 0, "_col": 1, "content": "1st period"},
        {"_row": 1, "_col": 0, "content": "STU003 - kix kix"},
        {"_row": 1, "_col": 1, "content": "85"}
      ]
    }
  ]
}
```

### Step 3: Re-publish
1. Clear browser cache (Ctrl+Shift+Delete)
2. Refresh page (F5)
3. Open console (F12)
4. Click "Publish Grades"
5. Watch for new detailed logs

## Expected Success Output

```
📚 Subject: Mathematics
   🔍 EXTRACTING FROM TEACHER TEMPLATE
   Looking for: kix kix
   
   📊 Raw table data type: object
   📊 Is array: true
   🔄 Converting from flattened format: 5x4
   ✅ Converted to 2D array
   ✅ Table has 5 rows
   ✅ Valid header row with 4 columns
   Headers: ["Student", "1st period", "2nd period", "Exam"]
   
   🔎 SEARCHING FOR STUDENT
   ✅ MATCH FOUND by Public ID: "STU003" in row 2
   
   🔑 MATCHING COLUMN HEADERS
   Column 1: "1st period"
      Value: "85"
      ✅ MATCHED with keyword "1st period"
      → Extracted value: 85
   
   📊 EXTRACTION SUMMARY
   ✅ SUCCESS: Extracted 3 grade(s)
      • 1st period: 85
      • 2nd period: 90
      • Exam: 88
```

## Quick Fixes

### Fix "Unknown Subject"
Run this in Firestore Console for each template:
```javascript
// For template: epdCqozuexiolWcqQfJo
db.collection('templateAssignments')
  .doc('epdCqozuexiolWcqQfJo')
  .update({
    subjectName: 'Mathematics'  // Change to actual subject
  });
```

### Verify Table Format
Run diagnostic in browser console:
```javascript
// Get a template
const templateRef = firebase.firestore()
  .collection('templateAssignments')
  .doc('epdCqozuexiolWcqQfJo');

const doc = await templateRef.get();
const data = doc.data();

console.log('Subject:', data.subjectName);
console.log('Elements:', data.elements);
console.log('First element type:', data.elements[0]?.type);
console.log('Table data:', data.elements[0]?.data);
```

## Common Patterns

### Pattern 1: All templates show "Unknown Subject"
**Cause:** Templates created without subject field  
**Fix:** Bulk update all templates in Firestore

### Pattern 2: "Header row is not an array"
**Cause:** Table serialization format issue  
**Fix:** Already handled in code - should auto-convert now

### Pattern 3: No grades extracted
**Causes:**
1. Subject names don't match
2. Column headers don't match keywords
3. Student not in teacher table
4. Table format issue

**Check logs for:**
- Which exact issue is occurring
- Follow suggestions in console

## Next Steps

1. ✅ **Fix subject names** in Firestore
2. ✅ **Test publishing** with console open
3. ✅ **Verify table format** converts correctly
4. ✅ **Check grade extraction** works
5. ✅ **Confirm student report cards** update

---

**Need Help?**
Share these from console:
1. Complete log output
2. Firestore structure screenshot
3. Error messages
