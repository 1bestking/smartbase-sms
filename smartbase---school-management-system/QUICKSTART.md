# 🚀 Academic Management System - Quick Start

Get your Academic Management System up and running in 5 minutes!

## ✅ Step 1: Deploy Firebase Configuration (2 minutes)

Open PowerShell in the project directory and run:

```powershell
# Navigate to project
cd C:\Users\DELL\Downloads\smartbase---school-management-system

# Deploy rules and indexes
firebase deploy --only firestore:rules,firestore:indexes
```

**OR** use the deployment script:

```powershell
.\scripts\deploy-firebase-config.ps1
```

## ✅ Step 2: Verify Deployment (1 minute)

1. Open [Firebase Console](https://console.firebase.google.com/)
2. Go to **Firestore Database** → **Indexes**
3. Confirm new indexes are building:
   - ✓ `masterGradeSheetTemplates`
   - ✓ `teacherClassSubjects`
   - ✓ `gradeSheetSubmissions`

## ✅ Step 3: Test the System (2 minutes)

### Quick Test Flow:

1. **As Admin:**
   ```
   - Go to User Management
   - Find a teacher
   - Click "Assign Classes & Subjects"
   - Select Grade 7
   - Check: Mathematics
   - Click "Assign Teacher"
   ```

2. **As Admin (continued):**
   ```
   - Go to Academics
   - Click "Assign Master Grade Sheet Template"
   - Select the teacher
   - Select Grade 7 → Mathematics
   - Click "Assign Template"
   ```

3. **As Teacher:**
   ```
   - Log in as the teacher
   - Go to "Master Grade Sheets" tab
   - See the assigned template
   - Fill in sample grades
   - Click "Submit Grades"
   ```

## 📁 Files You Need to Know

### Created Components:
```
components/dashboard/
├── TeacherAssignmentForm.tsx       ← Admin assigns classes to teachers
├── AssignTemplateForm.tsx          ← Admin assigns templates
└── TeacherAssignedTemplatesView.tsx ← Teacher fills grades

services/
└── academicManagementService.ts     ← All backend logic

hooks/
└── useStudentAutoLink.ts            ← Auto-link students

types/
└── academics.ts                     ← Updated with new types
```

### Updated Configuration:
```
firestore.indexes.json  ← New indexes added
firestore.rules         ← New security rules added
```

## 🔌 Integration Points

### 1. Admin Dashboard
Add this to your `ManageUsers.tsx`:

```tsx
import TeacherAssignmentForm from './TeacherAssignmentForm';

// In teacher row actions:
<button onClick={() => setShowAssignForm(true)}>
  📚 Assign Classes
</button>
```

### 2. Teacher Dashboard
Add this to your `TeacherDashboard.tsx`:

```tsx
import TeacherAssignedTemplatesView from './TeacherAssignedTemplatesView';

// In content area:
{activeTab === 'gradesheets' && (
  <TeacherAssignedTemplatesView
    schoolId={user.schoolId}
    teacherId={user.id}
    teacherName={`${user.firstName} ${user.lastName}`}
  />
)}
```

### 3. Student Creation
Add this to your student creation form:

```tsx
import { useStudentAutoLink } from '../../hooks/useStudentAutoLink';

const { linkStudentToTeacher } = useStudentAutoLink();

// After creating student:
await linkStudentToTeacher(studentId, schoolId, grade);
```

## 🎯 What This Enables

### Admin Can:
- ✅ Assign teachers to multiple classes
- ✅ Assign multiple subjects per class
- ✅ Assign Master Grade Sheet templates
- ✅ Track which teachers teach which subjects
- ✅ View grade submissions from teachers

### Teacher Can:
- ✅ View all assigned classes and subjects
- ✅ See Master Grade Sheet templates
- ✅ Fill grades for students
- ✅ Submit grades to admin
- ✅ Switch between different classes/subjects

### Students:
- ✅ Auto-link to appropriate teachers when created
- ✅ Appear in teacher's grade sheets automatically
- ✅ Ready for grade entry immediately

## ⚡ Common Commands

```powershell
# Deploy everything
firebase deploy --only firestore

# Deploy only rules
firebase deploy --only firestore:rules

# Deploy only indexes
firebase deploy --only firestore:indexes

# Check current project
firebase use

# Switch project
firebase use <project-id>
```

## 🐛 Quick Troubleshooting

**Issue:** "Missing permissions"
```powershell
firebase deploy --only firestore:rules
```

**Issue:** "Query requires an index"
```powershell
firebase deploy --only firestore:indexes
# Wait 5-10 minutes for indexes to build
```

**Issue:** Template not showing
- Check: Teacher has `assignedClasses` array
- Check: Template `assignedTeacherId` matches
- Check: Template `isActive` is true

## 📚 Full Documentation

For detailed guides, see:
- `docs/ACADEMIC_IMPLEMENTATION_README.md` - Complete deployment guide
- `docs/ACADEMIC_INTEGRATION_GUIDE.md` - Integration examples
- `docs/ACADEMIC_DATA_STRUCTURE.md` - Firestore schema

## 🎉 You're Ready!

The Academic Management System is now deployed and ready to use. Start by assigning a teacher to a class, then assign them a template!

Need help? Check the troubleshooting sections in the full documentation.
