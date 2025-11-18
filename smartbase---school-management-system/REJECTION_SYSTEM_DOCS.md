# Grade Submission Rejection System

## Date: 2025-10-31

## New Features Implemented

### 1. Admin Rejection Functionality ✅

Admins can now reject grade submissions with detailed feedback for teachers.

#### Features:
- **Reject Button**: Added a red "Reject" button next to the "Approve" button in the submissions table
- **Rejection Modal**: Opens a modal where admin must provide a reason for rejection
- **Required Feedback**: Admin MUST enter a rejection note explaining what needs to be fixed
- **Character Counter**: Shows how many characters have been entered in the rejection note

#### UI/UX:
- Red-themed button and modal to clearly indicate rejection action
- Form validation ensures admin provides feedback before rejecting
- Cancel option to close modal without rejecting
- Loading state while processing rejection

### 2. Teacher Notification System ✅

Teachers are automatically notified when their submission is rejected.

#### Features:
- **Prominent Banner**: Large red banner appears at the top of the gradebook when submission is rejected
- **Feedback Display**: Shows the admin's rejection note in a highlighted box
- **Action Guidance**: Tells teacher to review feedback and resubmit
- **Status Badge**: Submission status changes to show "❌ Rejected: [reason]"

#### UI Components:

**Rejection Banner:**
```
┌────────────────────────────────────────────────────────┐
│ ⚠️  ❌ Submission Rejected by Admin                    │
│                                                         │
│ ┌─── Reason for Rejection ───────────────────────┐    │
│ │ [Admin's detailed feedback shown here]          │    │
│ └──────────────────────────────────────────────────┘    │
│                                                         │
│ 📝 Please review the feedback above, make the          │
│    necessary corrections, and resubmit your grades.    │
└────────────────────────────────────────────────────────┘
```

**Status Indicator:**
- Rejected: Red badge with ❌ icon
- Pending Review: Yellow badge with ⏳ icon
- Approved: Green badge with ✓ icon

### 3. Enhanced Preview Logging ✅

Added comprehensive debugging to ensure grades display correctly in admin preview.

#### Debug Features:
- Logs raw submission data structure
- Shows number of elements being previewed
- Displays table structure (rows × columns)
- Logs header row and first few data rows
- Helps identify any data serialization issues

### 4. Submission Status Workflow

```
Teacher Action          → Status           → What Happens
──────────────────────────────────────────────────────────
First Submit           → 'submitted'      → Admin sees in queue
Admin Approves         → 'confirmed'      → Teacher sees green badge
Admin Rejects          → 'rejected'       → Teacher sees red banner
Teacher Resubmits      → 'submitted'      → Updates same submission
```

## Technical Implementation

### Database Schema

**gradeSubmissions Collection:**
```typescript
{
  id: string;
  status: 'submitted' | 'confirmed' | 'rejected';
  rejectionNote?: string;           // Added field
  rejectedAt?: Timestamp;           // Added field
  schoolId: string;
  templateId: string;
  instructorId: string;
  classId: string;
  subject: string;
  templateElements: CanvasElement[]; // Contains filled grades
  submittedAt: Timestamp;
  updatedAt: Timestamp;
}
```

### Files Modified

1. **`components/dashboard/academics/GradeSubmissions.tsx`**
   - Added rejection state management
   - Added `handleRejectSubmission` function
   - Added rejection modal UI
   - Added Reject button to actions
   - Enhanced preview logging

2. **`components/dashboard/EnhancedGradebook.tsx`**
   - Updated status checking to handle 'rejected' status
   - Added rejection banner component
   - Updated status badge styling
   - Enhanced status display logic

### Key Functions

**Admin Side - handleRejectSubmission:**
```typescript
const handleRejectSubmission = async () => {
    const submissionRef = doc(db, 'gradeSubmissions', rejectingSubmission.id);
    await updateDoc(submissionRef, {
        status: 'rejected',
        rejectionNote: rejectionNote.trim(),
        rejectedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });
    toast.success('Submission rejected. Teacher has been notified.');
};
```

**Teacher Side - Status Display:**
```typescript
if (submission.status === 'rejected') {
    setSubmissionStatus(`Rejected: ${submission.rejectionNote || 'No reason provided'}`);
}
```

## User Flows

### Admin Rejection Flow

1. Admin goes to Grade Submissions page
2. Sees list of pending submissions
3. Can click "Preview" to view filled gradebook
4. Clicks "Reject" button (red)
5. Modal opens asking for rejection reason
6. Admin types detailed feedback
7. Clicks "Reject Submission"
8. System updates database
9. Toast confirms "Submission rejected. Teacher has been notified."

### Teacher Response Flow

1. Teacher opens their gradebook
2. Sees large red banner: "Submission Rejected by Admin"
3. Reads admin's feedback in highlighted box
4. Makes necessary corrections to grades
5. Clicks "Update Submission" button
6. System updates the same submission (no duplicate)
7. Status changes back to "Pending Admin Review"
8. Admin sees updated submission in queue

## Benefits

### For Admins:
1. ✅ Can provide specific, actionable feedback
2. ✅ Maintains quality control over grade submissions
3. ✅ Can request corrections before approval
4. ✅ Clear audit trail of rejections

### For Teachers:
1. ✅ Knows exactly what needs to be fixed
2. ✅ Can make corrections and resubmit easily
3. ✅ No confusion about submission status
4. ✅ Professional feedback loop

### For the System:
1. ✅ No duplicate submissions (updates existing)
2. ✅ Complete status tracking
3. ✅ Maintains data integrity
4. ✅ Scalable for many submissions

## Testing Checklist

### Admin Tests:
- [ ] Reject button appears on pending submissions
- [ ] Modal opens when Reject is clicked
- [ ] Cannot submit without entering a reason
- [ ] Rejection updates database correctly
- [ ] Toast notification appears
- [ ] Modal closes after successful rejection

### Teacher Tests:
- [ ] Red banner appears when submission is rejected
- [ ] Admin's feedback displays correctly
- [ ] Can still edit grades after rejection
- [ ] Update button still works
- [ ] Resubmission updates same record
- [ ] Status changes to pending after resubmit

### Preview Tests:
- [ ] Admin can preview submitted grades
- [ ] All cell values display correctly
- [ ] Calculated columns show values
- [ ] Table structure is preserved
- [ ] No data loss during serialization

## Error Handling

### Rejection Validation:
```typescript
if (!rejectionNote.trim()) {
    toast.error('Please provide a reason for rejection');
    return;
}
```

### Database Error Handling:
```typescript
try {
    await updateDoc(submissionRef, {...});
    toast.success('Submission rejected');
} catch (error) {
    console.error('Error rejecting submission:', error);
    toast.error('Failed to reject submission. Please try again.');
}
```

## Future Enhancements

### Potential Additions:
1. **Email Notifications**: Send email when submission is rejected
2. **Rejection History**: Show all previous rejections with timestamps
3. **Quick Rejection Reasons**: Dropdown with common rejection reasons
4. **Revision Tracking**: Version history of submission changes
5. **Bulk Actions**: Reject multiple submissions at once
6. **Custom Templates**: Admin-defined rejection reason templates

## Security Considerations

1. ✅ Only admins can reject submissions
2. ✅ Rejection notes are required (no silent rejections)
3. ✅ All actions are timestamped
4. ✅ Database updates use serverTimestamp()
5. ✅ Proper error handling prevents data corruption

## Performance Notes

- Rejection is a lightweight operation (single document update)
- Real-time listeners ensure instant UI updates
- Toast notifications provide immediate feedback
- No page reload required for status changes

## Support Notes

### Common Issues:

**Issue**: Teacher doesn't see rejection notice
**Solution**: Check if submission status is 'rejected' in database

**Issue**: Preview doesn't show grades
**Solution**: Check console logs for deserialization errors

**Issue**: Cannot enter rejection note
**Solution**: Ensure modal is properly mounted and input is not disabled

### Debug Commands:
```javascript
// Check submission status
console.log(submission.status);
console.log(submission.rejectionNote);

// Verify templateElements exist
console.log(submission.templateElements?.length);
```

---

## Summary

The rejection system provides a complete feedback loop between admins and teachers, ensuring grade submissions meet quality standards before final approval. Teachers receive clear, actionable feedback, and the system maintains data integrity by updating existing submissions rather than creating duplicates.
