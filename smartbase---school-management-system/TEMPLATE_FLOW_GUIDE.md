# Master Grade Sheet Template Flow - Complete Guide

## Overview
This document describes the complete flow for designing, assigning, and using Master Grade Sheet templates in the SmartBase School Management System.

---

## 🎨 **Admin Flow: Design & Assign Templates**

### Step 1: Open Full-Screen Designer
1. Admin navigates to Academics Dashboard
2. Click the **"Design Template"** floating button (bottom-right, purple gradient)
3. Full-screen designer opens with clean interface

### Step 2: Design the Template
The DedicatedDesigner provides:
- **Full-screen canvas** (A4 size: 210mm x 297mm)
- **Template type selector**: Student Sheet or Master Sheet
- **Design tools**:
  - Text elements (with font, size, style, alignment)
  - Shapes (rectangles, circles, lines)
  - Tables (for grade structures)
  - Images (school logo, headers)
- **Back button** to return to dashboard

**Key Features:**
- Real-time preview
- Drag-and-drop positioning
- Precise sizing and styling
- No distractions (no headers/sidebars)

### Step 3: Save the Template
1. Click "Save" in the designer
2. Modal appears: Enter template name (e.g., "Grade 7 Mathematics Final Term")
3. Template saved to **Firebase** (`masterGradeSheetTemplates` collection) with:
   - All design elements preserved
   - Template metadata (name, type, creator, timestamp)
   - School ID and active status

### Step 4: Assign Template to Teachers
1. Navigate to **Templates** tab in Academics
2. Find the saved template in the library
3. Click **"Assign"** button
4. EnhancedAssignTemplateForm opens with:
   - **Step 1**: Select template from library (with preview)
   - **Step 2**: Select teacher (from list with class assignments)
   - **Step 3**: Select specific class (from teacher's assigned classes)
   - **Step 4**: Select subject (from class subjects)

5. Click **"Assign Template"**
6. System creates assignment record in Firebase with:
   ```javascript
   {
     schoolId,
     name: "Master Grade Sheet - [ClassName] [SubjectName]",
     type: "master",
     elements: [...], // Exact copy of template design
     sourceTemplateId,
     assignedTeacherId,
     classId,
     className,
     grade,
     subjectId,
     subjectName,
     academicYear,
     status: "assigned",
     assignedBy: adminId,
     isActive: true
   }
   ```

---

## 👨‍🏫 **Teacher Flow: View & Use Templates**

### Step 1: View Assigned Classes
1. Teacher logs in to dashboard
2. **EnhancedTeacherOverview** displays:
   - Welcome message with teacher name
   - Quick stats (Total Classes, Subjects, Students)
   - List of assigned classes with subjects

### Step 2: Open Grade Sheet for a Subject
1. Teacher clicks on any assigned subject
2. System opens **MasterGradeSheetViewer** modal

### Step 3: View Exact Assigned Template
The MasterGradeSheetViewer:
1. Queries Firebase `masterGradeSheetTemplates` collection:
   ```javascript
   where('schoolId', '==', schoolId)
   where('assignedTeacherId', '==', teacherId)
   where('classId', '==', classId)
   where('subjectName', '==', subjectName)
   where('isActive', '==', true)
   ```

2. Loads the template with **exact design elements**:
   - All text elements (position, font, size, color)
   - All shapes and decorations
   - All tables and structures
   - School branding/logos

3. Renders using **TemplateRenderer** component:
   - Displays on A4 canvas (210mm x 297mm)
   - Read-only template (no editing allowed)
   - Zoom level: 0.8 for better viewing
   - Preserves all formatting and layout

### Step 4: Input Grades for Students
Below the template preview:
- **Grade Input Table** with columns:
  - # (row number)
  - Student Name
  - Student ID
  - Grade (input field)

- Teachers can only:
  ✅ Enter grades in input fields
  ❌ NOT edit template design
  ❌ NOT modify names, rules, or structures

### Step 5: Save Grades
1. Click **"Save Grades"** button
2. System saves to Firebase `gradeSheetSubmissions` collection:
   ```javascript
   {
     schoolId,
     teacherId,
     classId,
     className,
     grade,
     subjectName,
     templateId,
     templateName,
     academicYear,
     submittedData: [
       {
         studentId,
         studentName,
         grades: { grade: "A+" }
       }
     ],
     status: "submitted",
     submittedAt: timestamp
   }
   ```

3. Success toast appears
4. Modal closes automatically after 1.5 seconds

---

## 🔄 **Data Flow Architecture**

### Collections Used

#### 1. `spreadsheetTemplates`
- Stores admin-created template designs
- Used as **library** for assignments
- Fields: name, type, elements, previewImage, schoolId, createdBy

#### 2. `masterGradeSheetTemplates`
- Stores **assigned** templates (teacher-specific)
- Contains exact copy of template elements
- Links: teacher, class, subject, source template
- Fields: All template data + assignment metadata

#### 3. `gradeSheetSubmissions`
- Stores teacher-submitted grades
- References the assigned template
- Contains student grade data
- Used by admin for review and publishing

#### 4. `teacherClassSubjects`
- Junction table for teacher assignments
- Links teachers to classes and subjects
- Used to populate assignment form dropdowns

---

## 🎯 **Key Implementation Details**

### DedicatedDesigner Component
**Location**: `components/dashboard/academics/DedicatedDesigner.tsx`

**Features**:
- Full-screen overlay (z-index: 50)
- Template type switcher (Student/Master)
- Back button to dashboard
- Save modal with name input
- Passes saved elements to parent via callback

**Integration**:
```typescript
// In Academics.tsx
const [showDedicatedDesigner, setShowDedicatedDesigner] = useState(false);

// Render condition
if (showDedicatedDesigner) {
  return (
    <DedicatedDesigner
      onSave={handleSaveMasterTemplate}
      onBack={() => setShowDedicatedDesigner(false)}
    />
  );
}
```

### Template Save Handler
**Location**: `components/dashboard/Academics.tsx`

```typescript
const handleSaveMasterTemplate = async (name, type, elements) => {
  const templatesRef = collection(db, 'masterGradeSheetTemplates');
  await addDoc(templatesRef, {
    schoolId,
    name,
    type,
    elements, // Complete canvas element array
    createdBy: userId,
    createdByName: userName,
    isActive: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};
```

### Template Assignment
**Location**: `components/dashboard/EnhancedAssignTemplateForm.tsx`

- Loads templates from `spreadsheetTemplates`
- Loads teachers from `users` + `teacherClassSubjects`
- Creates assignment in `masterGradeSheetTemplates`
- Copies all `elements` from source template

### Template Rendering
**Location**: `components/dashboard/TemplateRenderer.tsx`

Supports rendering:
- **Text**: with all formatting (font, size, weight, color, alignment)
- **Rectangle**: with fill, stroke, border radius
- **Circle**: with fill and stroke
- **Line**: with angle calculation
- **Image**: with src and alt text
- **Table**: with data array and styling

**Properties**:
- `elements`: Array of canvas elements to render
- `zoom`: Scale factor (default: 1)
- `readOnly`: Disable interactions (default: true)

---

## ✅ **Testing Checklist**

### Admin Tests
- [ ] Open full-screen designer from dashboard
- [ ] Design template with text, shapes, tables
- [ ] Save template with descriptive name
- [ ] Template appears in Templates library
- [ ] Open assign form from template
- [ ] Select teacher, class, and subject
- [ ] Successfully assign template
- [ ] Verify assignment in Firebase console

### Teacher Tests
- [ ] Teacher sees assigned classes on dashboard
- [ ] Click on assigned subject
- [ ] MasterGradeSheetViewer opens
- [ ] Template displays exact admin design
- [ ] All elements positioned correctly
- [ ] Cannot edit template design
- [ ] Student list loads correctly
- [ ] Can input grades for each student
- [ ] Save grades successfully
- [ ] Submission appears in Firebase

### Data Verification
- [ ] Check `masterGradeSheetTemplates` collection
- [ ] Verify `elements` array is complete
- [ ] Check assignment metadata (teacher, class, subject)
- [ ] Verify `gradeSheetSubmissions` has correct structure
- [ ] Ensure referential integrity across collections

---

## 🐛 **Common Issues & Solutions**

### Issue: Template appears empty in viewer
**Solution**: Check that `elements` array was saved correctly in Firebase. Verify TemplateRenderer receives non-empty elements prop.

### Issue: Teacher can't see assigned template
**Solution**: 
1. Verify assignment exists in `masterGradeSheetTemplates`
2. Check query filters match exactly (schoolId, teacherId, classId, subjectName)
3. Ensure `isActive` is `true`

### Issue: Grade inputs not saving
**Solution**: Check that student data is populated, and Firebase permissions allow writes to `gradeSheetSubmissions` collection.

### Issue: Designer not opening
**Solution**: Verify `showDedicatedDesigner` state toggles correctly, and component imports are valid.

---

## 📊 **Firebase Security Rules**

Ensure these rules are set:

```javascript
// masterGradeSheetTemplates
match /masterGradeSheetTemplates/{templateId} {
  allow read: if request.auth != null && 
    resource.data.schoolId == request.auth.token.schoolId;
  allow write: if request.auth != null && 
    request.auth.token.role == 'admin' &&
    request.resource.data.schoolId == request.auth.token.schoolId;
}

// gradeSheetSubmissions
match /gradeSheetSubmissions/{submissionId} {
  allow read: if request.auth != null && 
    resource.data.schoolId == request.auth.token.schoolId;
  allow create: if request.auth != null && 
    request.auth.token.role == 'teacher' &&
    request.resource.data.schoolId == request.auth.token.schoolId &&
    request.resource.data.teacherId == request.auth.uid;
}
```

---

## 🚀 **Next Steps & Enhancements**

### Potential Improvements
1. **Template Versioning**: Track template revisions over time
2. **Bulk Assignment**: Assign one template to multiple teachers at once
3. **Template Preview**: Show live preview before assigning
4. **Grade Validation**: Add min/max grade rules, letter grades vs. percentages
5. **Print Functionality**: Export filled grade sheets as PDF
6. **Analytics**: Track template usage, completion rates
7. **Duplicate Detection**: Warn if assignment already exists before saving

---

## 📝 **Summary**

The complete flow ensures:
✅ Admins design templates with full creative control
✅ Templates are saved with all design elements intact
✅ Assignments create exact copies linked to teachers
✅ Teachers see the exact template the admin designed
✅ Teachers can only input grades, not edit templates
✅ All data is properly structured in Firebase
✅ The system maintains referential integrity

**Result**: A seamless, professional grade sheet management system where design and data entry are properly separated, ensuring consistency and control.
