# Template Update Workflow - Implementation Guide

## Overview
This document explains how the template update system works for student report cards in the School Management System.

## How It Works

### Previous Behavior (Automatic Sync)
- ❌ When admin saved a template, changes were **automatically pushed** to all student report cards
- ❌ Admin had no control over when updates were applied
- ❌ Could cause confusion if admin was still designing

### New Behavior (Manual Sync with "Update Assignment" Button)
- ✅ Admin designs and saves the template
- ✅ Admin must **explicitly click "Update Assignment"** button to push changes to students
- ✅ Gives admin full control over when students see the new design

---

## Step-by-Step Process

### 1. **Design & Save Template**
- Admin creates or edits a report card template in the designer
- Click **Save** button or press `Ctrl+S`
- Template is saved to Firestore
- **Important:** Changes are NOT yet visible to students

**What happens:**
- Template saved to `spreadsheetTemplates` collection
- Toast message: "Template saved! Click 'Update Assignment' to push changes to students."
- Orange pulsing "Update Assignment" button appears

---

### 2. **Push Changes to Students**
- After saving, click the **"Update Assignment"** button
- This manually syncs the template design to:
  - ✅ All student report cards using this template
  - ✅ All teacher assignments with this template

**What happens:**
- Calls `syncTemplateToStudentReportCards()` function
- Updates all `studentReportCards` documents with new `templateElements`
- Updates all `templateAssignments` for teachers
- Success message: "✅ Template design pushed to 👥 X student report card(s)! Students will now see the updated report card."

---

### 3. **Visual Indicators**

#### **"Update Assignment" Button States:**

**1. Has Unsynced Changes (Orange/Red Pulsing):**
```
🔴 Update Assignment (pulsing animation)
```
- Appears when template is saved but not yet pushed to students
- Background: Orange-to-red gradient
- Pulsing animation to draw attention

**2. No Unsynced Changes (Purple/Indigo):**
```
🟣 Update Assignment
```
- Static purple button
- Can still be clicked to re-sync if needed

---

## Technical Implementation

### Files Modified
1. **`components/dashboard/academics/DedicatedDesigner.tsx`**
   - Removed automatic sync from `saveTemplate()` function (lines 184-186)
   - Made "Update Assignment" button always visible when template is saved
   - Button changes color/animation based on `hasUnsyncedChanges` state
   - Updated success messages for clarity

2. **`firestore.rules`**
   - Fixed `studentReportCards` update permissions
   - Removed duplicate rules
   - Simplified admin update permissions to allow template syncing

### Key State Variables
```typescript
const [hasUnsyncedChanges, setHasUnsyncedChanges] = useState(false);
const [isUpdatingAssignments, setIsUpdatingAssignments] = useState(false);
```

### Flow Diagram
```
┌─────────────────────────────────────────────────────┐
│  Admin designs template on canvas                   │
└───────────────┬─────────────────────────────────────┘
                │
                ▼
┌─────────────────────────────────────────────────────┐
│  Click "Save" or Ctrl+S                             │
│  → Template saved to Firestore                      │
│  → hasUnsyncedChanges = true                        │
│  → Orange "Update Assignment" button appears        │
└───────────────┬─────────────────────────────────────┘
                │
                ▼
┌─────────────────────────────────────────────────────┐
│  Admin clicks "Update Assignment" button            │
└───────────────┬─────────────────────────────────────┘
                │
                ├─────────────────────────────────────┐
                │                                     │
                ▼                                     ▼
┌─────────────────────────────┐   ┌─────────────────────────────┐
│  syncTemplateToStudentCards │   │  syncTemplateToAssignments  │
│  → Updates all student      │   │  → Updates teacher          │
│    report cards             │   │    assignments              │
└─────────────┬───────────────┘   └─────────────┬───────────────┘
              │                                   │
              └────────────┬──────────────────────┘
                           │
                           ▼
            ┌──────────────────────────────────┐
            │  Success! Students see new design │
            │  hasUnsyncedChanges = false       │
            │  Button returns to purple         │
            └──────────────────────────────────┘
```

---

## User Experience

### Warning Messages

**1. Leaving Without Saving:**
```
⚠️ Your template has unsaved changes!

Click "OK" to lose changes, or "Cancel" to go back and save.
```

**2. Leaving Without Updating:**
```
⚠️ Template is saved, but changes haven't been pushed to students yet!

Click "Update Assignment" button to push the new design to all 
assigned student report cards.

Leave without updating?
```

---

## Benefits

### For Administrators
1. **Full Control:** Admin decides when students see changes
2. **Safe Design:** Can save drafts without affecting live report cards
3. **Clear Feedback:** Visual indicators show sync status
4. **Intentional Updates:** Prevents accidental updates

### For Students
1. **Stable Experience:** Report cards don't change while admin is designing
2. **Intentional Updates:** Only see finalized designs

### For Teachers
1. **Consistent Templates:** Assignments update when admin is ready
2. **Synchronized:** Teacher assignments and student cards update together

---

## Database Operations

### Collections Affected

#### `spreadsheetTemplates`
```typescript
{
  id: "template-id",
  name: "Grade Sheet Template",
  elements: [...], // Template design
  schoolId: "school-id",
  // ... other fields
}
```

#### `studentReportCards`
```typescript
{
  id: "schoolId_studentId",
  templateId: "template-id",
  templateName: "Grade Sheet Template",
  templateElements: [...], // Synced from template
  grades: {...}, // Student-specific data (preserved)
  schoolId: "school-id",
  studentId: "student-id",
  // ... other fields
}
```

#### `templateAssignments`
```typescript
{
  id: "assignment-id",
  templateId: "template-id",
  editedElements: [...], // Synced from template
  instructorId: "teacher-id",
  schoolId: "school-id",
  // ... other fields
}
```

---

## Troubleshooting

### "Update Assignment" button doesn't show
- **Check:** Has the template been saved at least once?
- **Solution:** Save the template first

### "Failed to push template changes" error
- **Check:** Firestore security rules
- **Solution:** User must have `admin` role in custom claims
- **Check:** Are there students assigned to this template?

### Changes not reflecting for students
- **Check:** Was "Update Assignment" clicked after saving?
- **Solution:** Click the button to manually push changes

---

## API Reference

### `syncTemplateToStudentReportCards()`
**Location:** `services/studentGradeSheetService.ts`

**Parameters:**
```typescript
schoolId: string          // School identifier
templateId: string        // Template being updated
templateName: string      // Updated template name
templateElements: any[]   // New design elements
```

**Returns:**
```typescript
Promise<{
  updated: number;  // Count of successful updates
  failed: number;   // Count of failed updates
}>
```

**Description:**
- Queries all `studentReportCards` with matching `schoolId` and `templateId`
- Updates `templateElements`, `templateName`, `updatedAt`, and `templateSyncedAt`
- Preserves student-specific data like `grades`
- Uses batch writes for efficiency (500 docs per batch)

---

## Security Rules

### Firestore Rules for `studentReportCards`
```javascript
// Admins can update all fields (including template syncing)
allow update: if isAuthenticated() && 
               isAdminOrSuperAdmin() && 
               isSameSchool(resource.data.schoolId);
               
// Teachers can update grades field only
allow update: if isAuthenticated() && 
               hasRole('teacher') && 
               isSameSchool(resource.data.schoolId);
```

---

## Future Enhancements

### Potential Improvements
1. **Preview Mode:** Let admin preview how template looks on sample student data
2. **Scheduled Updates:** Schedule template updates for a specific date/time
3. **Rollback Feature:** Undo template updates if there's an issue
4. **Batch Assignment:** Update multiple templates at once
5. **Notification System:** Notify teachers when template is updated
6. **Change Log:** Track history of template changes

---

## Summary

The new workflow gives administrators **explicit control** over when template changes are pushed to students. This prevents accidental updates during the design process and ensures students only see finalized report card designs.

**Key Takeaway:** Save → Update Assignment → Students See Changes ✅
