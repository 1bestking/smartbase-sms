# 🧹 Manual Cleanup Guide - Firebase Console

## Quick & Easy Way to Clean Old Test Data

Follow these steps to manually clean up incomplete templates from Firebase Console.

---

## 📝 **Step-by-Step Instructions**

### Step 1: Open Firebase Console

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Click **Firestore Database** in the left sidebar
4. You should see the "Data" tab

---

### Step 2: Clean `masterGradeSheetTemplates` Collection

1. **Find the collection**: Scroll down and click on **`masterGradeSheetTemplates`**

2. **For each document in this collection**:
   - Click on the document to view its fields
   - **Look for these fields**:
     - `assignedTeacherId`
     - `elements`
   
3. **Delete the document if**:
   - ❌ It has **NO** `assignedTeacherId` field
   - ❌ It has an **empty** `elements` array (shown as `[]`)
   - ❌ It has **NO** `elements` field at all

4. **Keep the document if**:
   - ✅ It has `assignedTeacherId` field with a value
   - ✅ It has `elements` array with items inside (shown as `[0]: {...}, [1]: {...}` etc.)
   - ✅ The `elements` array length is greater than 0

**How to delete**:
- Click the document
- Click the three dots menu (⋮) at the top right
- Click **Delete document**
- Confirm deletion

---

### Step 3: Clean `spreadsheetTemplates` Collection

1. **Find the collection**: Click on **`spreadsheetTemplates`**

2. **For each document in this collection**:
   - Click on the document to view its fields
   - **Look for the `elements` field**

3. **Delete the document if**:
   - ❌ It has an **empty** `elements` array (shown as `[]`)
   - ❌ It has **NO** `elements` field at all
   - ❌ It's a test template you don't need

4. **Keep the document if**:
   - ✅ It has `elements` array with items inside
   - ✅ The `elements` array has actual template design data
   - ✅ You want to use this template

**How to delete**:
- Click the document
- Click the three dots menu (⋮) at the top right
- Click **Delete document**
- Confirm deletion

---

## 🔍 **Visual Guide: What to Look For**

### ❌ **DELETE THIS** (Empty Elements):
```
Document ID: abc123xyz
Fields:
  ├─ schoolId: "school001"
  ├─ name: "Test Template"
  ├─ type: "master"
  ├─ elements: []  ← EMPTY ARRAY! Delete this.
  └─ createdAt: timestamp
```

### ❌ **DELETE THIS** (No Teacher Assignment):
```
Document ID: def456uvw
Fields:
  ├─ schoolId: "school001"
  ├─ name: "Master Grade Sheet"
  ├─ type: "master"
  ├─ elements: [...]
  └─ createdAt: timestamp
  
  (No assignedTeacherId field! Delete this from masterGradeSheetTemplates)
```

### ✅ **KEEP THIS** (Valid Template):
```
Document ID: ghi789rst
Fields:
  ├─ schoolId: "school001"
  ├─ name: "Math Template"
  ├─ type: "master"
  ├─ elements: Array (5)  ← HAS ELEMENTS! Keep this.
  │   ├─ [0]: {id: "text-1234", type: "text", x: 50, y: 100, ...}
  │   ├─ [1]: {id: "table-5678", type: "table", ...}
  │   └─ [2]: {...}
  └─ createdAt: timestamp
```

### ✅ **KEEP THIS** (Valid Assignment):
```
Document ID: jkl012mno
Fields:
  ├─ schoolId: "school001"
  ├─ assignedTeacherId: "teacher123"  ← HAS TEACHER! Keep this.
  ├─ className: "Grade 7A"
  ├─ subjectName: "Mathematics"
  ├─ elements: Array (5)  ← HAS ELEMENTS! Keep this.
  └─ ...
```

---

## 🎯 **Quick Checklist**

### For `masterGradeSheetTemplates`:
- [ ] Opened the collection
- [ ] Checked each document
- [ ] Deleted documents **without** `assignedTeacherId`
- [ ] Deleted documents with **empty** `elements`
- [ ] Kept valid assignments with teacher ID and elements

### For `spreadsheetTemplates`:
- [ ] Opened the collection
- [ ] Checked each document
- [ ] Deleted documents with **empty** `elements`
- [ ] Kept templates with design elements

---

## ⚡ **Alternative: Delete All and Start Fresh**

If you want to completely start over (recommended for testing):

### Option A: Delete Individual Collections
1. Go to `masterGradeSheetTemplates` collection
2. Click the three dots (⋮) next to the collection name
3. Click **Delete collection**
4. Confirm with the collection name
5. Repeat for `spreadsheetTemplates` if needed

### Option B: Delete Only Test Documents
- Keep any production/real templates
- Only delete documents that are clearly test data

---

## ⚠️ **Important Notes**

### Before Deleting:
1. **Make sure you're in the correct Firebase project** (check project name at the top)
2. **Don't delete collections unless you're sure** - this removes ALL documents inside
3. **Take screenshots** if you're unsure about what to delete

### After Deleting:
1. Refresh the Firestore page
2. Verify the documents are gone
3. Check that no errors appear in your application
4. Ready to test with fresh templates!

---

## 🔄 **What Happens Next**

After cleanup:
1. ✅ No incomplete templates in database
2. ✅ No templates with empty elements
3. ✅ No orphaned assignments
4. ✅ Clean slate for testing the fix
5. ✅ New templates will save correctly to `spreadsheetTemplates`
6. ✅ Assignments will copy elements properly
7. ✅ Teachers will see full template designs

---

## 📊 **Verification**

After cleanup, verify:

### Check `spreadsheetTemplates`:
- Should have 0 documents with empty `elements` arrays
- All remaining templates should have actual design elements

### Check `masterGradeSheetTemplates`:
- Should have 0 documents without `assignedTeacherId`
- All remaining assignments should have `elements` with content
- Each should link to a specific teacher, class, and subject

---

## 🎉 **Done!**

Your database is now clean and ready for testing the fixed template system.

**Next steps**:
1. Create a new template using the fixed code
2. Verify it saves to `spreadsheetTemplates`
3. Assign it to a teacher
4. Test that the teacher sees the full template

📖 **See `FIX_INSTRUCTIONS.md` for complete testing guide**

---

## 💡 **Pro Tip**

You can also use Firebase Console's **Filter** feature:
1. Click the filter icon in the collection view
2. Add condition: `elements` `==` `[]`
3. This shows only documents with empty elements
4. Delete them all at once

---

**Status**: Ready for manual cleanup ✅
