# Deploy Updated Firestore Rules

## Issue Fixed

Teachers were getting "Missing or insufficient permissions" error when trying to update grade submissions after they were rejected by admin. This is because the Firestore security rules only allowed updates when status was 'submitted', not 'rejected'.

## What Changed

**File**: `firestore.rules` (line 616-627)

**Before:**
```javascript
resource.data.status == 'submitted'  // Only allows updates if status is 'submitted'
```

**After:**
```javascript
resource.data.status in ['submitted', 'rejected']  // Allows updates if status is 'submitted' OR 'rejected'
```

This change allows teachers to:
1. Update submissions that are still pending review ('submitted')
2. **Update submissions that were rejected ('rejected')** ← NEW
3. NOT update submissions that are already approved ('confirmed')

## How to Deploy

### Option 1: Using Firebase CLI (Recommended)

```bash
# Make sure you're in the project directory
cd C:\Users\DELL\Downloads\smartbase---school-management-system

# Deploy the rules
firebase deploy --only firestore:rules
```

### Option 2: Using Firebase Console

1. Go to https://console.firebase.google.com/
2. Select your project: **smartbase-68d40**
3. Navigate to **Firestore Database**
4. Click on the **Rules** tab
5. Find line 621 and change:
   ```javascript
   resource.data.status == 'submitted' &&
   ```
   to:
   ```javascript
   resource.data.status in ['submitted', 'rejected'] &&
   ```
6. Click **Publish**

### Option 3: Copy-Paste Full Rules

If the above methods don't work, copy the entire content of `firestore.rules` and paste it into the Firebase Console Rules editor, then click Publish.

## Testing After Deployment

### Test 1: Submit Grades (Should Work)
1. Login as teacher
2. Fill gradebook
3. Click "Submit to Admin"
4. Should succeed ✅

### Test 2: Update After Rejection (Should Work Now)
1. Admin rejects the submission with a note
2. Teacher sees red banner with rejection reason
3. Teacher makes corrections
4. Click "Update Submission"
5. Should succeed ✅ (Previously failed ❌)

### Test 3: Cannot Update After Approval (Should Fail)
1. Admin approves the submission
2. Teacher tries to update
3. Should show "Submission already approved" message

## Error Messages

### Before Fix:
```
❌ Error submitting grades: FirebaseError: Missing or insufficient permissions.
```

### After Fix:
```
✅ Grades submitted to admin successfully!
🔄 Updated existing submission with latest grades
```

## Verification

After deploying, check the Firebase Console:
1. Go to Firestore Database → Rules
2. Look for line ~621
3. Should see: `resource.data.status in ['submitted', 'rejected']`
4. Published date should be recent

## Rollback (if needed)

If something goes wrong, change line 621 back to:
```javascript
resource.data.status == 'submitted' &&
```

Then publish again.

---

## Summary

The firestore rules have been updated to allow teachers to update their grade submissions even after they've been rejected by an admin. This enables the full rejection workflow where:

1. Admin rejects → Teacher sees feedback
2. Teacher fixes issues → Clicks Update
3. Submission updates successfully
4. Admin reviews the updated submission

**Deploy the rules now to enable this functionality!**
