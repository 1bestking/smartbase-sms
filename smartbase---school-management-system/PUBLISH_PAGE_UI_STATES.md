# Publish Page - UI States Visual Guide

## Overview
This guide shows the different UI states on the Publish Page based on report card template assignments.

---

## State 1: Grade Sheets Not Yet Published

### Display
- Standard grade publishing interface
- Table showing subject submission statuses
- Blue "Publish X Subject(s)" button
- No report card section visible yet

### When This Appears
- When there are approved submissions waiting to be published
- Before admin clicks the publish button

### Admin Action Required
- Review the subjects listed in the table
- Click "Publish X Subject(s)" button
- Confirm in the modal dialog

---

## State 2: All Published + Report Card Template Assigned ✅

### Display
```
┌─────────────────────────────────────────────────────────────┐
│ 📋 Publish to Student Report Cards                          │
│                                                              │
│ After publishing grade sheets, you can also publish final   │
│ grades to student report cards. This will extract the       │
│ "Final Grade" from each subject and populate individual     │
│ student report cards.                                        │
│                                                              │
│ ✅ What happens:                                            │
│ • System extracts "Final Grade" from each teacher's sheet   │
│ • Matches students by their ID numbers                      │
│ • Updates each student's personalized report card           │
│ • Students can immediately view their complete report card  │
│                                                              │
│ [Publish Final Grades to Report Cards]  <-- Purple Button  │
└─────────────────────────────────────────────────────────────┘
```

### When This Appears
- ✅ All subjects for the class have been published
- ✅ A report card template IS assigned to this class

### Admin Action Required
- Click "Publish Final Grades to Report Cards" button
- Confirm the action
- Wait for processing to complete
- Review the success/error messages

---

## State 3: All Published + NO Template Assigned ⚠️

### Display
```
┌─────────────────────────────────────────────────────────────┐
│ ⚠️ No Report Card Template Assigned                         │
│                                                              │
│ Before you can publish grades to student report cards, you  │
│ need to assign a report card template to [Class Name].      │
│                                                              │
│ 📝 How to assign a report card template:                    │
│                                                              │
│ 1. Go to Academics → Grade Settings                         │
│ 2. Click the "Report Cards" tab                             │
│ 3. Select a report card template for [Class Name]           │
│ 4. Click "Save & Generate Student Report Cards"             │
│ 5. Return here to publish grades to report cards            │
│                                                              │
│ 💡 Once assigned, the system will automatically create      │
│ personalized report cards for all students in [Class Name], │
│ and you'll be able to publish final grades directly to      │
│ those cards.                                                 │
└─────────────────────────────────────────────────────────────┘
```

### When This Appears
- ✅ All subjects for the class have been published
- ❌ NO report card template assigned to this class

### Admin Action Required
1. Navigate to: **Academics** menu → **Grade Settings**
2. Switch to **Report Cards** tab
3. Find the class in the list
4. Select a report card template from dropdown
5. Click **"Save & Generate Student Report Cards"** button
6. Wait for confirmation: "Report card assignments saved successfully!"
7. Return to **Publish** page
8. The purple "Publish to Report Cards" button will now appear

---

## State 4: Publishing in Progress

### Display
```
┌─────────────────────────────────────────────────────────────┐
│                    [Spinning Loader]                         │
│         Publishing to Report Cards...                        │
│                                                              │
│        Please wait while we update student report cards      │
└─────────────────────────────────────────────────────────────┘
```

### When This Appears
- User clicked "Publish Final Grades to Report Cards"
- System is processing grades and updating student report cards

### No Action Needed
- Wait for completion
- Do not refresh the page

---

## State 5: Publishing Complete - Success ✅

### Display
```
┌─────────────────────────────────────────────────────────────┐
│ ✅ Successfully Published to 25 Student Report Cards        │
│                                                              │
│ All students in [Class Name] now have their final grades    │
│ visible in their personalized report cards.                 │
│                                                              │
│ Issues encountered: (if any)                                 │
│ • Student XYZ: No matching ID in template                   │
│ • Missing "Final Grade" column in Subject ABC               │
└─────────────────────────────────────────────────────────────┘
```

### When This Appears
- Publishing completed successfully
- Shows number of students whose report cards were updated

### Admin Action
- Review any issues/warnings if present
- Verify a few student report cards manually
- Close the alert

---

## State 6: Publishing Complete - Failure ❌

### Display
```
┌─────────────────────────────────────────────────────────────┐
│ ❌ Publishing Failed                                         │
│                                                              │
│ Issues encountered:                                          │
│ • Template not found for Subject Math                       │
│ • Failed to publish Subject Science: Permission denied      │
│ • No students found in class                                │
└─────────────────────────────────────────────────────────────┘
```

### When This Appears
- Publishing encountered critical errors
- No report cards were updated (or only partially updated)

### Admin Action
- Review error messages
- Fix the underlying issues (e.g., check permissions, verify templates)
- Try publishing again

---

## Color Coding

| State | Color | Meaning |
|-------|-------|---------|
| Purple box with white button | Success/Action | Report card template assigned, ready to publish |
| Yellow/Orange box | Warning | No template assigned, action required |
| Green box | Success | Publishing completed successfully |
| Red box | Error | Publishing failed |
| Blue box | Information | General instructions/help |

---

## Console Log Messages for Debugging

When the Publish page loads, check the browser console for:

```
📋 Loaded report card assignments: { "grade-9": "template_abc", ... }
📄 Loaded report card templates: [{ id: "template_abc", name: "First Semester Report Card" }, ...]
```

If you see these logs, the integration is working correctly.

If you see:
```
❌ Error loading report card assignments: [error details]
```

Then there's a Firestore permission or data issue.

---

## Quick Decision Tree

```
Is the class published?
│
├─ NO → Show standard publishing interface
│
└─ YES → Is report card template assigned?
          │
          ├─ YES → Show purple "Publish to Report Cards" button
          │
          └─ NO → Show yellow warning with instructions
```

---

## Notes for Admins

1. **You must assign report card templates BEFORE publishing to report cards**
2. **Template assignment is done in Grade Settings, not on the Publish page**
3. **Each class needs its own report card template assignment**
4. **Students will ONLY see report cards after both:**
   - Grade sheets are published (Step 1)
   - Grades are published to report cards (Step 2)

---

## Common Questions

**Q: Can I change the report card template after assignment?**
A: Yes, go back to Grade Settings → Report Cards tab and select a different template

**Q: What happens if I publish grades before assigning a template?**
A: The system will show the yellow warning box and prevent you from publishing to report cards

**Q: Can I publish to report cards without publishing grade sheets first?**
A: No, you must publish grade sheets first. The report card publishing button only appears after all subjects are published.

**Q: Will this overwrite existing report card data?**
A: Yes, it will update the grades for the subjects being published. Other data remains unchanged.
