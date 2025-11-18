# How to Fix "Unknown Subject" in Teacher Templates

## Quick Fix - Use the HTML Tool

I've created a browser-based tool that will fix this automatically!

### Step 1: Open the Tool
```
Double-click: fix-subjects.html
```

This will open in your default browser.

### Step 2: Load Templates
1. Click **"📂 Load Templates from Firestore"**
2. Wait for it to load all templates
3. You'll see which templates need fixing

### Step 3: Assign Subjects
For each template that needs a subject:
1. Select the subject from the dropdown (Mathematics, English, Science, etc.)
2. Or choose "Custom" and type your own subject name

### Step 4: Update Firestore
1. Click **"💾 Update All Templates in Firestore"**
2. Confirm the update
3. Wait for success message

### Step 5: Test
1. Refresh your application
2. Click "Publish Grades" again
3. Check console - should now show proper subject names instead of "Unknown Subject"

## Manual Method (If Tool Doesn't Work)

If the HTML tool has issues, you can update manually in Firebase Console:

1. Go to: https://console.firebase.google.com/
2. Select project: **smartbase-68d40**
3. Navigate to: **Firestore Database**
4. Open collection: **templateAssignments**
5. For each document (especially these IDs from your logs):
   - `epdCqozuexiolWcqQfJo`
   - `BUm31V6MxdHECi0hLfFW`
   - (any others showing "Unknown Subject")

6. Click the document ID
7. Click **"+ Add field"** or edit existing field
8. Field name: `subjectName`
9. Type: **string**
10. Value: `Mathematics` (or `English`, `Science`, etc.)
11. Click **"Update"**

## Expected Result

After fixing, when you publish grades you should see:

```
📖 Step 3: Loading teacher templates for class...
  🔍 Template epdCqozuexiolWcqQfJo:
     - Subject from data.subjectName: Mathematics
     - Final subject name: Mathematics
  ✅ Found 3 teacher templates
     1. Mathematics    ← FIXED!
     2. English        ← FIXED!
     3. Science        ← FIXED!
```

Instead of:
```
  ✅ Found 3 teacher templates
     1. Unknown Subject  ← BAD
     2. Unknown Subject  ← BAD
     3. Unknown Subject  ← BAD
```

## Need Help?

If both methods don't work, share:
1. Screenshots of Firestore console showing the template documents
2. Any error messages from the HTML tool
3. Browser console logs
