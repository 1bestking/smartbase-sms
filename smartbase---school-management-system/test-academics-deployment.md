# Academics Module - Deployment Testing Script

## Pre-Deployment Validation

### 1. Verify Firebase Configuration
```bash
# Check if Firebase is initialized
firebase projects:list

# Verify current project
firebase use

# Check Firestore rules status
firebase firestore:rules
```

### 2. Validate Configuration Files
```bash
# Validate firestore.rules syntax
firebase deploy --only firestore:rules --dry-run

# Validate firestore.indexes.json
cat firestore.indexes.json | json_pp
```

---

## Post-Deployment Testing

### Test 1: Security Rules - Admin Access

**Objective**: Verify admins can create and manage templates

**Test Steps**:
1. Login with admin credentials
2. Navigate to Academics module
3. Create a new spreadsheet template:
   - Name: "Mathematics Grade Sheet Q1 2025"
   - Grade: "Grade 10"
   - Subject: "Mathematics"
   - Add columns: Student Name, Quiz 1, Quiz 2, Midterm, Final
4. Save template
5. Verify template appears in templates list

**Expected Result**: ✅ Template created successfully with real-time update

**Actual Result**: _____________

---

### Test 2: Security Rules - Template Assignment

**Objective**: Verify admins can assign templates to teachers

**Test Steps**:
1. As admin, select created template
2. Click "Assign to Teacher"
3. Select a teacher from the list
4. Confirm assignment
5. Logout as admin

**Expected Result**: ✅ Assignment successful

**Actual Result**: _____________

---

### Test 3: Security Rules - Teacher Access

**Objective**: Verify teachers can view assigned templates and create submissions

**Test Steps**:
1. Login as the assigned teacher
2. Navigate to Academics → My Assigned Templates
3. Verify the template appears
4. Click on template to open
5. Fill in grade data for multiple students
6. Save as draft

**Expected Result**: ✅ Teacher sees assigned template and can save draft

**Actual Result**: _____________

---

### Test 4: Grade Submission Workflow

**Objective**: Test complete submission workflow

**Test Steps**:
1. As teacher, open draft from previous test
2. Complete all required fields
3. Click "Submit for Review"
4. Verify status changes to "Submitted"
5. Logout as teacher
6. Login as admin
7. Navigate to Pending Submissions
8. Verify submission appears

**Expected Result**: ✅ Submission visible to admin with "Submitted" status

**Actual Result**: _____________

---

### Test 5: Admin Review and Approval

**Objective**: Verify admin can review and approve submissions

**Test Steps**:
1. As admin, click on pending submission
2. Review grade data
3. Click "Approve"
4. Add comment: "Approved - all grades verified"
5. Confirm approval
6. Verify status changes to "Approved"

**Expected Result**: ✅ Status updated to "Approved" with timestamp

**Actual Result**: _____________

---

### Test 6: Grade Sheet Publishing

**Objective**: Test publishing workflow and verification code generation

**Test Steps**:
1. As admin, select approved submission
2. Click "Publish Grade Sheet"
3. Confirm publication
4. Verify verification code is generated (8 characters)
5. Copy verification code
6. Logout

**Expected Result**: ✅ Grade sheet published with unique verification code

**Actual Result**: _____________
**Verification Code**: _____________

---

### Test 7: Public Verification Code Access

**Objective**: Verify anyone can access published grades with code (no login)

**Test Steps**:
1. Open application in incognito/private window (no login)
2. Navigate to Grade Verification page
3. Enter verification code from Test 6
4. Click "Verify"

**Expected Result**: ✅ Grade sheet displayed without authentication

**Actual Result**: _____________

---

### Test 8: Invalid Verification Code

**Objective**: Ensure invalid codes are rejected

**Test Steps**:
1. In incognito window, enter invalid code: "INVALID1"
2. Click "Verify"

**Expected Result**: ✅ Error message: "Invalid or expired verification code"

**Actual Result**: _____________

---

### Test 9: Teacher Cannot Access Other Teachers' Submissions

**Objective**: Verify role-based access control

**Test Steps**:
1. Login as Teacher A
2. Note the submission IDs visible
3. Logout and login as Teacher B
4. Verify Teacher B cannot see Teacher A's submissions
5. Attempt to manually navigate to Teacher A's submission URL

**Expected Result**: ✅ Permission denied / no access

**Actual Result**: _____________

---

### Test 10: Real-Time Synchronization

**Objective**: Test real-time updates between admin and teacher

**Test Steps**:
1. Open two browser windows side by side
2. Login as admin in Window 1
3. Login as teacher in Window 2
4. In Window 1 (admin), assign a new template to teacher
5. Observe Window 2 (teacher) without refreshing

**Expected Result**: ✅ New template appears in teacher's view immediately

**Actual Result**: _____________

---

### Test 11: Draft Persistence

**Objective**: Verify drafts are saved and persist across sessions

**Test Steps**:
1. Login as teacher
2. Create a new grade submission
3. Fill in partial data
4. Save as draft
5. Logout
6. Login again as same teacher
7. Open drafts

**Expected Result**: ✅ Draft appears with all previously entered data

**Actual Result**: _____________

---

### Test 12: Edit Submitted Grade (Should Fail)

**Objective**: Verify submitted grades cannot be edited by teacher

**Test Steps**:
1. Login as teacher
2. Find a submission with status "Submitted"
3. Attempt to edit any field
4. Try to save changes

**Expected Result**: ✅ Edit blocked / Permission denied

**Actual Result**: _____________

---

### Test 13: Query Performance (Indexes)

**Objective**: Verify composite indexes are working

**Test Steps**:
1. Login as admin
2. Open browser DevTools → Network tab
3. Filter submissions by:
   - School ID
   - Status: "Submitted"
   - Sort by date (descending)
4. Check for errors in console

**Expected Result**: ✅ No "missing index" errors, fast query response

**Actual Result**: _____________

---

### Test 14: Cross-School Data Isolation

**Objective**: Ensure schools cannot access each other's data

**Test Steps**:
1. Login as admin from School A
2. Note templates visible
3. Use browser DevTools to check schoolId in query
4. Logout and login as admin from School B
5. Verify only School B's templates are visible

**Expected Result**: ✅ Each school sees only their own data

**Actual Result**: _____________

---

### Test 15: Error Handling - Network Failure

**Objective**: Test offline behavior and error messages

**Test Steps**:
1. Login as teacher
2. Start creating a submission
3. Open DevTools → Network tab
4. Set throttling to "Offline"
5. Try to save draft
6. Reconnect network
7. Retry save

**Expected Result**: ✅ Appropriate error message shown, successful save after reconnect

**Actual Result**: _____________

---

## Firestore Console Verification

### 1. Check Collections
- [ ] `spreadsheetTemplates` exists
- [ ] `templateAssignments` exists
- [ ] `gradeSubmissions` exists
- [ ] `publishedGradeSheets` exists

### 2. Verify Indexes (Firebase Console → Firestore → Indexes)
- [ ] All indexes show "Enabled" status
- [ ] No "Building" or "Error" states

### 3. Check Security Rules (Firebase Console → Firestore → Rules)
- [ ] Rules updated with latest timestamp
- [ ] No syntax errors

---

## Performance Metrics

Record the following metrics from Firebase Console:

| Metric | Value |
|--------|-------|
| Total Documents | _____ |
| Total Reads (last 24h) | _____ |
| Total Writes (last 24h) | _____ |
| Average Query Time | _____ ms |
| Failed Queries | _____ |
| Security Rule Violations | _____ |

---

## Issues Found

| Test # | Issue Description | Severity | Status |
|--------|------------------|----------|--------|
| | | | |
| | | | |
| | | | |

**Severity Levels**: Critical, High, Medium, Low

---

## Sign-Off

**Tested By**: _________________  
**Date**: _________________  
**Environment**: [ ] Development [ ] Staging [ ] Production  
**Overall Status**: [ ] Pass [ ] Fail [ ] Conditional Pass  

**Notes**: 
_____________________________________________________________________________
_____________________________________________________________________________
_____________________________________________________________________________

---

## Next Steps

- [ ] Address all critical and high severity issues
- [ ] Document any workarounds or limitations
- [ ] Update user documentation if needed
- [ ] Schedule follow-up testing
- [ ] Prepare rollback plan if needed
- [ ] Monitor production metrics for 24-48 hours

---

**Version**: 1.0.0  
**Last Updated**: 2025-10-23
