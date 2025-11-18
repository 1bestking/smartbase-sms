# Library Role-Based Filtering - Debugging Guide

## Issue Description
Resources uploaded with "Teachers Only" or "Students Only" are still visible to both roles.

## Changes Made to Fix

### 1. **Fixed Radio Button Selection** (AdminLibrary.tsx)
- Changed from checkboxes to proper radio buttons
- Radio buttons ensure only ONE option can be selected at a time
- Added visual highlighting when an option is selected

### 2. **Added Role Dependency** (UserLibrary.tsx)
- Added `userRole` to the useEffect dependency array
- This ensures the subscription resets when the user role changes

### 3. **Added Debug Logging** (libraryService.ts)
- Added console logs to trace the filtering process
- Logs show:
  - What userRole filter is applied
  - Total documents fetched from Firestore
  - Each resource's viewerRoles array
  - Whether each resource passes the role check
  - Final filtered count

## How to Test

### Step 1: Open Browser Console
1. Open your browser's Developer Tools (F12)
2. Go to the Console tab
3. Clear the console for a fresh start

### Step 2: Upload a New Resource as Admin
1. Login as admin
2. Go to Library Management
3. Click "Add Resource"
4. Select **"Teachers Only"** using the radio button
5. Upload a test file (e.g., "Teacher Test.pdf")
6. Fill in required fields and click "Upload Resource"

### Step 3: Check Console Logs
Look for logs like:
```
📚 Library subscription triggered. Filter userRole: undefined
📚 Total documents from Firestore: 1
📚 Resource "Teacher Test" - viewerRoles: ['teacher']
   ℹ️ No role filter, including resource
📚 Final filtered resources count: 1
```

**For Admin**: Should show `userRole: undefined` (admins see everything)

### Step 4: Login as Student
1. Logout from admin
2. Login as a student account
3. Go to Digital Library
4. Check the console

You should see:
```
📚 Library subscription triggered. Filter userRole: student
📚 Total documents from Firestore: 1
📚 Resource "Teacher Test" - viewerRoles: ['teacher']
   ✅ User role "student" check: false
📚 Final filtered resources count: 0
```

**The student should NOT see the "Teacher Test" resource.**

### Step 5: Login as Teacher
1. Logout from student
2. Login as a teacher account
3. Go to Digital Library
4. Check the console

You should see:
```
📚 Library subscription triggered. Filter userRole: teacher
📚 Total documents from Firestore: 1
📚 Resource "Teacher Test" - viewerRoles: ['teacher']
   ✅ User role "teacher" check: true
📚 Final filtered resources count: 1
```

**The teacher SHOULD see the "Teacher Test" resource.**

## Common Issues and Solutions

### Issue 1: Resource Has Wrong viewerRoles in Database
**Symptom**: Console shows `viewerRoles: ['teacher', 'student']` even though you selected "Teachers Only"

**Solution**: 
1. The resource was created before the fix
2. Delete the resource and upload again
3. OR: Manually update in Firebase Console:
   - Go to Firestore Database
   - Find `libraryResources` collection
   - Find the problematic document
   - Edit `viewerRoles` field to be `['teacher']` or `['student']`

### Issue 2: userRole is Undefined for Students/Teachers
**Symptom**: Console shows `Filter userRole: undefined` for students or teachers

**Solution**:
- Check that UserLibrary component receives the correct `userRole` prop
- Verify the user's role in Firebase Auth custom claims
- Check where UserLibrary is being rendered and what props are passed

### Issue 3: Resource Shows Default viewerRoles
**Symptom**: Console shows `viewerRoles: ['teacher', 'student']` for all resources

**Solution**:
- Old resources without viewerRoles get the default `['teacher', 'student']`
- This is expected behavior for backward compatibility
- Upload new resources with specific roles to test

## Expected Behavior After Fix

### When Admin Uploads Resource with "Teachers Only":
```javascript
viewerRoles: ['teacher']
```
- ✅ Admins can see it (they see everything)
- ✅ Teachers can see it
- ❌ Students CANNOT see it

### When Admin Uploads Resource with "Students Only":
```javascript
viewerRoles: ['student']
```
- ✅ Admins can see it (they see everything)
- ❌ Teachers CANNOT see it
- ✅ Students can see it

### When Admin Uploads Resource with "Both Teachers and Students":
```javascript
viewerRoles: ['teacher', 'student']
```
- ✅ Admins can see it
- ✅ Teachers can see it
- ✅ Students can see it

## Verification Checklist

- [ ] Radio buttons in upload modal work (only one selected at a time)
- [ ] Selected radio button is visually highlighted
- [ ] Console logs appear when viewing library
- [ ] Console shows correct `userRole` filter for students/teachers
- [ ] Console shows correct `viewerRoles` array for each resource
- [ ] Resources with `viewerRoles: ['teacher']` only visible to teachers
- [ ] Resources with `viewerRoles: ['student']` only visible to students
- [ ] Resources with both roles visible to both
- [ ] Admins can see all resources regardless of viewerRoles

## Next Steps After Testing

Once everything works correctly:

1. **Remove Debug Logs**: 
   - Remove console.log statements from `libraryService.ts`
   - They were only for debugging

2. **Update Existing Resources** (Optional):
   - If you have old resources, decide on their visibility
   - Update their `viewerRoles` field in Firestore manually
   - OR: Delete and re-upload with correct settings

3. **Document for Users**:
   - Train admins on the three visibility options
   - Explain that changes take effect in real-time

## Technical Details

### Where Role Filtering Happens

1. **Upload**: `AdminLibrary.tsx` includes `viewerRoles` in resource data
2. **Storage**: Firestore stores `viewerRoles: ['teacher']` or `['student']` or both
3. **Subscription**: `libraryService.ts` applies client-side filtering based on `userRole`
4. **Display**: `UserLibrary.tsx` only shows filtered resources

### Why Client-Side Filtering?

Firestore doesn't support `array-contains-any` with multiple values efficiently.
Client-side filtering:
- ✅ Faster queries (no complex Firestore queries)
- ✅ Real-time updates work smoothly
- ✅ Easier to debug
- ✅ No additional Firestore indexes needed

### Security Note

Client-side filtering is sufficient for this feature because:
- Firestore security rules already limit access to approved & public resources
- Role visibility is a UI/UX feature, not a security feature
- Users can only see approved resources they're already allowed to access
- The filtering just helps organize what they see
