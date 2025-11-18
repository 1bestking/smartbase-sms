# 🔧 Fix Template Table - Step by Step

## What This Does

This script will fix the broken table in your "trying" template by replacing the corrupted data with a proper grade entry table.

---

## Prerequisites

### 1. Install firebase-admin (if not already installed)

```bash
npm install firebase-admin --save-dev
```

### 2. Get Service Account Key

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Click **⚙️ Settings** → **Project Settings**
4. Go to **Service Accounts** tab
5. Click **"Generate new private key"**
6. Save the file as `serviceAccountKey.json` in your project root

**⚠️ IMPORTANT:** Add this to `.gitignore`:
```
serviceAccountKey.json
```

---

## Run the Fix Script

### Step 1: Open PowerShell/Terminal in Project Root

```bash
cd C:\Users\DELL\Downloads\smartbase---school-management-system
```

### Step 2: Run the Script

```bash
node scripts/fix-template-table.js
```

### Expected Output:

```
🔧 Starting table fix...

✅ Template found: trying
📄 Current elements: 5

📍 Table element found at index 4
Current table data: [corrupted data shown here]

🔧 Fixing table data...

✅ Table fixed successfully!

📊 New table structure:
   - 5 columns: Student Name, Test Score, Assignment, Participation, Total
   - Header row + 1 data row
   - Ready for grade entry

🎉 Done! Refresh your browser to see the fixed template.
```

---

## What Gets Fixed

### Before (Broken):
```javascript
{
  type: "table",
  data: undefined  // or invalid structure
}
```

### After (Fixed):
```javascript
{
  type: "table",
  data: [
    // Header row
    [
      { content: "Student Name" },
      { content: "Test Score (70)" },
      { content: "Assignment (15)" },
      { content: "Participation (15)" },
      { content: "Total (100)" }
    ],
    // Data row
    [
      { content: "" },
      { content: "" },
      { content: "" },
      { content: "" },
      { content: "" }
    ]
  ],
  colWidths: [200, 123, 123, 123, 125],
  rowHeights: [40, 40]
}
```

---

## After Running the Script

### Step 1: Refresh Your Browser
Press `Ctrl+R` (or `Cmd+R` on Mac)

### Step 2: Check Gradebook
Go to **Gradebook** → **Grade 4** → **Music**

### Step 3: Verify Template
You should now see:
- ✅ "Teacher GRADE INPUT SHEET" header
- ✅ "First Term - 2024/2025" subtitle  
- ✅ Teacher and Subject fields
- ✅ **Working table** with 5 columns (instead of "Invalid table data")

---

## Troubleshooting

### Error: "Cannot find module 'firebase-admin'"
**Solution:**
```bash
npm install firebase-admin --save-dev
```

### Error: "Cannot find module '../serviceAccountKey.json'"
**Solution:**
1. Download service account key from Firebase Console
2. Save as `serviceAccountKey.json` in project root
3. Make sure the file is in the same directory as `package.json`

### Error: "Template not found"
**Solution:**
Check the TEMPLATE_ID in the script matches your template:
- Open `scripts/fix-template-table.js`
- Verify line 21: `const TEMPLATE_ID = 'EUWtPl6ycXciPITzziDV';`

### Error: "Insufficient permissions"
**Solution:**
Make sure the service account has Firestore write permissions.

---

## Alternative: Manual Fix in Firebase Console

If the script doesn't work, you can fix manually:

### Step 1: Go to Firestore
1. Firebase Console → Firestore Database
2. Navigate to `spreadsheetTemplates` collection
3. Click document `EUWtPl6ycXciPITzziDV`

### Step 2: Find the Table Element
1. Look at the `elements` array
2. Find the element with `type: "table"`

### Step 3: Update the Data Field
Replace the `data` field with:
```json
[
  [
    {"content": "Student Name"},
    {"content": "Test Score (70)"},
    {"content": "Assignment (15)"},
    {"content": "Participation (15)"},
    {"content": "Total (100)"}
  ],
  [
    {"content": ""},
    {"content": ""},
    {"content": ""},
    {"content": ""},
    {"content": ""}
  ]
]
```

### Step 4: Save
Click **Update** and refresh your browser.

---

## Next Steps

After fixing the table:

1. ✅ **Verify template** - Refresh and check Gradebook
2. ⏭️ **Add students** - Follow `QUICK_START.md` or `ADD_STUDENTS_GUIDE.md`
3. 🎉 **Test grade entry** - Enter grades for students!

---

## Quick Commands Reference

```bash
# Install dependencies
npm install firebase-admin --save-dev

# Run the fix script
node scripts/fix-template-table.js

# Verify it worked (check your browser)
# Open: http://localhost:3000/gradebook
```

---

## Summary

📝 **Script:** `scripts/fix-template-table.js`  
🔑 **Required:** `serviceAccountKey.json`  
⏱️ **Time:** 30 seconds  
✅ **Result:** Working table with 5 grade columns!

**Run the script now to fix your template!** 🚀
