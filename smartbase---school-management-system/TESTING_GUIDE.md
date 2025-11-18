# 🧪 Academic Management System - Testing Guide

## ✅ All UI Components Are Integrated!

**Status:** All components have been successfully integrated into your application. The system is ready to test!

---

## 📋 Pre-Test Checklist

Before you begin testing, ensure:
- ✅ Firebase rules deployed
- ✅ Firebase indexes deployed
- ✅ Application builds successfully (`npm run build`)
- ✅ Development server is running (`npm run dev`)
- ✅ You have admin credentials to log in

---

## 🎯 Test Scenario 1: Create and Assign Teacher

### Step 1: Create a Test Teacher
1. Log in as **Admin**
2. Navigate to **User Management**
3. Click **"Add New User"** button
4. Select **"Teacher"** tab
5. Fill in the form:
   - **Name:** John Doe
   - **Email:** teacher.john@school.com
   - **Password:** TestPass123!
   - **Phone:** +1234567890
   - **Degree:** M.Sc. Physics
   - **Years of Experience:** 5
   - **Age:** 35
6. In **"Grade Levels & Subjects"** section:
   - Check **Grade 7** ✅
   - Check **Grade 8** ✅
7. In subjects, check:
   - ✅ Mathematics
   - ✅ Science
   - ✅ Physics
8. Set **Monthly Salary:** $5,000
9. Click **"Register Teacher"**

**Expected Result:**
- ✅ Teacher created successfully
- ✅ Toast notification appears
- ✅ Teacher appears in user list

### Step 2: Verify Teacher in Firestore
1. Open **Firebase Console**
2. Go to **Firestore Database**
3. Navigate to `users` collection
4. Find the teacher document
5. Verify fields:
   ```
   - role: "teacher"
   - assignedClasses: [{classId: "grade-7", subjects: [...]}]
   - gradesAssigned: [7, 8]
   - subjects: ["Mathematics", "Science", "Physics"]
   - salary: 5000
   ```

### Step 3: Assign More Classes (Using 📚 Button)
1. In **User Management**, find the teacher in the list
2. Click the **📚 button** in the Actions column
3. Modal opens: **"Assign Classes & Subjects"**
4. Check **Grade 9** ✅
5. Under Grade 9, select subjects:
   - ✅ Chemistry
   - ✅ Biology
6. Click **"Assign Teacher"**

**Expected Result:**
- ✅ Modal closes
- ✅ Success toast appears
- ✅ Teacher document updated in Firestore
- ✅ `teacherClassSubjects` junction table has new records

---

## 🎯 Test Scenario 2: Create Students with Auto-Link

### Step 1: Create Students in Grade 7
1. Navigate to **User Management**
2. Click **"Add New User"**
3. Select **"Student"** tab
4. Fill in the form:
   - **Name:** Alice Johnson
   - **Email:** alice.johnson@school.com
   - **Password:** StudentPass123!
   - **Grade Level:** 7
   - **Date of Birth:** 2010-05-15
   - **Age:** 14
5. Click **"Create Student Account"**

**Repeat for more students:**
- **Bob Smith** - Grade 7
- **Carol White** - Grade 7
- **David Brown** - Grade 8

**Expected Result:**
- ✅ Students created successfully
- ✅ Each student auto-linked to teachers
- ✅ Student documents have `assignedTeacherId` field

### Step 2: Verify Auto-Link in Firestore
1. Open **Firestore Database**
2. Navigate to `users` collection
3. Find Alice Johnson's document
4. Verify:
   ```
   - role: "student"
   - grade: 7
   - classId: "grade-7"
   - assignedTeacherId: [teacher-id]
   ```
5. Check console logs for auto-link confirmation

---

## 🎯 Test Scenario 3: Assign Master Grade Sheet Template

### Step 1: Assign Template to Teacher
1. Log in as **Admin**
2. Navigate to **Academics** section
3. Look for **floating 📚 button** (bottom right, above bulk upload)
4. Click the **📚 button**
5. Modal opens: **"Assign Master Grade Sheet Template"**
6. Select:
   - **Teacher:** John Doe
   - **Grade/Class:** Grade 7 (auto-loaded from teacher's assignments)
   - **Subject:** Mathematics
7. Click **"Assign Template"**

**Expected Result:**
- ✅ Modal closes
- ✅ Success toast appears
- ✅ Template created in Firestore

### Step 2: Verify Template in Firestore
1. Open **Firestore Database**
2. Navigate to `masterGradeSheetTemplates` collection
3. Find the new template document
4. Verify:
   ```
   - schoolId: [your-school-id]
   - assignedTeacherId: [teacher-id]
   - classId: "grade-7"
   - subjectId: "mathematics"
   - subjectName: "Mathematics"
   - status: "assigned"
   - elements: [grade sheet structure]
   ```

### Step 3: Assign More Templates
Repeat for:
- John Doe → Grade 7 → Science
- John Doe → Grade 8 → Physics
- John Doe → Grade 9 → Chemistry

---

## 🎯 Test Scenario 4: Teacher Views and Fills Grades

### Step 1: Log in as Teacher
1. **Log out** from admin account
2. Log in with:
   - **Email:** teacher.john@school.com
   - **Password:** TestPass123!
3. Navigate to **Teacher Dashboard** → **Academics** tab

### Step 2: View Assigned Templates
1. Click **"Master Grade Sheets"** tab
2. View assigned templates for:
   - Grade 7 - Mathematics
   - Grade 7 - Science
   - Grade 8 - Physics

**Expected Result:**
- ✅ All assigned templates appear
- ✅ Status shows "assigned" or "pending"
- ✅ Students in Grade 7 appear in the list

### Step 3: Fill Grades for Students
1. Click **"View/Edit"** on **Grade 7 - Mathematics** template
2. Grade entry table loads with students:
   - Alice Johnson
   - Bob Smith
   - Carol White
3. Fill in grades:
   | Student | Test 1 | Test 2 | Exam | Total |
   |---------|--------|--------|------|-------|
   | Alice   | 85     | 90     | 88   | 88    |
   | Bob     | 75     | 80     | 78   | 78    |
   | Carol   | 92     | 95     | 93   | 93    |

4. Add comments if needed
5. Click **"Submit Grades"**

**Expected Result:**
- ✅ Grades saved
- ✅ Success toast appears
- ✅ Status changes to "submitted"
- ✅ Submission created in Firestore

### Step 4: Verify Submission in Firestore
1. Open **Firestore Database**
2. Navigate to `gradeSheetSubmissions` collection
3. Find the submission document
4. Verify:
   ```
   - teacherId: [teacher-id]
   - classId: "grade-7"
   - subjectId: "mathematics"
   - status: "submitted"
   - studentGrades: [{studentId, grades, comments}]
   - submittedAt: [timestamp]
   ```

---

## 🎯 Test Scenario 5: Admin Reviews Submissions

### Step 1: View Submissions
1. Log in as **Admin**
2. Navigate to **Academics** → **Submissions** tab
3. View all teacher submissions
4. Filter by:
   - Teacher: John Doe
   - Class: Grade 7
   - Subject: Mathematics

**Expected Result:**
- ✅ Submission appears in list
- ✅ Shows teacher name, class, subject
- ✅ Shows submission date
- ✅ Status: "submitted" or "pending"

### Step 2: Review and Confirm
1. Click **"Review"** on the submission
2. View student grades
3. Verify accuracy
4. Click **"Confirm Submission"** or **"Reject"**

**Expected Result:**
- ✅ Status updates to "confirmed" or "rejected"
- ✅ Toast notification appears
- ✅ Firestore updated

---

## 🎯 Test Scenario 6: Integration Testing

### Test Complete Flow End-to-End
1. ✅ Create teacher → Assign classes
2. ✅ Create students → Auto-link to teacher
3. ✅ Assign template → Teacher receives it
4. ✅ Teacher fills grades → Submit
5. ✅ Admin reviews → Confirms
6. ✅ Grades published → Students can view

---

## 🔍 What to Check in Each Step

### In User Interface:
- [ ] Buttons appear correctly
- [ ] Modals open and close smoothly
- [ ] Forms validate input
- [ ] Toast notifications show success/error
- [ ] Loading spinners appear during operations
- [ ] Data updates in real-time (if watching)

### In Firestore Console:
- [ ] Documents created in correct collections
- [ ] Fields have correct data types
- [ ] Required fields are present
- [ ] Junction tables updated correctly
- [ ] Timestamps are accurate

### In Browser Console:
- [ ] No JavaScript errors
- [ ] Auto-link logs appear
- [ ] Firebase operations log success
- [ ] No TypeScript warnings

---

## 🐛 Common Issues & Solutions

### Issue 1: 📚 Button Not Showing
**Problem:** Teacher assignment button doesn't appear
**Solution:** 
- Check user role is exactly "teacher" (case-sensitive)
- Verify button is in Actions column
- Check console for rendering errors

### Issue 2: Modal Not Opening
**Problem:** Click button but modal doesn't open
**Solution:**
- Check z-index conflicts with other modals
- Verify state variables are set correctly
- Check for JavaScript errors in console

### Issue 3: Students Not Auto-Linking
**Problem:** Students created but not assigned to teachers
**Solution:**
- Verify teacher has `gradesAssigned` field
- Check `teacherClassSubjects` collection exists
- Verify student grade matches teacher's grade
- Check console for auto-link errors

### Issue 4: Templates Not Appearing for Teacher
**Problem:** Teacher can't see assigned templates
**Solution:**
- Verify template has correct `assignedTeacherId`
- Check `classId` matches student's class
- Verify Firestore query is correct
- Check teacher is logged in with correct account

### Issue 5: Grades Not Saving
**Problem:** Teacher fills grades but submission fails
**Solution:**
- Check Firestore security rules allow write
- Verify all required fields are filled
- Check console for validation errors
- Ensure teacher has permission

---

## 📊 Success Metrics

After completing all tests, you should have:

- ✅ **1 Teacher** created with multiple class assignments
- ✅ **4+ Students** created and auto-linked
- ✅ **3+ Templates** assigned to teacher
- ✅ **1+ Grade Submission** from teacher
- ✅ **1+ Confirmed Submission** from admin
- ✅ **0 Console Errors**
- ✅ **All Firestore Collections** populated correctly

---

## 🎓 Advanced Testing (Optional)

### Test Multiple Teachers
1. Create 3 teachers for different subjects
2. Assign different grades to each
3. Create students in multiple grades
4. Verify students link to correct teachers
5. Assign templates to all teachers
6. Have all teachers submit grades

### Test Edge Cases
1. **Empty Grade Entry:** Submit without filling all fields
2. **Duplicate Assignment:** Assign same template twice
3. **Invalid Grade:** Enter grade > 100
4. **Missing Student:** Delete student, check template
5. **Teacher Deletion:** Delete teacher, check orphaned templates

### Test Performance
1. Create 50+ students
2. Assign to multiple teachers
3. Fill grades for all students
4. Measure load time
5. Check for lag or delays

---

## 📝 Testing Checklist

Use this checklist to track your progress:

### Basic Tests
- [ ] Create teacher account
- [ ] Assign classes via 📚 button
- [ ] Create student account
- [ ] Verify student auto-link
- [ ] Assign template via floating 📚
- [ ] Teacher views assigned templates
- [ ] Teacher fills and submits grades
- [ ] Admin reviews submission
- [ ] Admin confirms submission

### Advanced Tests
- [ ] Multiple teachers
- [ ] Multiple grades
- [ ] Multiple subjects
- [ ] Bulk student creation
- [ ] Template reassignment
- [ ] Grade editing after submission
- [ ] Submission rejection flow

### Integration Tests
- [ ] Complete flow end-to-end
- [ ] Real-time updates work
- [ ] No data loss
- [ ] All Firestore rules enforced
- [ ] All indexes working

---

## 🚀 Next Steps After Testing

Once testing is complete:

1. **Document Issues** - Note any bugs or unexpected behavior
2. **Train Users** - Create user guides for teachers and admins
3. **Monitor Production** - Watch for errors in production
4. **Gather Feedback** - Ask teachers and admins for input
5. **Iterate** - Improve UI/UX based on feedback
6. **Scale** - Add more features as needed

---

## 💡 Tips for Effective Testing

1. **Test in Order** - Follow scenarios sequentially
2. **Use Real Data** - Create realistic test data
3. **Check Both UI and DB** - Verify in app AND Firestore
4. **Test on Multiple Devices** - Desktop, tablet, mobile
5. **Test Different Roles** - Admin, teacher, student
6. **Document Everything** - Screenshot issues
7. **Test Error Cases** - Try to break things
8. **Verify Security** - Ensure rules work correctly

---

## 📞 Support

If you encounter issues during testing:
1. Check browser console for errors
2. Check Firestore logs
3. Verify Firebase rules
4. Check this guide for solutions
5. Review integration documentation

---

**Happy Testing! 🎉**

**Remember:** The goal is to ensure everything works smoothly before going to production. Take your time and test thoroughly!
