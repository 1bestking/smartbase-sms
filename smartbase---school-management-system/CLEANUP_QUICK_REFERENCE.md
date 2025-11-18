# 🚀 Quick Reference: Firebase Cleanup

## 30-Second Guide

### What to Delete:

#### In `masterGradeSheetTemplates`:
```
❌ DELETE if missing: assignedTeacherId
❌ DELETE if: elements = []
❌ DELETE if: no elements field
```

#### In `spreadsheetTemplates`:
```
❌ DELETE if: elements = []
❌ DELETE if: no elements field
❌ DELETE if: test/incomplete template
```

### What to Keep:

#### In `masterGradeSheetTemplates`:
```
✅ KEEP if has: assignedTeacherId + elements with items
```

#### In `spreadsheetTemplates`:
```
✅ KEEP if has: elements with 1+ items
```

---

## Quick Actions

### Firebase Console:
1. Go to: https://console.firebase.google.com/
2. Select your project
3. Click: **Firestore Database**
4. Click collection name
5. Click document
6. Click ⋮ (three dots)
7. Click **Delete document**

### Or Delete Entire Collection:
1. Click ⋮ next to collection name
2. Click **Delete collection**
3. Type collection name to confirm

---

## Visual Quick Check

### Empty Elements (DELETE):
```
elements: []  ← Empty array
```

### Valid Elements (KEEP):
```
elements: Array (5)
  [0]: {id: "text-123", ...}
  [1]: {id: "table-456", ...}
```

### No Teacher Assignment (DELETE from masterGradeSheetTemplates):
```
schoolId: "xxx"
name: "Template"
elements: [...]
(missing assignedTeacherId)  ← No teacher!
```

### Valid Assignment (KEEP):
```
assignedTeacherId: "teacher123"  ← Has teacher!
elements: Array (5)  ← Has elements!
```

---

## After Cleanup

✅ Ready to test
✅ Create new template
✅ Should work correctly

📖 Full guide: `MANUAL_CLEANUP_GUIDE.md`
📖 Testing steps: `FIX_INSTRUCTIONS.md`
