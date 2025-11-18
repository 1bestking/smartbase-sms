# Template Assignment Workflow - Complete Guide

## Overview
This document describes the complete workflow for the Master Grade Sheet Template Assignment system, from admin creation to teacher submission and final approval/publication.

## System Architecture

### New Collections
1. **gradeSheetTemplates**: Stores grade sheet templates created by admins
2. **templateAssignments**: Tracks template assignments to teachers
3. **gradeSubmissions**: Teacher-submitted completed grade sheets (already exists)
4. **publishedGradeSheets**: Final published grade sheets (already exists)

### New Components
1. **TemplateManagement** (`components/dashboard/academics/TemplateManagement.tsx`)
   - Admin interface for creating templates and assigning to teachers
   
2. **TeacherAssignedTemplates** (`components/dashboard/TeacherAssignedTemplates.tsx`)
   - Teacher interface for viewing assigned templates and filling grades

### New Hooks
1. **useGradeSheetTemplates** (`hooks/useGradeSheetTemplates.ts`)
   - Manages templates and assignments with Firestore
   - Provides CRUD operations for both templates and assignments

## Complete Workflow

### Step 1: Admin Creates a Template

**Location**: Admin Dashboard → Academics → Template Management

**Process**:
1. Admin clicks "Create Template" button
2. Admin fills template form:
   - Template Name (e.g., "Mathematics First Term 2024")
   - Type: Master Sheet or Student Sheet
   - Description (optional)
   - Academic Year (e.g., "2024/2025")
   - Grade Columns:
     - Column Name (e.g., "Midterm Exam")
     - Weight % (e.g., 30)
     - Max Value (e.g., 100)
     - Min Value (e.g., 0)
3. Admin can add multiple columns by clicking "+ Add Column"
4. Admin submits the form
5. Template is saved to Firestore `gradeSheetTemplates` collection
6. Template appears in "Templates" tab

**Firestore Document Created**:
```javascript
// Collection: gradeSheetTemplates
{
  id: "template-abc123",
  schoolId: "school-1",
  name: "Mathematics First Term 2024",
  type: "master",
  description: "First term mathematics grades",
  academicYear: "2024/2025",
  columns: [
    {
      id: "col-1",
      name: "Midterm Exam",
      weight: 30,
      maxValue: 100,
      minValue: 0,
      isAutoCalculated: false
    },
    {
      id: "col-2",
      name: "Final Exam",
      weight: 50,
      maxValue: 100,
      minValue: 0,
      isAutoCalculated: false
    },
    // ... more columns
  ],
  createdBy: "admin-uid",
  createdByName: "John Admin",
  createdAt: "2025-01-15T10:00:00Z",
  isActive: true
}
```

### Step 2: Admin Assigns Template to Teacher

**Location**: Admin Dashboard → Academics → Template Management

**Process**:
1. Admin clicks "Assign to Teacher" button (or "Assign" on a template card)
2. Admin fills assignment form:
   - Select Template (dropdown of active templates)
   - Select Teacher (dropdown of teachers in school)
   - Class (e.g., "10A")
   - Subject (e.g., "Mathematics")
   - Academic Term (First Term, Second Term, Third Term)
   - Due Date (optional)
3. Admin submits the form
4. Assignment is saved to Firestore `templateAssignments` collection
5. Assignment appears in "Assignments" tab
6. Teacher receives the assignment (visible in their dashboard)

**Firestore Document Created**:
```javascript
// Collection: templateAssignments
{
  id: "assignment-xyz789",
  schoolId: "school-1",
  templateId: "template-abc123",
  templateName: "Mathematics First Term 2024",
  teacherId: "teacher-uid-1",
  teacherName: "Jane Teacher",
  classId: "10A",
  className: "Class 10A",
  subject: "Mathematics",
  academicYear: "2024/2025",
  academicTerm: "First Term",
  dueDate: "2025-02-15",
  status: "assigned", // assigned → in_progress → submitted → completed
  assignedBy: "admin-uid",
  assignedByName: "John Admin",
  assignedAt: "2025-01-15T11:00:00Z"
}
```

### Step 3: Teacher Views Assigned Templates

**Location**: Teacher Dashboard → Academics → Master Grade Sheets

**Process**:
1. Teacher navigates to Academics section
2. Teacher sees "My Assigned Templates" page
3. Page shows two sections:
   - **Active Assignments**: Templates assigned or in progress
   - **Completed Assignments**: Templates already submitted
4. Each assignment card shows:
   - Template name
   - Subject and class
   - Academic term and year
   - Due date (if set)
   - Status badge (New / In Progress)
   - "Start Working" or "Continue Working" button

**Real-time Updates**:
- Assignments load from Firestore in real-time
- Any new assignments from admin appear immediately
- Status updates reflect instantly

### Step 4: Teacher Opens and Fills Grade Sheet

**Location**: Teacher Dashboard → Academics → Master Grade Sheets → [Assignment Card]

**Process**:
1. Teacher clicks "Start Working" on an assignment
2. System loads:
   - Template structure (columns defined by admin)
   - Students from the assigned class
   - Empty grade sheet ready for input
3. Assignment status auto-updates to "in_progress"
4. Teacher sees Excel-like grade sheet with:
   - Student names and IDs (from class roster)
   - Grade columns (from template)
   - Auto-calculated columns (Total, Average, Letter Grade)
5. Teacher enters grades for each student in each column
6. Grade sheet auto-saves to localStorage every 30 seconds (draft)
7. Teacher can:
   - Enter grades directly into cells
   - See validation (min/max values)
   - View completion percentage
   - See class statistics (class average, etc.)
8. Teacher clicks "Save Draft" to save progress manually
9. Teacher clicks "Submit to Admin" when complete

**Grade Sheet Structure**:
```javascript
// In-memory GradeSheet object
{
  id: "assignment-xyz789",
  classId: "10A",
  className: "Class 10A",
  subject: "Mathematics",
  teacherId: "teacher-uid-1",
  teacherName: "Jane Teacher",
  period: "First Term",
  academicYear: "2024/2025",
  status: "draft",
  template: {
    id: "template-abc123",
    name: "Mathematics First Term 2024",
    columns: [...] // columns from template
  },
  students: [
    {
      studentId: "student-1",
      studentName: "Alice Johnson",
      "col-1": 85,  // Midterm Exam
      "col-2": 90,  // Final Exam
      // ... more columns
    },
    // ... more students
  ],
  lastModified: "2025-01-16T14:30:00Z"
}
```

### Step 5: Teacher Submits Grade Sheet

**Location**: In the grade sheet editor

**Process**:
1. Teacher reviews grades for completeness
2. System shows completion percentage
3. If incomplete, teacher gets warning but can still submit
4. Teacher clicks "Submit to Admin"
5. System:
   - Saves final draft to localStorage
   - Creates `gradeSubmissions` document in Firestore
   - Updates `templateAssignments` status to "submitted"
   - Clears localStorage draft
6. Teacher sees success toast notification
7. Teacher returns to assignments list
8. Assignment now appears in "Completed Assignments" section

**Firestore Documents Created/Updated**:
```javascript
// Collection: gradeSubmissions
{
  id: "submission-def456",
  schoolId: "school-1",
  classId: "10A",
  className: "Class 10A",
  academicYear: "2024/2025",
  subject: "Mathematics",
  templateId: "template-abc123",
  instructorId: "teacher-uid-1",
  instructorName: "Jane Teacher",
  status: "submitted",
  submittedData: [
    {
      studentId: "student-1",
      studentName: "Alice Johnson",
      grades: {
        "Midterm Exam": [85],
        "Final Exam": [90],
        // ... more grades
      }
    },
    // ... more students
  ],
  submittedAt: "2025-01-16T15:00:00Z"
}

// Collection: templateAssignments (updated)
{
  id: "assignment-xyz789",
  // ... existing fields
  status: "submitted", // Changed from "in_progress"
  updatedAt: "2025-01-16T15:00:00Z"
}
```

### Step 6: Admin Reviews Submission

**Location**: Admin Dashboard → Academics → Grade Submission

**Process**:
1. Admin sees all submissions with status "submitted"
2. Real-time updates show new submissions immediately
3. For each submission, admin sees:
   - Template name
   - Teacher name
   - Class and subject
   - Submission date/time
   - Status badge
4. Admin can:
   - **Preview**: View the filled grade sheet
   - **Approve**: Confirm the submission (status → "confirmed")
   - **Reject**: Send back to teacher (status → "rejected")
5. Admin clicks "Approve" button
6. Submission status updates to "confirmed"
7. Teacher sees "Approved" status in their completed assignments

**After Approval**:
```javascript
// Collection: gradeSubmissions (updated)
{
  id: "submission-def456",
  // ... existing fields
  status: "confirmed", // Changed from "submitted"
  updatedAt: "2025-01-17T09:00:00Z"
}
```

### Step 7: Admin Publishes Grades

**Location**: Admin Dashboard → Academics → Collate & Publish

**Process**:
1. Admin selects:
   - Academic Year (e.g., "2024/2025")
   - Class (e.g., "Class 10A")
2. System shows all subjects for that class/year
3. System displays submission status for each subject:
   - ❌ Pending Submission (no submission yet)
   - 🟠 Submitted (awaiting confirmation)
   - ✅ Confirmed (ready to publish)
4. Admin can only publish when ALL subjects are confirmed
5. Admin clicks "Collate & Publish All"
6. System:
   - Fetches all confirmed submissions for that class/year
   - For each student in the class:
     - Collates grades from all subjects
     - Generates unique verification code
     - Creates publishedGradeSheet document
   - Updates all submissions to status "published"
7. Admin sees success message with count of students

**Firestore Documents Created**:
```javascript
// Collection: publishedGradeSheets (one per student)
{
  id: "published-ghi789",
  schoolId: "school-1",
  studentId: "student-1",
  studentName: "Alice Johnson",
  classId: "10A",
  className: "Class 10A",
  academicYear: "2024/2025",
  title: "Class 10A - 2024/2025 Grade Sheet",
  sheetData: {
    "Mathematics": {
      "Midterm Exam": [85],
      "Final Exam": [90]
    },
    "English": {
      "Midterm Exam": [88],
      "Final Exam": [92]
    },
    // ... more subjects
  },
  verificationCode: "A7B9C2D5",
  publishedAt: "2025-01-17T10:00:00Z"
}
```

### Step 8: Public Verification (Optional)

**Location**: Public URL (no login required)

**Process**:
1. Student/Parent accesses public verification page
2. Enters verification code (e.g., "A7B9C2D5")
3. System queries Firestore for matching published grade sheet
4. Grade sheet displays with all subjects and grades
5. Can be printed or saved as PDF

## Status Flow Summary

### Template Assignment Status Flow
```
assigned (Admin assigns to teacher)
   ↓
in_progress (Teacher opens template)
   ↓
submitted (Teacher submits completed sheet)
   ↓
completed (Admin approves)
```

### Grade Submission Status Flow
```
submitted (Teacher submits)
   ↓
confirmed (Admin approves) OR rejected (Admin rejects)
   ↓
published (Admin publishes entire class)
```

## User Roles and Permissions

### Admin Can:
- ✅ Create grade sheet templates
- ✅ Edit/delete templates
- ✅ Assign templates to teachers
- ✅ View all template assignments
- ✅ Review grade submissions
- ✅ Approve/reject submissions
- ✅ Publish collated grades
- ✅ View all published grade sheets

### Teacher Can:
- ✅ View templates assigned to them
- ✅ Open and fill assigned templates
- ✅ Save drafts locally
- ✅ Submit completed grade sheets
- ✅ View submission status
- ❌ Cannot create or assign templates
- ❌ Cannot approve their own submissions
- ❌ Cannot publish grades

### Student/Parent Can:
- ✅ View their own published grade sheets (when logged in)
- ✅ Verify grades using verification code (public access)
- ❌ Cannot see submissions in progress
- ❌ Cannot see other students' grades

## Key Features

### For Admins
1. **Template Library**: Reusable templates for different subjects/terms
2. **Bulk Assignment**: Assign same template to multiple teachers
3. **Real-time Tracking**: See which teachers have submitted
4. **Quality Control**: Review before publishing
5. **Audit Trail**: Complete history of who did what and when

### For Teachers
6. **Clear Assignments**: See exactly what needs to be done
7. **Auto-save**: Never lose work
8. **Validation**: Catch errors before submission
9. **Progress Tracking**: See completion percentage
10. **Status Updates**: Know when approved/rejected

### For Students/Parents
11. **Easy Access**: Simple verification code system
12. **Secure**: Unique codes per student
13. **Complete View**: All subjects in one place
14. **Printable**: Can save or print grade sheets

## Technical Implementation

### Collections Schema

#### gradeSheetTemplates
```typescript
{
  id: string
  schoolId: string
  name: string
  type: 'student' | 'master'
  description?: string
  academicYear: string
  columns: GradeColumn[]
  createdBy: string
  createdByName?: string
  createdAt: Timestamp
  updatedAt?: Timestamp
  isActive: boolean
}
```

#### templateAssignments
```typescript
{
  id: string
  schoolId: string
  templateId: string
  templateName?: string
  teacherId: string
  teacherName?: string
  classId: string
  className?: string
  subject: string
  academicYear: string
  academicTerm: string
  dueDate?: Timestamp
  status: 'assigned' | 'in_progress' | 'submitted' | 'completed'
  assignedBy: string
  assignedByName?: string
  assignedAt: Timestamp
  updatedAt?: Timestamp
}
```

### Required Firestore Indexes

#### Index 1: gradeSheetTemplates by school and status
- Collection: `gradeSheetTemplates`
- Fields:
  - `schoolId` (Ascending)
  - `isActive` (Ascending)
  - `createdAt` (Descending)

#### Index 2: templateAssignments by teacher
- Collection: `templateAssignments`
- Fields:
  - `schoolId` (Ascending)
  - `teacherId` (Ascending)
  - `status` (Ascending)
  - `assignedAt` (Descending)

#### Index 3: templateAssignments by school and status
- Collection: `templateAssignments`
- Fields:
  - `schoolId` (Ascending)
  - `status` (Ascending)
  - `assignedAt` (Descending)

### Firestore Security Rules

```javascript
// Grade Sheet Templates
match /gradeSheetTemplates/{templateId} {
  // Only admins can create templates
  allow create: if request.auth != null
    && request.auth.token.role == 'admin'
    && request.resource.data.schoolId == request.auth.token.schoolId;
  
  // Admins and teachers can read templates for their school
  allow read: if request.auth != null
    && resource.data.schoolId == request.auth.token.schoolId
    && (request.auth.token.role == 'admin' || request.auth.token.role == 'teacher');
  
  // Only admins can update/delete templates
  allow update, delete: if request.auth != null
    && request.auth.token.role == 'admin'
    && resource.data.schoolId == request.auth.token.schoolId;
}

// Template Assignments
match /templateAssignments/{assignmentId} {
  // Only admins can create assignments
  allow create: if request.auth != null
    && request.auth.token.role == 'admin'
    && request.resource.data.schoolId == request.auth.token.schoolId;
  
  // Teachers can read their own assignments, admins can read all
  allow read: if request.auth != null
    && resource.data.schoolId == request.auth.token.schoolId
    && (request.auth.token.role == 'admin' 
      || (request.auth.token.role == 'teacher' && resource.data.teacherId == request.auth.uid));
  
  // Teachers can update their own assignments (status changes)
  // Admins can update any assignment
  allow update: if request.auth != null
    && resource.data.schoolId == request.auth.token.schoolId
    && (request.auth.token.role == 'admin'
      || (request.auth.token.role == 'teacher' && resource.data.teacherId == request.auth.uid));
  
  // Only admins can delete assignments
  allow delete: if request.auth != null
    && request.auth.token.role == 'admin'
    && resource.data.schoolId == request.auth.token.schoolId;
}
```

## Testing Checklist

Before deploying to production, test the following workflow:

- [ ] Admin can create a new template with multiple columns
- [ ] Created template appears in template library
- [ ] Admin can assign template to a specific teacher
- [ ] Teacher sees the assigned template in their dashboard
- [ ] Teacher can open the assignment
- [ ] Assignment status updates to "in_progress"
- [ ] Grade sheet loads with correct students from the class
- [ ] Grade sheet has correct columns from the template
- [ ] Teacher can enter grades in all cells
- [ ] Validation works (min/max values)
- [ ] Auto-save works (check localStorage)
- [ ] Teacher can save draft manually
- [ ] Completion percentage shows correctly
- [ ] Class statistics calculate correctly
- [ ] Teacher can submit completed sheet
- [ ] Submission appears in admin's "Grade Submission" page
- [ ] Admin can preview the submission
- [ ] Admin can approve the submission
- [ ] Approval updates submission status to "confirmed"
- [ ] Teacher sees "Approved" status in completed assignments
- [ ] Admin can navigate to "Collate & Publish"
- [ ] Admin selects class and academic year
- [ ] System shows all subject statuses
- [ ] Admin can publish when all subjects are confirmed
- [ ] Published grade sheets are created for all students
- [ ] Each student has a unique verification code
- [ ] Public verification works with the code

## Files Created/Modified

### New Files Created
1. `hooks/useGradeSheetTemplates.ts` (382 lines)
2. `components/dashboard/academics/TemplateManagement.tsx` (616 lines)
3. `components/dashboard/TeacherAssignedTemplates.tsx` (314 lines)
4. `TEMPLATE_ASSIGNMENT_WORKFLOW.md` (this file)

### Files Modified
1. `components/dashboard/academics/SideNav.tsx` - Added Template Management view
2. `components/dashboard/Academics.tsx` - Wired Template Management component
3. `components/dashboard/TeacherAcademics.tsx` - Uses TeacherAssignedTemplates
4. `components/dashboard/TeacherMasterGradeSheet.tsx` - Already updated to use Firestore

## Next Steps

1. **Deploy Firestore Security Rules** - Add the rules above to your `firestore.rules` file
2. **Create Firestore Indexes** - Add the 3 composite indexes listed above
3. **Test End-to-End** - Follow the testing checklist
4. **Train Users** - Show admins and teachers how to use the new system
5. **Monitor Usage** - Watch Firestore quotas and costs

## Support

For issues or questions:
- Check Firestore console for data structure
- Review component code for logic
- Check browser console for errors
- Verify user roles and school assignments
- Ensure Firebase connection is active

## Conclusion

The Template Assignment system is now complete and ready for testing. The workflow provides a structured approach to grade sheet management with clear separation of responsibilities between admins and teachers, real-time updates, and complete audit trails.
