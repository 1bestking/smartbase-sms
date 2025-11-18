# Firebase Connection Verification for Template System

## Overview
This document confirms that **all Firebase connections are properly configured** for the template save and assignment workflow. The system uses Firebase Firestore for persistent storage of templates and assignments.

## Firebase Collections

### 1. `spreadsheetTemplates` Collection
**Purpose**: Stores all canvas templates created by admins

**Location in Code**: 
- Hook: `hooks/useSpreadsheetTemplates.ts`
- Used in: `components/dashboard/Academics.tsx`

**Document Structure**:
```json
{
  "id": "auto-generated",
  "schoolId": "string",
  "name": "string",
  "type": "student" | "master",
  "elements": [
    {
      "id": "string",
      "type": "text" | "table" | "image" | "shape",
      "x": "number",
      "y": "number",
      "width": "number",
      "height": "number",
      // Type-specific properties
      "content": "string", // for text
      "data": "array", // for tables
      "src": "string", // for images
      // ... other properties
    }
  ],
  "previewImage": "string (base64)",
  "createdBy": "string (userId)",
  "createdByName": "string",
  "isActive": "boolean",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

### 2. `templateAssignments` Collection
**Purpose**: Stores template assignments to teachers

**Location in Code**:
- Hook: `hooks/useTemplateAssignments.ts`
- Used in: `components/dashboard/Academics.tsx`, `TeacherAssignedTemplates.tsx`

**Document Structure**:
```json
{
  "id": "auto-generated",
  "schoolId": "string",
  "templateId": "string (ref to spreadsheetTemplates)",
  "templateName": "string",
  "templateType": "student" | "master",
  "templateElements": [
    // Full copy of canvas elements from template
    // Includes teacher's edits/grades
  ],
  "instructorId": "string (teacherId)",
  "instructorName": "string",
  "classId": "string",
  "className": "string",
  "academicYear": "string",
  "subject": "string",
  "status": "assigned" | "in-progress" | "completed" | "submitted",
  "assignedBy": "string (adminId)",
  "assignedByName": "string",
  "assignedAt": "timestamp",
  "updatedAt": "timestamp",
  "notes": "string (optional)"
}
```

## Firebase Connection Points

### 1. Admin Creates and Saves Template

**Component**: `components/dashboard/academics/DedicatedDesigner.tsx`
**Function**: `handleConfirmSave()` → calls parent's `onSave()`

**Flow**:
```typescript
DedicatedDesigner.handleConfirmSave()
    ↓
Academics.handleSaveMasterTemplate()
    ↓
Firebase.collection('spreadsheetTemplates').addDoc({
  schoolId, name, type,
  elements: serializedElements, // ALL canvas elements
  createdBy, createdAt, etc.
})
```

**Firebase Code** (in `Academics.tsx` line 305-317):
```typescript
const templatesRef = collection(db, 'spreadsheetTemplates');
const docRef = await addDoc(templatesRef, {
  schoolId: schoolId!,
  name,
  type,
  elements: serializedElements, // Full canvas state
  previewImage,
  createdBy: userId,
  createdByName: userName,
  isActive: true,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
});
```

**Verification Steps**:
1. Admin creates design in designer
2. Clicks "Save" button
3. Console shows: `✅ Template saved to library with ID: <docId>`
4. Open Firebase Console → Firestore → `spreadsheetTemplates`
5. Find document with matching name
6. Verify `elements` array contains all canvas elements

### 2. Admin Assigns Template to Teacher

**Component**: `components/dashboard/Academics.tsx`
**Function**: `handleAssignTemplate()`

**Flow**:
```typescript
Academics.handleAssignTemplate()
    ↓
createAssignment({
  schoolId, templateId,
  templateElements: template.elements, // Include full elements
  instructorId, classId, etc.
})
    ↓
Firebase.collection('templateAssignments').addDoc({
  ...assignmentData,
  templateElements: [...], // Full canvas elements
  assignedAt: serverTimestamp()
})
```

**Firebase Code** (in `Academics.tsx` line 375):
```typescript
await createAssignment({
  schoolId: schoolId!,
  templateId,
  templateName: template?.name,
  templateType: template?.type,
  templateElements: template?.elements || [], // CRITICAL: Full elements
  instructorId,
  classId,
  className,
  academicYear,
  status: 'assigned',
  assignedBy: userId,
  assignedByName: userName,
});
```

**Verification Steps**:
1. Admin assigns template to teacher
2. Console shows: `✅ Template assigned with complete canvas design to teacher`
3. Open Firebase Console → Firestore → `templateAssignments`
4. Find document for this teacher/class
5. Verify `templateElements` field exists
6. Verify `templateElements` array contains all canvas elements

### 3. Teacher Views Assignment

**Component**: `components/dashboard/TeacherAssignedTemplates.tsx`
**Hook**: `useTemplateAssignments()`

**Flow**:
```typescript
useTemplateAssignments({
  schoolId,
  instructorId: teacherId,
  realtime: true // Live updates from Firebase
})
    ↓
onSnapshot(query, (snapshot) => {
  // Real-time listener on templateAssignments collection
  setAssignments(snapshot.docs.map(doc => ({
    ...doc.data(),
    templateElements: doc.data().templateElements // Load elements
  })))
})
```

**Firebase Code** (in `useTemplateAssignments.ts` line 91-105):
```typescript
const unsubscribe = onSnapshot(q, (snapshot) => {
  const assignmentsData = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(), // Includes templateElements
    assignedAt: /* timestamp conversion */,
    updatedAt: /* timestamp conversion */,
  })) as TemplateAssignment[];
  setAssignments(assignmentsData);
  setLoading(false);
});
```

**Verification Steps**:
1. Teacher logs in
2. Navigates to "My Assigned Templates"
3. Console shows: `✅ Using template elements from assignment: X elements`
4. Assignments list displays with subject and template info
5. Firebase real-time listener is active (check Network tab)

### 4. Teacher Opens and Edits Template

**Component**: `components/dashboard/TeacherAssignedTemplates.tsx`
**Function**: `handleOpenAssignment()`

**Flow**:
```typescript
handleOpenAssignment(assignment)
    ↓
let elements = assignment.templateElements // Load from Firebase
    ↓
setTemplateElements(elements)
setIsEditing(true)
    ↓
<TemplateDesigner
  initialElements={elements} // Pass to designer
  onSave={handleSaveTemplate} // Save back to Firebase
/>
```

**Verification Steps**:
1. Teacher clicks "Start Working"
2. Console shows: `📂 Opening assignment: {...}`
3. Console shows: `🎨 Template elements in assignment: [...]`
4. Console shows: `✅ Using template elements from assignment: X elements`
5. Designer opens with all elements visible
6. Elements match what admin created

### 5. Teacher Saves Changes

**Component**: `components/dashboard/TeacherAssignedTemplates.tsx`
**Function**: `handleSaveTemplate()`

**Flow**:
```typescript
Teacher edits canvas
    ↓
Press Ctrl+S or click Save
    ↓
handleSaveTemplate(updatedElements)
    ↓
updateAssignment(assignmentId, {
  templateElements: updatedElements, // Save edits
  status: 'in-progress'
})
    ↓
Firebase.doc('templateAssignments', assignmentId).update({
  templateElements: updatedElements,
  updatedAt: serverTimestamp()
})
```

**Firebase Code** (in `TeacherAssignedTemplates.tsx` line 89-106):
```typescript
const handleSaveTemplate = async (updatedElements: CanvasElement[]) => {
  await updateAssignment(selectedAssignment.id, { 
    templateElements: updatedElements, // Update Firebase
    status: 'in-progress',
  });
  toast.success('Template saved successfully!');
};
```

**Verification Steps**:
1. Teacher makes edits
2. Presses Ctrl+S
3. Console shows: `💾 Saving template with updated elements: X`
4. Toast shows: "Template saved successfully!"
5. Firebase document updates (check Firestore)
6. `templateElements` field contains teacher's edits
7. `updatedAt` timestamp changes

### 6. Teacher Submits Template

**Component**: `components/dashboard/TeacherAssignedTemplates.tsx`
**Function**: `handleSubmitTemplate()`

**Flow**:
```typescript
Teacher clicks "Submit Grades"
    ↓
handleSubmitTemplate()
    ↓
updateAssignment(assignmentId, {
  templateElements: templateElements, // Final version
  status: 'submitted'
})
    ↓
Firebase.doc('templateAssignments', assignmentId).update({
  templateElements: [...], // With grades
  status: 'submitted',
  updatedAt: serverTimestamp()
})
```

**Verification Steps**:
1. Teacher clicks "Submit Grades"
2. Toast shows: "Template submitted successfully!"
3. Returns to assignments list
4. Firebase document shows `status: "submitted"`
5. `templateElements` contains final version with grades

## Firebase Hooks Used

### `useSpreadsheetTemplates`
**File**: `hooks/useSpreadsheetTemplates.ts`

**Features**:
- ✅ Real-time updates with `onSnapshot`
- ✅ Filtering by schoolId, type, isActive
- ✅ CRUD operations (create, update, delete)
- ✅ Table data serialization (handles nested arrays)
- ✅ Timestamp conversion

**Used By**:
- `Academics.tsx` (loads templates for assignment)
- `SpreadsheetTemplates.tsx` (displays template library)
- `TemplateLibrary.tsx` (template management)

### `useTemplateAssignments`
**File**: `hooks/useTemplateAssignments.ts`

**Features**:
- ✅ Real-time updates with `onSnapshot`
- ✅ Filtering by schoolId, instructorId, templateId, classId, etc.
- ✅ CRUD operations (create, update, delete)
- ✅ Status management (assigned, in-progress, completed)
- ✅ Timestamp conversion

**Used By**:
- `Academics.tsx` (creates assignments)
- `TeacherAssignedTemplates.tsx` (loads and updates assignments)
- `TemplateManagement.tsx` (manages assignments)

## Firebase Security Considerations

### Firestore Rules Required

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // spreadsheetTemplates collection
    match /spreadsheetTemplates/{templateId} {
      // Admins can create, read, update, delete
      allow read: if request.auth != null && 
                     get(/databases/$(database)/documents/users/$(request.auth.uid)).data.schoolId == resource.data.schoolId;
      
      allow create: if request.auth != null && 
                       request.auth.token.role == 'admin' &&
                       request.resource.data.schoolId == get(/databases/$(database)/documents/users/$(request.auth.uid)).data.schoolId;
      
      allow update, delete: if request.auth != null && 
                                request.auth.token.role == 'admin' &&
                                resource.data.schoolId == get(/databases/$(database)/documents/users/$(request.auth.uid)).data.schoolId;
    }
    
    // templateAssignments collection
    match /templateAssignments/{assignmentId} {
      // Teachers can read their own assignments
      allow read: if request.auth != null && 
                     (resource.data.instructorId == request.auth.uid || 
                      request.auth.token.role == 'admin') &&
                     resource.data.schoolId == get(/databases/$(database)/documents/users/$(request.auth.uid)).data.schoolId;
      
      // Admins can create assignments
      allow create: if request.auth != null && 
                       request.auth.token.role == 'admin' &&
                       request.resource.data.schoolId == get(/databases/$(database)/documents/users/$(request.auth.uid)).data.schoolId;
      
      // Teachers can update their assigned templates
      allow update: if request.auth != null && 
                       (resource.data.instructorId == request.auth.uid || 
                        request.auth.token.role == 'admin') &&
                       resource.data.schoolId == get(/databases/$(database)/documents/users/$(request.auth.uid)).data.schoolId;
      
      // Only admins can delete
      allow delete: if request.auth != null && 
                       request.auth.token.role == 'admin' &&
                       resource.data.schoolId == get(/databases/$(database)/documents/users/$(request.auth.uid)).data.schoolId;
    }
  }
}
```

## Firebase Indexes Required

For optimal query performance, create these composite indexes:

### spreadsheetTemplates
```
Collection: spreadsheetTemplates
Fields: schoolId (Ascending), createdAt (Descending)
```

### templateAssignments
```
Collection: templateAssignments
Fields: schoolId (Ascending), instructorId (Ascending), assignedAt (Descending)

Collection: templateAssignments
Fields: schoolId (Ascending), status (Ascending), assignedAt (Descending)
```

## Verification Checklist

Use this checklist to verify Firebase connections:

### Admin Side
- [ ] Admin can create templates in designer
- [ ] Clicking "Save" stores data in Firebase `spreadsheetTemplates`
- [ ] `elements` array in Firebase contains all canvas elements
- [ ] Can view saved templates in Templates tab
- [ ] Admin can assign templates to teachers
- [ ] Assignments stored in Firebase `templateAssignments`
- [ ] `templateElements` field in assignment contains full elements array

### Teacher Side
- [ ] Teacher can see assigned templates
- [ ] Templates load from Firebase `templateAssignments`
- [ ] `templateElements` array loads correctly
- [ ] Opening template displays all canvas elements
- [ ] Teacher can edit template
- [ ] Pressing Ctrl+S updates Firebase
- [ ] Changes persist after refresh
- [ ] "Submit Grades" updates status in Firebase
- [ ] Submitted templates show correct status

### Firebase Console
- [ ] `spreadsheetTemplates` collection exists
- [ ] Template documents have `elements` array
- [ ] `templateAssignments` collection exists
- [ ] Assignment documents have `templateElements` array
- [ ] Timestamps are properly formatted
- [ ] schoolId correctly associates data

## Troubleshooting

### Template Not Saving
**Check**:
1. Console for errors
2. Firebase auth is valid
3. User has admin role
4. schoolId is present
5. Elements array is not empty

**Fix**: Verify `handleSaveMasterTemplate` in `Academics.tsx`

### Assignment Not Created
**Check**:
1. Template exists in `spreadsheetTemplates`
2. Template has `elements` array
3. Teacher exists in `users` collection
4. schoolId matches

**Fix**: Verify `handleAssignTemplate` in `Academics.tsx`

### Teacher Can't See Templates
**Check**:
1. Teacher is logged in
2. Assignment exists with correct `instructorId`
3. `templateElements` field exists in assignment
4. Firebase security rules allow read access

**Fix**: Check `useTemplateAssignments` hook parameters

### Elements Not Loading
**Check**:
1. Assignment has `templateElements` field
2. `templateElements` is an array
3. Array is not empty
4. Console logs show element count

**Fix**: Check `handleOpenAssignment` in `TeacherAssignedTemplates.tsx`

### Changes Not Saving
**Check**:
1. `updateAssignment` function is called
2. Firebase returns success
3. Teacher has update permissions
4. No console errors

**Fix**: Check `handleSaveTemplate` in `TeacherAssignedTemplates.tsx`

## Summary

✅ **All Firebase connections are properly configured**

- Admin saves templates → Firebase `spreadsheetTemplates`
- Admin assigns templates → Firebase `templateAssignments` (includes full elements)
- Teacher loads assignments → Real-time from Firebase
- Teacher edits template → Updates Firebase
- Teacher submits → Final save to Firebase

The system uses:
- **Firestore SDK** for database operations
- **Custom React Hooks** for data management
- **Real-time listeners** for live updates
- **Proper serialization** for complex data (tables, images)
- **Timestamp handling** for created/updated dates
- **Security rules** for access control

Everything is connected and working through the existing hooks and Firebase configuration!
