# 🐛 Debugging "Assign & Grade" Button

## Steps to Debug

### 1. Open Browser Console
Press `F12` or right-click → Inspect → Console tab

### 2. Click the "Assign & Grade" Button

### 3. Check Console Logs

You should see these messages in order:

```
🎯 Assign & Grade clicked for: [Template Name]
Template: {id, name, elements, ...}
User: {uid, email, ...}
SchoolId: [your school id]
🔍 Modal render check: {showGradeEntryModal: true, hasTemplate: true, hasUser: true, ...}
🎭 TemplateAssignmentGradeEntry rendered: {isOpen: true, templateName: ..., currentUser: ...}
```

---

## Common Issues & Solutions

### Issue 1: Button Does Nothing
**Check:**
- Open console
- Click button
- If you see `🎯 Assign & Grade clicked` → Button click works ✅
- If you don't see anything → Button click blocked ❌

**Solutions:**
- Another element might be on top of button (z-index issue)
- Parent div `onClick` might be interfering
- Check if template card `onClick` is preventing button click

---

### Issue 2: Modal Doesn't Open
**Symptoms:** Button click works, but modal doesn't appear

**Check Console For:**
```
🔍 Modal render check: {
  showGradeEntryModal: true,  ← Should be true
  hasTemplate: true,           ← Should be true
  hasUser: true,               ← Should be true
  userId: "...",               ← Should have value
  schoolId: "..."              ← Should have value
}
```

**If any is false:**

1. **`showGradeEntryModal: false`**
   - State not updating
   - Check React DevTools
   - Verify `setShowGradeEntryModal(true)` is called

2. **`hasTemplate: false`**
   - Template not set
   - Check if `setTemplateForGradeEntry(template)` is called
   - Verify template object exists

3. **`hasUser: false`**
   - User not loaded
   - Check if you're logged in
   - Verify `useAuth()` returns user

4. **`schoolId: undefined` or `null`**
   - SchoolId not set
   - Check user document in Firestore
   - Verify custom claims have schoolId

---

### Issue 3: Modal Renders But Empty/Broken
**Check Console For:**
```
🎭 TemplateAssignmentGradeEntry rendered: {
  isOpen: true,
  templateName: "...",  ← Should have value
  currentUser: {...}     ← Should have id, schoolId, firstName, lastName
}
```

**If missing:**
- Check `currentUser` object structure
- Verify user has required fields
- Check template has valid structure

---

## Quick Fixes

### Fix 1: Remove Parent Card onClick
The template card has `onClick={() => setSelectedTemplate(template)}`

This might interfere. The button has `e.stopPropagation()` to prevent this, but if it's not working:

**Option A: Remove card onClick temporarily:**
```tsx
<div
  key={template.id}
  className="..."
  // onClick={() => setSelectedTemplate(template)}  ← Comment this out
>
```

**Option B: Add higher z-index to buttons:**
```tsx
<div className="flex gap-2 mt-3 relative z-10">
```

---

### Fix 2: Check Modal Component Import
Verify the import at top of AvailableTemplates.tsx:
```tsx
import TemplateAssignmentGradeEntry from './TemplateAssignmentGradeEntry';
```

If you see an error like "Module not found", the file path is wrong.

---

### Fix 3: Verify Modal Props
Check the modal is receiving correct props:

```tsx
<TemplateAssignmentGradeEntry
  isOpen={showGradeEntryModal}      ← Should be boolean
  onClose={() => {...}}              ← Should be function
  template={templateForGradeEntry}   ← Should be object with name, id, etc.
  currentUser={{                     ← Should have these fields:
    id: user.uid,                    ←   string
    schoolId: schoolId,              ←   string
    firstName: ...,                  ←   string
    lastName: ...                    ←   string
  }}
/>
```

---

## Testing Checklist

Run through these tests:

### ✅ Test 1: Button Visibility
- [ ] Can you see the green "Assign & Grade" button?
- [ ] Button is not grayed out/disabled?
- [ ] Button has proper styling (green background)?

### ✅ Test 2: Button Click
- [ ] Open console (F12)
- [ ] Click button
- [ ] See `🎯 Assign & Grade clicked` message?

### ✅ Test 3: State Update
- [ ] After click, see `showGradeEntryModal: true`?
- [ ] See `hasTemplate: true`?
- [ ] See `hasUser: true`?

### ✅ Test 4: Modal Render
- [ ] See `🎭 TemplateAssignmentGradeEntry rendered`?
- [ ] Modal appears on screen?
- [ ] Can see class dropdown?

### ✅ Test 5: Modal Interaction
- [ ] Can click on class dropdown?
- [ ] Can select a class?
- [ ] Subject dropdown appears?
- [ ] Can click "Proceed to Grade Entry"?

---

## Console Output Example (Success)

When everything works, you should see:

```javascript
🎯 Assign & Grade clicked for: Term 1 Assessment
Template: {id: "abc123", name: "Term 1 Assessment", elements: Array(5), ...}
User: {uid: "teacher123", email: "teacher@school.com", ...}
SchoolId: school_001
🔍 Modal render check: {
  showGradeEntryModal: true,
  hasTemplate: true,
  hasUser: true,
  userId: "teacher123",
  schoolId: "school_001"
}
🎭 TemplateAssignmentGradeEntry rendered: {
  isOpen: true,
  templateName: "Term 1 Assessment",
  currentUser: {id: "teacher123", schoolId: "school_001", ...}
}
🔍 useTeacherAssignments: Starting fetch {teacherId: "teacher123", schoolId: "school_001"}
📊 teacherClassSubjects found: 2 records
✅ Final assignedClasses count: 1
```

---

## Still Not Working?

### Check React DevTools
1. Install React DevTools extension
2. Open DevTools → Components tab
3. Find `AvailableTemplates` component
4. Look at state:
   - `showGradeEntryModal` → Should become `true` after click
   - `templateForGradeEntry` → Should have template object
5. Find `TemplateAssignmentGradeEntry` component
   - Check props
   - Check if it renders

### Check Browser Errors
Look for red error messages in console:
- Module not found
- Cannot read property of undefined
- React rendering errors

### Provide These Details
If still broken, share:
1. All console log output
2. Any red errors in console
3. Screenshot of button
4. React DevTools state screenshot

---

## Emergency Fallback

If nothing works, try this simplified button:

```tsx
<button
  onClick={(e) => {
    e.stopPropagation();
    alert('Button clicked!');
    console.log('TEST: Button works');
    console.log('User:', user);
    console.log('Template:', template);
  }}
  className="flex-1 px-3 py-2 bg-red-600 text-white rounded-lg"
>
  TEST BUTTON
</button>
```

If this alert shows → Button click works, issue is in modal logic
If alert doesn't show → Button click is blocked by something

---

## Summary

The debugging logs I added will help identify exactly where the problem is:
1. Button click
2. State update
3. Modal render condition
4. Component mount

Check the console output and it will tell you which step is failing!
