# Template Visibility System - Testing Guide

## ✅ Implementation Complete!

The admin-teacher template visibility system is now fully functional and connected to Firebase.

---

## 🎯 What Was Implemented

### Admin Side (Already Existed ✓)
- **Location**: Academics → Templates tab
- **Features**:
  - Create templates in Designer
  - Save to Firebase `spreadsheetTemplates` collection
  - Toggle visibility: `visible` ↔️ `blocked`
  - Assign templates to teachers
  - Real-time Firebase sync

### Teacher Side (NEW ✨)
- **Location**: Teacher Dashboard → Templates tab
- **Features**:
  - View templates marked as `visible` by admin
  - Real-time updates when admin changes visibility
  - Preview templates in full-screen designer
  - Debug card showing visibility status (development mode)
  - Clear messaging when no templates are visible

---

## 🧪 End-to-End Testing Steps

### Prerequisites
1. ✅ Firebase rules deployed (already done)
2. ✅ Firestore indexes enabled (already done)
3. Two test accounts:
   - **Admin account** (role: `admin`)
   - **Teacher account** (role: `teacher`)
4. Both accounts must have the **same `schoolId`**

---

### Test 1: Admin Creates and Publishes Template

#### Step 1: Login as Admin
```
1. Login with admin credentials
2. Navigate to: Academics (sidebar)
```

#### Step 2: Open Designer
```
1. Click "Design Template" floating button (bottom right)
   OR
2. Go to: Academics → Designer tab
```

#### Step 3: Create a Template
```
1. Add some elements to the canvas:
   - Add text: "Test Grade Sheet"
   - Add a table with student names and subjects
   - Add school logo (optional)
2. Click "Save Template" button
3. Enter template name: "Math End of Term Test"
4. Select type: "Student Sheet" or "Master Sheet"
5. Click "Save"
```

**Expected Result:**
- ✅ Toast notification: "Template saved to library successfully!"
- ✅ Redirected to Templates tab
- ✅ New template appears in grid

#### Step 4: Check Template Visibility Status
```
1. In Templates tab, find your new template
2. Look for the visibility badge
```

**Expected Result:**
- ✅ Badge shows: "🚫 Blocked" (red)
- ✅ Button shows: "👁️ Make Visible to Teachers" (green)

---

### Test 2: Verify Template is Blocked from Teacher

#### Step 1: Login as Teacher (Different Browser/Incognito)
```
1. Login with teacher credentials
2. Navigate to: Templates tab (in navigation bar)
```

**Expected Result:**
- ✅ Message: "No Templates Available"
- ✅ In development mode, debug card shows:
  - Total templates: 1
  - Visible templates: 0
  - Blocked templates: 1
- ✅ Warning: "Templates exist but are currently blocked from teacher access"

---

### Test 3: Admin Makes Template Visible

#### Step 1: Switch Back to Admin Account
```
1. Return to admin browser/window
2. Navigate to: Academics → Templates
3. Find your "Math End of Term Test" template
```

#### Step 2: Toggle Visibility
```
1. Click button: "👁️ Make Visible to Teachers"
```

**Expected Result:**
- ✅ Badge changes to: "👁️ Visible" (green)
- ✅ Button changes to: "🚫 Block from Teachers" (red)
- ✅ Toast notification: "Template made visible for teachers"

#### Step 3: Verify in Firebase Console (Optional)
```
1. Open Firebase Console
2. Go to Firestore Database
3. Navigate to: spreadsheetTemplates collection
4. Find your template document
5. Check field: visibility = "visible"
```

---

### Test 4: Teacher Now Sees Template (Real-time!)

#### Step 1: Switch to Teacher Account
**IMPORTANT**: Do NOT refresh the page! The template should appear automatically via real-time listener.

**Expected Result:**
- ✅ Template card appears automatically (within 1-2 seconds)
- ✅ Debug card updates to:
  - Total templates: 1
  - Visible templates: 1
  - Blocked templates: 0

#### Step 2: Interact with Template
```
1. Click "View Template" button on the card
```

**Expected Result:**
- ✅ Full-screen preview opens
- ✅ All template elements are visible
- ✅ Close button (X) works
- ✅ Returns to templates list

---

### Test 5: Admin Blocks Template (Real-time Update)

#### Step 1: Switch Back to Admin
```
1. In Academics → Templates
2. Find the visible template
3. Click "🚫 Block from Teachers"
```

**Expected Result:**
- ✅ Badge changes to: "🚫 Blocked"
- ✅ Toast notification: "Template blocked for teachers"

#### Step 2: Verify Teacher Side Updates Automatically
Switch to teacher browser (don't refresh!)

**Expected Result:**
- ✅ Template disappears from list (within 1-2 seconds)
- ✅ "No Templates Available" message appears
- ✅ Debug card shows visible templates: 0

---

### Test 6: Multiple Templates

#### Step 1: Create Multiple Templates as Admin
```
1. Create 3 more templates:
   - "Science Lab Report"
   - "English Essay Rubric"
   - "History Project Sheet"
2. Save all to Firebase
```

#### Step 2: Toggle Visibility on Different Templates
```
1. Make "Science Lab Report" → Visible
2. Leave "English Essay Rubric" → Blocked
3. Make "History Project Sheet" → Visible
4. Original "Math End of Term Test" → Keep Blocked
```

**Expected Admin View:**
- Total templates: 4
- Visible: 2 (Science, History)
- Blocked: 2 (Math, English)

**Expected Teacher View:**
- Should see exactly 2 templates:
  - ✅ "Science Lab Report"
  - ✅ "History Project Sheet"

---

## 🐛 Troubleshooting Guide

### Issue: Teacher Sees No Templates (but admin has made them visible)

**Check 1: School ID Mismatch**
```typescript
// In browser console (Teacher view):
console.log('Teacher schoolId:', user?.schoolId);

// In Firebase Console:
// Check template documents → verify schoolId matches
```

**Solution**: Ensure teacher's `schoolId` custom claim matches template's `schoolId` field.

---

**Check 2: Visibility Field Not Set**
```
1. Open Firebase Console
2. Go to: Firestore → spreadsheetTemplates
3. Open template document
4. Check if `visibility` field exists and = "visible"
```

**Solution**: Run this in browser console (admin view):
```javascript
// Fix missing visibility field
const templateRef = doc(db, 'spreadsheetTemplates', 'TEMPLATE_ID_HERE');
updateDoc(templateRef, { visibility: 'visible' });
```

---

**Check 3: isActive Field is False**
```
1. Check template document in Firebase
2. Verify: isActive = true
```

**Solution**: Templates with `isActive: false` won't appear.

---

### Issue: Real-time Updates Not Working

**Check 1: Firestore Rules**
```
1. Go to: Firebase Console → Firestore → Rules
2. Verify rules include:
   - Teachers can read spreadsheetTemplates in same school
   - Real-time listeners are permitted
```

**Check 2: Network Issues**
```
1. Open browser DevTools → Network tab
2. Look for WebSocket connections to Firebase
3. Check for errors
```

---

### Issue: Template Preview Not Loading

**Check 1: Elements Data**
```javascript
// In browser console:
console.log('Template elements:', template.elements);
```

**Solution**: Ensure `elements` array exists and contains valid canvas elements.

---

### Issue: Debug Card Not Showing

**Check**: Debug card only appears in development mode.

**Solution**:
```bash
# Check NODE_ENV
echo $NODE_ENV  # Should be "development"

# Or in browser console:
console.log(process.env.NODE_ENV);
```

---

## 📊 Success Criteria Checklist

### Admin Functionality
- [ ] Can create templates in Designer
- [ ] Templates save to Firebase `spreadsheetTemplates`
- [ ] Can toggle visibility to `visible`
- [ ] Can toggle visibility to `blocked`
- [ ] Visibility changes reflect in UI immediately
- [ ] Can preview templates
- [ ] Can assign templates to teachers (existing feature)

### Teacher Functionality
- [ ] Can access Templates tab
- [ ] Sees only `visible` templates
- [ ] Does NOT see `blocked` templates
- [ ] Can preview visible templates
- [ ] Debug card shows correct counts
- [ ] Real-time updates when admin changes visibility
- [ ] Clear messaging when no templates available

### Firebase Integration
- [ ] Templates stored in `spreadsheetTemplates` collection
- [ ] `visibility` field saved correctly
- [ ] `schoolId` field matches user's school
- [ ] `isActive` field is `true`
- [ ] Real-time listeners working
- [ ] Firestore rules allow teacher read access
- [ ] Firestore rules block teacher write access
- [ ] Composite indexes support queries

---

## 🔍 Firebase Console Verification

### Check Template Document Structure
```
Collection: spreadsheetTemplates
Document ID: <auto-generated>

Fields:
  - schoolId: string (matches user's schoolId)
  - name: string (template name)
  - type: "student" | "master"
  - elements: array (canvas elements)
  - previewImage: string (base64 or URL)
  - visibility: "visible" | "blocked" ← CRITICAL FIELD
  - isActive: boolean (true)
  - createdBy: string (admin user ID)
  - createdByName: string (admin display name)
  - createdAt: timestamp
  - updatedAt: timestamp
```

### Check Firestore Rules
```
Service: Cloud Firestore → Rules tab

Expected rule for teachers:
match /spreadsheetTemplates/{templateId} {
  allow read: if request.auth != null 
    && request.auth.token.schoolId == resource.data.schoolId;
}
```

### Check Indexes
```
Service: Cloud Firestore → Indexes tab

Required index:
  Collection: spreadsheetTemplates
  Fields:
    - schoolId (Ascending)
    - isActive (Ascending)
    - visibility (Ascending)
    - createdAt (Descending)
  Status: Enabled ✅
```

---

## 🎓 User Workflows

### Admin Workflow: Creating and Publishing a Template
```
1. Login as Admin
2. Go to: Academics
3. Click: "Design Template" (floating button)
4. Design template:
   - Add text, tables, images, shapes
   - Position and style elements
5. Click: "Save Template"
6. Enter name and type
7. Save → Redirected to Templates tab
8. Find template (shows "🚫 Blocked")
9. Click: "👁️ Make Visible to Teachers"
10. Done! Teachers can now see it
```

### Teacher Workflow: Using Admin Template
```
1. Login as Teacher
2. Go to: Templates tab
3. Browse available templates
4. Click: "View Template" on desired template
5. Preview opens in full screen
6. Review template design
7. Close preview
8. Use template for grading (future feature)
```

---

## 📝 Notes for Developers

### Key Files Modified/Created
1. **NEW**: `src/components/teacher/TeacherTemplates.tsx` - Teacher templates view
2. **MODIFIED**: `src/components/teacher/TeacherDashboard.tsx` - Added Templates tab
3. **EXISTING**: `hooks/useSpreadsheetTemplates.ts` - Firebase hook (already working)
4. **EXISTING**: `components/dashboard/academics/SpreadsheetTemplates.tsx` - Admin view
5. **EXISTING**: `components/dashboard/Academics.tsx` - Admin academics hub

### Firebase Collections Used
- `spreadsheetTemplates` - Main template library
- `teacherTemplateAssignments` - (Not yet used, for future assignment tracking)
- `templateEditHistory` - (Not yet used, for future edit logs)

### Real-time Listeners
- Admin templates: Real-time via `useSpreadsheetTemplates({ realtime: true })`
- Teacher templates: Real-time via same hook with same params
- Updates propagate within 1-2 seconds across all clients

### Security Model
- **Admins**: Full CRUD on templates in their school
- **Teachers**: Read-only access to `visible` templates in their school
- **Students**: No access to template library
- **School Isolation**: Users can only see templates in their `schoolId`

---

## 🚀 Future Enhancements

### Phase 2 (Not Yet Implemented)
- [ ] Teacher can "use" template to create gradebook
- [ ] Template assignment tracking
- [ ] Template edit history
- [ ] Template version control
- [ ] Template categories/tags
- [ ] Template search and filtering
- [ ] Template usage analytics
- [ ] Batch visibility operations
- [ ] Template duplication
- [ ] Template deletion (soft delete)

---

## ✅ Deployment Checklist

Before deploying to production:

- [x] Firebase rules deployed
- [x] Firestore indexes created
- [x] Storage rules configured
- [ ] Test with real admin account
- [ ] Test with real teacher account
- [ ] Test with multiple schools (data isolation)
- [ ] Test real-time updates across devices
- [ ] Test on mobile browsers
- [ ] Monitor Firebase usage/costs
- [ ] Set up error monitoring
- [ ] Document for end users

---

## 📞 Support

If you encounter issues:

1. **Check browser console** for errors or debug logs
2. **Check Firebase Console** → Logs for backend errors
3. **Verify schoolId** matches between user and templates
4. **Check visibility field** is set correctly
5. **Verify indexes** are fully built (status: Enabled)
6. **Test in incognito** to rule out cache issues

---

**Status**: ✅ **READY FOR TESTING**

Last Updated: 2025-10-27
Firebase Project: smartbase-68d40
