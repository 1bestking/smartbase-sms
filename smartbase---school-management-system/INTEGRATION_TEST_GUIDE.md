# 🧪 Teacher Master Grade Sheet - Integration Test Guide

## Overview
This guide walks through testing the complete Teacher Master Grade Sheet flow from teacher input to admin approval and grade extraction.

---

## ✅ Prerequisites

Before testing, ensure:
- ✅ `TeacherMasterGradeSheet.tsx` is in `components/dashboard/`
- ✅ `gradeSheetExtractor.ts` is in `utils/`
- ✅ `gradeSheetTypes.ts` is in `types/`
- ✅ `gradeCalculations.ts` is in `utils/`
- ✅ `teacherGradeSheetData.ts` is in `components/data/`
- ✅ `TeacherDashboard.tsx` includes "Master Grade Sheet" tab
- ✅ `MasterGradeSheetManager.tsx` imports extraction functions

---

## 🔍 Test Scenarios

### **Scenario 1: Teacher Opens Master Grade Sheet**

**Steps:**
1. Log in as Teacher (e.g., `teacher-001`)
2. Navigate to Teacher Dashboard
3. Click "Master Grade Sheet" tab
4. Verify the Excel-like interface appears

**Expected Results:**
- ✅ Grade sheet loads with Mathematics - Class 10A
- ✅ Shows 5 students: Alice, Bob, Charlie, Diana, Edward
- ✅ Shows 5 columns: Assignment 1, Quiz 1, Test 1, Project, Final Exam
- ✅ Pre-filled mock grades appear in cells
- ✅ Formula bar displays: `(Assignment 1 × 10%) + (Quiz 1 × 10%) + (Test 1 × 30%) + (Project × 15%) + (Final Exam × 35%)`
- ✅ Total weight shows: 100%
- ✅ Status shows: DRAFT

**Screenshot Location:** `tests/screenshots/teacher-grade-sheet-open.png`

---

### **Scenario 2: Teacher Edits Grades**

**Steps:**
1. Click on a grade cell (e.g., Alice's Assignment 1)
2. Change value from `9` to `10`
3. Press Tab to move to next cell
4. Observe real-time calculations

**Expected Results:**
- ✅ Cell accepts numeric input only
- ✅ Total column recalculates automatically
- ✅ Average column recalculates automatically
- ✅ Letter grade updates (if threshold crossed)
- ✅ Class average updates at top
- ✅ "Unsaved changes" indicator appears
- ✅ Auto-save triggers after 30 seconds

**Screenshot Location:** `tests/screenshots/teacher-grade-edit.png`

---

### **Scenario 3: Grade Validation**

**Steps:**
1. Try entering invalid grades:
   - Enter `-5` in Assignment 1 (min is 0)
   - Enter `20` in Assignment 1 (max is 10)
   - Enter `abc` in any cell
2. Observe validation behavior

**Expected Results:**
- ✅ Negative numbers are rejected
- ✅ Values exceeding max are rejected
- ✅ Non-numeric input is rejected
- ✅ Alert shows validation error message
- ✅ Cell reverts to previous valid value or stays empty
- ✅ Invalid cells have red background

**Screenshot Location:** `tests/screenshots/teacher-validation.png`

---

### **Scenario 4: Save Draft**

**Steps:**
1. Make changes to grades
2. Click "💾 Save Draft" button
3. Check localStorage

**Expected Results:**
- ✅ Success message or timestamp updates
- ✅ "Unsaved changes" indicator disappears
- ✅ Data saved to `localStorage` under key `grade-sheet-gs-math-10a-first`
- ✅ Browser console logs: "Grade sheet saved: {...}"
- ✅ Last saved time displays in header

**Verification:**
```javascript
// Open browser DevTools Console
localStorage.getItem('grade-sheet-gs-math-10a-first')
// Should return JSON string of the grade sheet
```

---

### **Scenario 5: Export CSV**

**Steps:**
1. Click "📄 Export CSV" button
2. Check downloaded file

**Expected Results:**
- ✅ CSV file downloads: `Mathematics-Class 10A-grades.csv`
- ✅ CSV contains headers: Student Name, Student ID, Assignment 1, Quiz 1, Test 1, Project, Final Exam, Total, Average, Grade
- ✅ CSV contains all student data with calculated totals

**Sample CSV Content:**
```csv
Student Name,Student ID,Assignment 1,Quiz 1,Test 1,Project,Final Exam,Total,Average,Grade
Alice Johnson,stu-001,9,8,27,13,32,89.00,89.00,B
Bob Smith,stu-002,7,9,25,14,30,85.00,85.00,B
...
```

---

### **Scenario 6: Submit to Admin (Incomplete)**

**Steps:**
1. Leave some cells empty (e.g., remove Final Exam grade for Edward)
2. Click "📤 Submit to Admin" button

**Expected Results:**
- ✅ Confirmation dialog appears: "Grade sheet is only X% complete. Some cells are empty. Do you want to submit anyway?"
- ✅ Shows completion percentage (e.g., 96%)
- ✅ Clicking "Cancel" keeps status as DRAFT
- ✅ Clicking "OK" changes status to SUBMITTED

---

### **Scenario 7: Submit to Admin (Complete)**

**Steps:**
1. Ensure all cells are filled
2. Click "📤 Submit to Admin" button

**Expected Results:**
- ✅ No confirmation dialog (100% complete)
- ✅ Alert: "Grade sheet submitted to admin for review!"
- ✅ Status changes from DRAFT to SUBMITTED
- ✅ `submittedAt` timestamp is set
- ✅ Console logs: "Grade sheet submitted: {...}"

---

### **Scenario 8: Admin Reviews Submission**

**Steps:**
1. Log out from Teacher account
2. Log in as Admin
3. Navigate to "Master Grade Sheets" in Admin Dashboard
4. Check "Pending Review" section

**Expected Results:**
- ✅ Submitted grade sheet appears in "Pending Review"
- ✅ Shows: Mathematics - Class 10A
- ✅ Shows: Teacher: Mr. John Smith
- ✅ Shows: Submitted date
- ✅ Status badge shows: SUBMITTED (blue)
- ✅ "Review" button is visible

**Screenshot Location:** `tests/screenshots/admin-pending-review.png`

---

### **Scenario 9: Admin Approves with Grade Extraction**

**Steps:**
1. Click "Review" button on submitted grade sheet
2. Review modal opens with grade details
3. Click "Approve" button
4. Check browser console for extraction logs

**Expected Results:**
- ✅ Validation runs before approval
- ✅ If valid, extraction process starts
- ✅ Console logs:
   ```javascript
   Extracted grades for students: [
     {
       studentId: "stu-001",
       studentName: "Alice Johnson",
       subject: "Mathematics",
       gradeBreakdown: [...],
       total: 89.0,
       average: 89.0,
       letterGrade: "B"
     },
     ...
   ]
   Summary: {
     totalStudents: 5,
     classAverage: 87.2,
     ...
   }
   ```
- ✅ Alert shows:
   ```
   Grade Sheet approved!
   
   Extracted grades for 5 students.
   Class Average: 87.2
   
   Grades will be published to student profiles.
   ```
- ✅ Status changes to APPROVED (green badge)
- ✅ `reviewedAt` timestamp is set

**Screenshot Location:** `tests/screenshots/admin-approve-success.png`

---

### **Scenario 10: Validation Failure on Approval**

**Steps:**
1. Have admin try to approve a grade sheet with:
   - Missing student grades
   - Invalid score values
   - Empty columns
2. Click "Approve"

**Expected Results:**
- ✅ Approval is blocked
- ✅ Alert shows validation errors:
   ```
   Cannot approve grade sheet:
   - Student stu-005 is missing grades for column col-5
   - Total weight must be 100% (currently 95%)
   - At least one student must have grades
   ```
- ✅ Status remains SUBMITTED
- ✅ Admin can click "Reject" to send back to teacher

---

### **Scenario 11: Admin Rejects Grade Sheet**

**Steps:**
1. Click "Review" on a submitted grade sheet
2. Click "Reject" button
3. Enter rejection reason: "Please verify Final Exam scores for Bob and Charlie"
4. Confirm rejection

**Expected Results:**
- ✅ Prompt appears for rejection reason
- ✅ Status changes to REJECTED (red badge)
- ✅ `reviewNotes` field is populated
- ✅ Alert: "Grade Sheet rejected. Teacher will be notified."
- ✅ Teacher can see rejection reason and resubmit

---

### **Scenario 12: Grade Extraction Data Structure**

**Steps:**
1. After admin approval, inspect the extracted data structure
2. Check console logs or saved data

**Expected Data Structure:**
```typescript
{
  studentId: "stu-001",
  studentName: "Alice Johnson",
  subject: "Mathematics",
  className: "Class 10A",
  period: "First",
  academicYear: "2024/2025",
  gradeBreakdown: [
    {
      columnName: "Assignment 1",
      score: 9,
      maxScore: 10,
      weight: 10,
      percentage: 90
    },
    {
      columnName: "Quiz 1",
      score: 8,
      maxScore: 10,
      weight: 10,
      percentage: 80
    },
    ...
  ],
  total: 89.0,          // Weighted total
  average: 89.0,        // Simple average
  letterGrade: "B",
  teacherId: "teacher-001",
  teacherName: "Mr. John Smith",
  gradeSheetId: "gs-math-10a-first"
}
```

**Verification:**
- ✅ All fields are present
- ✅ `total` is correctly calculated (weighted)
- ✅ `average` is correctly calculated (simple)
- ✅ `letterGrade` matches the grading scale
- ✅ `gradeBreakdown` contains all columns

---

### **Scenario 13: Student Views Extracted Grades**

**Steps:**
1. Log in as Student (e.g., `stu-001`)
2. Navigate to Student Dashboard → Grades
3. Check if extracted grades appear

**Expected Results (Future Integration):**
- ✅ Mathematics appears in subject list
- ✅ Shows breakdown: Assignment 1 (9/10), Quiz 1 (8/10), Test 1 (27/30), etc.
- ✅ Shows Total: 89.0
- ✅ Shows Letter Grade: B
- ✅ Shows Period: First
- ✅ Shows Academic Year: 2024/2025
- ✅ Student CANNOT see other students' grades

**Note:** This requires connecting extracted data to the student profile system.

---

## 🔄 Complete Flow Diagram

```
┌───────────────────────────────────────────────────────┐
│ 1. Teacher Opens Master Grade Sheet (DRAFT)          │
└──────────────────┬────────────────────────────────────┘
                   ↓
┌───────────────────────────────────────────────────────┐
│ 2. Teacher Inputs/Edits Grades                       │
│    • Real-time validation                             │
│    • Auto-calculation of totals/averages             │
│    • Auto-save every 30 seconds                       │
└──────────────────┬────────────────────────────────────┘
                   ↓
┌───────────────────────────────────────────────────────┐
│ 3. Teacher Clicks "Submit to Admin"                  │
│    • Status: DRAFT → SUBMITTED                        │
│    • submittedAt timestamp set                        │
└──────────────────┬────────────────────────────────────┘
                   ↓
┌───────────────────────────────────────────────────────┐
│ 4. Admin Sees Submission in "Pending Review"         │
│    • Blue badge: SUBMITTED                            │
│    • Shows teacher name, date, class                  │
└──────────────────┬────────────────────────────────────┘
                   ↓
┌───────────────────────────────────────────────────────┐
│ 5. Admin Clicks "Review" → Opens Modal               │
│    • Can see all grades                               │
│    • Can see statistics                               │
│    • Two options: Approve or Reject                   │
└──────────────────┬────────────────────────────────────┘
                   ↓
         ┌─────────┴─────────┐
         ↓                   ↓
┌─────────────────┐  ┌─────────────────────────────┐
│ 6a. APPROVE     │  │ 6b. REJECT                  │
│ • Validate      │  │ • Prompt for reason         │
│ • Extract       │  │ • Status: REJECTED          │
│ • Log to Console│  │ • Teacher notified          │
│ • Status: APPROVE│  │ • Teacher can edit & resubmit│
└────────┬────────┘  └─────────────────────────────┘
         ↓
┌───────────────────────────────────────────────────────┐
│ 7. Grade Extraction Process (batchExtractGrades...)  │
│    • For each student:                                │
│      - Extract all column scores                      │
│      - Calculate weighted total                       │
│      - Calculate simple average                       │
│      - Assign letter grade                            │
│      - Create ExtractedStudentGrade object            │
│    • Generate summary statistics                      │
└──────────────────┬────────────────────────────────────┘
                   ↓
┌───────────────────────────────────────────────────────┐
│ 8. Extracted Data Ready for Student Profiles         │
│    • TODO: Save to student profile database           │
│    • TODO: Trigger notification to students          │
│    • TODO: Update student grade view                  │
└───────────────────────────────────────────────────────┘
```

---

## 🛠️ Manual Testing Checklist

### **Teacher Side**
- [ ] Can open Master Grade Sheet tab
- [ ] Excel-like table renders correctly
- [ ] Can edit individual cells
- [ ] Tab/Enter navigation works
- [ ] Real-time calculations work (Total, Average, Grade)
- [ ] Validation prevents invalid input
- [ ] Formula bar displays correctly
- [ ] Class statistics update live
- [ ] Save Draft works
- [ ] Auto-save works (30 seconds)
- [ ] localStorage persists data
- [ ] CSV export works
- [ ] Submit button changes status
- [ ] Completion warning shows when incomplete

### **Admin Side**
- [ ] Pending Review section shows submitted sheets
- [ ] Review button opens modal
- [ ] Can see all student grades
- [ ] Approve button works
- [ ] Grade extraction runs on approval
- [ ] Console logs extracted data
- [ ] Validation blocks invalid sheets
- [ ] Alert shows extraction summary
- [ ] Status badge changes to APPROVED
- [ ] Reject button works
- [ ] Rejection reason is required
- [ ] Rejected sheets show reason

### **Data Integrity**
- [ ] Extracted data structure matches spec
- [ ] All students are extracted
- [ ] Weighted total is correct
- [ ] Simple average is correct
- [ ] Letter grade is correct
- [ ] Grade breakdown includes all columns
- [ ] Teacher info is preserved
- [ ] Class/subject info is preserved
- [ ] Period/academic year is preserved

---

## 🐛 Known Issues / Edge Cases

1. **Empty cells**: System allows submission with warning
2. **LocalStorage limits**: Large sheets may exceed 5MB limit
3. **Concurrent editing**: No conflict resolution if multiple teachers edit same sheet
4. **Network failure**: Auto-save only saves locally, not to server
5. **Browser refresh**: May lose unsaved changes if auto-save hasn't triggered

---

## 📊 Performance Benchmarks

- **Load time**: < 500ms for 50 students
- **Re-calculation time**: < 50ms per student
- **Auto-save time**: < 100ms
- **CSV export time**: < 200ms for 50 students
- **Grade extraction time**: < 500ms for 50 students

---

## 🚀 Next Steps After Testing

1. **Connect to backend API**
   - Replace mock data with real API calls
   - Implement proper authentication/authorization
   - Add server-side validation

2. **Save extracted grades to student profiles**
   - Create API endpoint: `POST /api/students/{studentId}/grades`
   - Update student grade view components

3. **Add notifications**
   - Email/SMS to teacher on submission
   - Email/SMS to teacher on approval/rejection
   - Email/SMS to students when grades published

4. **Add history tracking**
   - Grade change audit log
   - Version control for grade sheets
   - Rollback functionality

5. **Add bulk operations**
   - Bulk approve multiple sheets
   - Bulk import grades from CSV
   - Bulk export for all classes

---

## 📞 Support

If you encounter issues during testing:
1. Check browser console for errors
2. Verify all files are in correct locations
3. Check localStorage for saved drafts
4. Review type definitions match
5. Ensure mock data is properly imported

**Key Files to Check:**
- `components/dashboard/TeacherMasterGradeSheet.tsx`
- `components/dashboard/MasterGradeSheetManager.tsx`
- `utils/gradeSheetExtractor.ts`
- `utils/gradeCalculations.ts`
- `components/data/teacherGradeSheetData.ts`

---

**Test Status:** ✅ Ready for Integration Testing  
**Last Updated:** January 2025
