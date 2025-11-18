# 📄 Grade Sheet Canvas System - Implementation Guide

## 🎯 Overview

A **complete Firebase-powered Grade Sheet & Master Grade Sheet Editor Canvas system** built with React + Fabric.js that provides school admins with full control over template customization and assignment to teachers and classes.

---

## ✅ What's Been Built

### 1. **Core Components**

#### Admin Components (`src/components/admin/`)
- ✅ **GradeSheetCanvasEditor.jsx** - Full canvas editor for creating grade sheet templates
- ✅ **MasterGradeSheetEditor.jsx** - Interface for assigning templates to teachers/classes
- ✅ **AdminDashboard.jsx** - Main admin dashboard with tab navigation

#### Teacher Components (`src/components/teacher/`)
- ✅ **TeacherMasterGradeSheets.tsx** - Interface for teachers to view and fill assigned grade sheets

### 2. **Firebase Collections**

#### `gradeSheetTemplates`
```javascript
{
  templateId: {
    name: "Template Name",
    type: "GradeSheet",
    canvasData: "{...Fabric.js JSON...}",
    createdBy: "adminUID",
    schoolId: "schoolID",
    dimensions: { width: 794, height: 1123 },
    thumbnail: "https://...",
    createdAt: "ISO timestamp",
    updatedAt: "ISO timestamp"
  }
}
```

#### `masterGradeSheets`
```javascript
{
  masterSheetId: {
    templateId: "templateId",
    name: "Sheet Name",
    assignedToTeacher: "teacherUID",
    assignedToTeacherName: "Teacher Name",
    assignedClass: "Class Name",
    assignedClassId: "classId",
    assignedSubject: "Subject Name",
    assignedSubjectId: "subjectId",
    schoolId: "schoolID",
    status: "active | submitted | locked",
    canvasData: "{...Fabric.js JSON...}",
    studentGrades: { ... },
    createdAt: "ISO timestamp",
    updatedAt: "ISO timestamp",
    submittedAt: "ISO timestamp | null",
    lockedAt: "ISO timestamp | null"
  }
}
```

### 3. **Features Implemented**

#### Admin Features (Grade Sheet Editor)
- ✅ Canvas-based template editor (A4 size: 794x1123px)
- ✅ Add/edit text boxes with font customization
- ✅ Add headings with custom styling
- ✅ Create tables for grades (5 columns x 6 rows)
- ✅ Add rectangles for borders and sections
- ✅ Upload images/logos
- ✅ Delete selected objects
- ✅ Export templates as PNG
- ✅ Save templates to Firebase with thumbnails
- ✅ Load existing templates from Firebase
- ✅ Delete templates
- ✅ Clear canvas
- ✅ Template library with thumbnails

#### Admin Features (Master Grade Sheet)
- ✅ Select from saved templates
- ✅ Preview templates on canvas
- ✅ Assign templates to specific:
  - Teachers
  - Classes
  - Subjects
- ✅ View all assigned master sheets
- ✅ Track assignment status

#### Teacher Features
- ✅ View all assigned master grade sheets
- ✅ Filter sheets by status (active, submitted, locked)
- ✅ Enter grades for students in assigned class
- ✅ Input:
  - Max Marks
  - Obtained Marks
  - Grade (A, B, C, etc.)
  - Remarks
- ✅ Save progress (auto-sync to Firebase)
- ✅ Submit to admin (locks editing)
- ✅ View-only mode for submitted/locked sheets

---

## 🛠️ Tech Stack

- **Frontend**: React + TypeScript/JavaScript
- **Canvas**: Fabric.js (v5.x)
- **Backend/Database**: Firebase Firestore
- **Storage**: Firebase Storage (for thumbnails)
- **Auth**: Firebase Authentication
- **Styling**: Tailwind CSS

---

## 📁 Project Structure

```
src/
├── components/
│   ├── admin/
│   │   ├── AdminDashboard.jsx          # Main admin dashboard
│   │   ├── GradeSheetCanvasEditor.jsx  # Grade sheet template editor
│   │   └── MasterGradeSheetEditor.jsx  # Master grade sheet assignments
│   └── teacher/
│       ├── TeacherDashboard.tsx         # Main teacher dashboard
│       └── TeacherMasterGradeSheets.tsx # Teacher grade sheet interface
├── contexts/
│   └── AuthContext.js                   # Authentication context
└── firebase.js                          # Firebase configuration
```

---

## 🚀 Getting Started

### 1. Install Dependencies

```bash
npm install fabric
```

### 2. Firebase Setup

Ensure your Firebase configuration in `src/firebase.js` includes:
- Firestore database
- Firebase Storage
- Firebase Authentication

### 3. Firestore Security Rules

Update your `firestore.rules`:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Grade Sheet Templates - Admin only
    match /gradeSheetTemplates/{templateId} {
      allow read: if request.auth != null && 
                     (request.auth.token.role == 'admin' || 
                      request.auth.token.role == 'teacher');
      allow write: if request.auth != null && 
                      request.auth.token.role == 'admin' &&
                      request.resource.data.schoolId == request.auth.token.schoolId;
    }
    
    // Master Grade Sheets - Admin and assigned teacher
    match /masterGradeSheets/{sheetId} {
      allow read: if request.auth != null && 
                     (request.auth.token.role == 'admin' ||
                      resource.data.assignedToTeacher == request.auth.uid);
      allow create: if request.auth != null && 
                       request.auth.token.role == 'admin' &&
                       request.resource.data.schoolId == request.auth.token.schoolId;
      allow update: if request.auth != null && 
                       (request.auth.token.role == 'admin' ||
                        (resource.data.assignedToTeacher == request.auth.uid && 
                         resource.data.status != 'locked'));
      allow delete: if request.auth != null && 
                       request.auth.token.role == 'admin';
    }
  }
}
```

### 4. Storage Rules

Update your `storage.rules`:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /gradeSheetTemplates/{templateId}_thumb.png {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
                      request.auth.token.role == 'admin';
    }
  }
}
```

---

## 📖 How to Use

### For Admins

#### Step 1: Create Grade Sheet Template
1. Navigate to **Admin Dashboard**
2. Click **"📄 Grade Sheet Editor"** tab
3. Use the tools to design your template:
   - Add heading for school name
   - Add text boxes for student info
   - Add table for grades
   - Upload school logo
   - Add rectangles for borders
4. Click **"💾 Save Template"**
5. Enter a template name
6. Template saved to Firebase!

#### Step 2: Assign to Teachers
1. Navigate to **"📋 Master Grade Sheet"** tab
2. Select a saved template from the left panel
3. Preview appears in the center
4. Click **"✅ Assign to Teacher"**
5. Fill in the form:
   - Master Sheet Name
   - Select Teacher
   - Select Class
   - Select Subject
6. Click **"✅ Assign"**
7. Teacher will now see this sheet in their dashboard!

#### View Assigned Sheets
- Right panel shows all assigned master grade sheets
- See teacher name, class, subject, and status

### For Teachers

#### Step 1: Access Your Sheets
1. Navigate to **Teacher Dashboard**
2. Click **"📊 My Grade Sheets"** tab
3. See all sheets assigned to you

#### Step 2: Enter Grades
1. Click **"📝 Enter Grades"** on an active sheet
2. Table displays all students in the class
3. For each student, enter:
   - Max Marks (e.g., 100)
   - Obtained Marks (e.g., 85)
   - Grade (e.g., A)
   - Remarks (e.g., "Excellent work")
4. Click **"💾 Save Progress"** to save
5. Continue editing anytime

#### Step 3: Submit to Admin
1. Once all grades are entered
2. Click **"✅ Submit to Admin"**
3. Confirmation dialog appears
4. Sheet status changes to "submitted"
5. You can no longer edit (view-only mode)

#### Status Indicators
- 🟢 **ACTIVE** - Can edit grades
- 🔵 **SUBMITTED** - View only, awaiting admin review
- ⚫ **LOCKED** - Final, admin has locked the sheet

---

## 🎨 Canvas Editor Tools

### Add Elements
- **📝 Add Heading** - Large bold heading (24px, centered)
- **✏️ Add Text** - Regular text box (16px, editable)
- **📊 Add Table** - 5-column grade table with headers
- **⬜ Add Rectangle** - Border or section boxes
- **🖼️ Upload Image** - School logos, watermarks

### Text Formatting
When a text object is selected:
- **Font Size** - Number input (e.g., 16, 24, 32)
- **Font Family** - Arial, Times New Roman, Courier New, Georgia, Verdana
- **Text Color** - Color picker

### Actions
- **🗑️ Delete Selected** - Remove selected object
- **💾 Export as PNG** - Download template as image
- **🗑️ Clear Canvas** - Start over

---

## 🔄 Data Flow

1. **Admin creates template** → Saved to `gradeSheetTemplates` collection
2. **Admin assigns to teacher** → Creates entry in `masterGradeSheets` collection
3. **Teacher accesses** → Query `masterGradeSheets` where `assignedToTeacher == teacherUID`
4. **Teacher enters grades** → Updates `studentGrades` field in document
5. **Teacher saves progress** → Real-time sync to Firestore
6. **Teacher submits** → Sets `status: "submitted"` and `submittedAt` timestamp
7. **Admin reviews** → Can lock by setting `status: "locked"`

---

## 🧪 Testing Checklist

### Admin Tests
- [ ] Create a new grade sheet template
- [ ] Add heading, text, table, and logo
- [ ] Save template to Firebase
- [ ] Load existing template
- [ ] Edit and re-save template
- [ ] Delete template
- [ ] Export template as PNG
- [ ] Assign template to teacher
- [ ] View all assigned sheets

### Teacher Tests
- [ ] View assigned master grade sheets
- [ ] Open a grade sheet
- [ ] See all students in the class
- [ ] Enter grades for students
- [ ] Save progress
- [ ] Reload and verify grades persist
- [ ] Submit to admin
- [ ] Verify sheet becomes read-only
- [ ] View submitted sheet (read-only mode)

### Integration Tests
- [ ] Admin assigns → Teacher receives
- [ ] Teacher submits → Status updates
- [ ] Multiple teachers with different sheets
- [ ] Multiple classes per teacher
- [ ] Firebase sync is real-time

---

## 🐛 Troubleshooting

### Issue: Template not loading
- **Solution**: Check browser console for errors
- Verify Firestore read permissions
- Ensure `canvasData` is valid JSON

### Issue: Cannot save grades
- **Solution**: Check Firebase Authentication
- Verify teacher is assigned to the sheet
- Check sheet status (must be "active")

### Issue: Image upload not working
- **Solution**: Check Firebase Storage permissions
- Verify file size (keep under 5MB)
- Ensure correct MIME type (image/png, image/jpeg)

### Issue: Fabric.js canvas not rendering
- **Solution**: Check that Fabric.js is installed
- Verify canvas element ID matches
- Check for CSS conflicts (z-index, positioning)

---

## 📚 Additional Documentation

See also:
- `FIREBASE_GRADESHEET_SCHEMA.md` - Detailed Firebase structure
- `SIMPLE_GRADE_SHEET_EDITOR_GUIDE.md` - Alternative simple editor

---

## 🎯 Future Enhancements

Potential features to add:
- [ ] PDF export of filled grade sheets
- [ ] Batch grade import from Excel
- [ ] Grade sheet templates marketplace
- [ ] Custom column configuration
- [ ] Multi-term support
- [ ] Grade calculation formulas
- [ ] Parent view of grade sheets
- [ ] Digital signatures
- [ ] Print-ready formatting
- [ ] QR code for verification

---

## 🤝 Support

For issues or questions:
1. Check this README
2. Review Firebase console logs
3. Check browser console for errors
4. Verify Firebase rules and permissions

---

## ✨ Summary

You now have a complete grade sheet management system with:
- ✅ Canvas-based template editor
- ✅ Firebase-powered storage and sync
- ✅ Admin assignment workflow
- ✅ Teacher grade entry interface
- ✅ Status tracking (active/submitted/locked)
- ✅ Real-time updates
- ✅ Responsive design
- ✅ Role-based access control

**Deploy and test!** 🚀
