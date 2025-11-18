# ⚡ Quick Fix: Broken Table (30 seconds)

## Step 1: Install Dependencies
```powershell
npm install firebase-admin --save-dev
```

## Step 2: Get Service Account Key
1. Go to https://console.firebase.google.com
2. Settings → Project Settings → Service Accounts
3. Click "Generate new private key"
4. Save as `serviceAccountKey.json` in project root

## Step 3: Run Fix Script
```powershell
node scripts/fix-template-table.js
```

## Step 4: Refresh Browser
Press `Ctrl+R` and check Gradebook!

---

## Expected Output:
```
✅ Template found: trying
📍 Table element found at index 4
✅ Table fixed successfully!
🎉 Done! Refresh your browser to see the fixed template.
```

---

## What Gets Fixed:
- ❌ "Invalid table data" 
- ✅ Working table with 5 columns:
  - Student Name
  - Test Score (70)
  - Assignment (15)
  - Participation (15)
  - Total (100)

---

## Files Created:
- ✅ `scripts/fix-template-table.js` - The fix script
- ✅ `FIX_TABLE_INSTRUCTIONS.md` - Detailed instructions
- ✅ `QUICK_FIX_TABLE.md` - This quick reference

---

**Total Time:** 30 seconds (after getting service account key)

**See `FIX_TABLE_INSTRUCTIONS.md` for detailed steps!** 📚
