# Verify Template Assignments - Debug Guide

## Issue: Update Assignments Button Not Working

If the "Update Assignments" button says "No assignments found", use this guide to debug.

---

## Step 1: Check if Template is Saved

1. **Open Browser Console** (F12)
2. **Look for this after saving:**
   ```
   ✅ Template updated: [template-id]
   ```
3. **Copy the template ID** - you'll need it

---

## Step 2: Check Firebase Console

### Option A: Using Firebase Console (Recommended)

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Click "Firestore Database"
4. Navigate to `spreadsheetTemplates` collection
5. Find your template document
6. **Verify:**
   - ✓ Document ID exists
   - ✓ `name` field matches your template name
   - ✓ `schoolId` field exists
   - ✓ `elements` field contains data

### Option B: Using Browser Console

```javascript
// Paste this in browser console (F12)
const templateId = 'YOUR_TEMPLATE_ID_HERE'; // Replace with actual ID
const snapshot = await firebase.firestore()
  .collection('spreadsheetTemplates')
  .doc(templateId)
  .get();

if (snapshot.exists) {
  console.log('✅ Template exists:', snapshot.data());
} else {
  console.log('❌ Template not found!');
}
```

---

## Step 3: Check if Template is Assigned to Teachers

### In Firebase Console:

1. Navigate to `templateAssignments` collection
2. Look for documents where `templateId` matches your template
3. **Check each assignment:**
   - ✓ `templateId` = your template's ID
   - ✓ `schoolId` = matches template's schoolId
   - ✓ `teacherId` or `instructorId` exists
   - ✓ `classId` exists
   - ✓ `subject` is NOT empty/undefined

### Using Browser Console:

```javascript
// Check assignments for a template
const templateId = 'YOUR_TEMPLATE_ID_HERE';
const schoolId = 'YOUR_SCHOOL_ID_HERE';

const snapshot = await firebase.firestore()
  .collection('templateAssignments')
  .where('templateId', '==', templateId)
  .where('schoolId', '==', schoolId)
  .get();

console.log(`Found ${snapshot.size} assignment(s)`);
snapshot.forEach(doc => {
  console.log('Assignment:', {
    id: doc.id,
    teacher: doc.data().teacherName,
    class: doc.data().className,
    subject: doc.data().subject,
    templateId: doc.data().templateId
  });
});
```

---

## Common Issues & Solutions

### Issue 1: No assignments found (snapshot.size = 0)

**Cause:** Template has not been assigned to any teacher yet.

**Solution:**
1. Go to Academics page in your app
2. Find the template
3. Click "Assign to Class"
4. Select a teacher, class, and subject
5. Click "Assign"
6. Now try "Update Assignments" again

---

### Issue 2: templateId doesn't match

**Cause:** Assignment has wrong templateId stored.

**Solution:**
1. Delete the wrong assignment from Firebase Console
2. Re-assign the template properly through the UI
3. Verify templateId matches in both collections

---

### Issue 3: schoolId doesn't match

**Cause:** Template and assignment have different schoolIds.

**Solution:**
1. Check `spreadsheetTemplates/{id}` → schoolId
2. Check `templateAssignments/{id}` → schoolId
3. They must be identical
4. If different, update or recreate assignment

---

### Issue 4: subject is undefined/empty

**Cause:** Template was assigned without a subject.

**Solution:**
1. In Firebase Console, go to `templateAssignments/{id}`
2. Add/edit `subject` field with proper value (e.g., "Mathematics")
3. Or delete and reassign through UI

---

## Step 4: Verify Update Process

After fixing issues, click "Update Assignments" and watch console:

### Expected Output:

```
🔄 ========================================
🔄 SYNCING TEMPLATE TO TEACHER ASSIGNMENTS
🔄 ========================================
🎯 Looking for assignments with:
   - templateId: "abc123"
   - schoolId: "school456"
   - collection: "templateAssignments"

🔍 Executing Firestore query...

✅ ========================================
✅ FOUND 2 ASSIGNMENT(S) TO UPDATE
✅ ========================================

📝 Assignment 1:
   - Document ID: assign1
   - Teacher: John Doe
   - Class: Grade 6A
   - Subject: Mathematics
   - Template ID in assignment: "abc123"
   - Has edited elements: false

📝 Assignment 2:
   - Document ID: assign2
   - Teacher: Jane Smith
   - Class: Grade 7B
   - Subject: Mathematics
   - Template ID in assignment: "abc123"
   - Has edited elements: true

🔄 Proceeding to update all assignments...

📝 Processing assignment assign1:
💾 Updating Firestore document assign1...
✅ Successfully updated assignment assign1 for teacher John Doe

📝 Processing assignment assign2:
💾 Updating Firestore document assign2...
✅ Successfully updated assignment assign2 for teacher Jane Smith

✅ Sync complete: 2 updated, 0 failed
```

### If You See "NO ASSIGNMENTS FOUND":

```
⚠️ ========================================
⚠️ NO ASSIGNMENTS FOUND!
⚠️ ========================================
⚠️ This means either:
   1. Template has not been assigned to any teachers yet
   2. templateId doesn't match any assignment records
   3. schoolId doesn't match

📝 Action needed:
   → Go to Academics page
   → Assign this template to a teacher's class
   → Then click "Update Assignments" again
⚠️ ========================================
```

**Follow the steps above to diagnose and fix!**

---

## Step 5: Verify Teacher Sees Updates

1. **As Teacher:**
   - Log in to teacher account
   - Go to Gradebook
   - Select the class/subject
   - Template should update automatically

2. **Expected Console Output (Teacher):**
   ```
   📡 Real-time update received: 1 template assignment(s) found
   ✅ Admin updated template after teacher edits - using NEW template
   📋 Using admin template elements: 1
   ✅ Template "YourTemplate" loaded!
   ```

3. **If Teacher Doesn't See Update:**
   - Refresh the page
   - Reselect class/subject
   - Check browser console for errors

---

## Quick Debug Checklist

Use this checklist to verify everything is set up correctly:

- [ ] Template saved successfully (has templateId)
- [ ] Template exists in `spreadsheetTemplates` collection
- [ ] Template has `schoolId` field
- [ ] Template assigned to at least one teacher
- [ ] Assignment exists in `templateAssignments` collection
- [ ] Assignment has matching `templateId`
- [ ] Assignment has matching `schoolId`
- [ ] Assignment has `subject` field (not empty)
- [ ] Assignment has `teacherId` or `instructorId`
- [ ] "Update Assignments" button clicked
- [ ] Console shows assignments found
- [ ] Console shows successful updates
- [ ] Teacher's gradebook has real-time listener active

---

## Manual Fix Script

If all else fails, you can manually verify and fix in Firebase Console:

### 1. Get Template ID from `spreadsheetTemplates`:
- Open template document
- Note the document ID

### 2. Find Related Assignments in `templateAssignments`:
- Filter by `templateId` = your template ID
- Verify each assignment

### 3. If No Assignments Exist:
- Use the app UI to assign template
- Don't manually create assignments (can cause issues)

### 4. If Assignments Exist but Update Fails:
- Check each assignment document has:
  - `templateId` (matches template)
  - `schoolId` (matches template)
  - `subject` (not empty)
  - `instructorId` or `teacherId`
  - `classId`
  - `className`

---

## Success Indicators

You know it's working when you see:

✅ **Admin Console:**
- "Found X assignment(s) to update"
- "Successfully updated assignment..."
- "Sync complete: X updated, 0 failed"

✅ **Admin UI:**
- Toast: "Template updated and pushed to X teacher assignment(s)!"

✅ **Teacher Gradebook:**
- Template loads automatically
- Console: "Real-time update received"
- New structure visible

✅ **Firestore:**
- `templateElements` field updated in `templateAssignments`
- `templateSyncedAt` timestamp is recent
- `editedElements` still contains teacher's grades

---

## Need More Help?

1. Copy complete console output
2. Take screenshot of Firebase Console showing:
   - Template document
   - Assignment documents
3. Note the exact error message
4. Check `UPDATE_ASSIGNMENTS_FEATURE.md` for detailed documentation
