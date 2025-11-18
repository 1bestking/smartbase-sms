# Firebase Configuration Documentation

## Overview
This document provides comprehensive information about Firebase Authentication, Firestore rules, and real-time connections for all user types in the school management system.

## User Types and Roles

### 1. **Super Admin**
- **Role**: `super-admin`
- **Custom Claims**: `{ role: 'super-admin', superAdmin: true }`
- **Permissions**:
  - Full access to all schools
  - Can create school admins
  - Can view audit logs
  - Full read/write access to all collections

### 2. **School Admin**
- **Role**: `admin`
- **Custom Claims**: `{ role: 'admin', schoolId: '<schoolId>' }`
- **Permissions**:
  - Full access within their school
  - Can create teachers, students, parents, registration operators
  - Can assign templates to teachers
  - Can approve grade submissions
  - Can manage school settings

### 3. **Teacher**
- **Role**: `teacher`
- **Custom Claims**: `{ role: 'teacher', schoolId: '<schoolId>' }`
- **Permissions**:
  - Read: Assigned classes, students, templates
  - Write: Grade submissions, template edits
  - Real-time: Template assignments, student data

### 4. **Student**
- **Role**: `student`
- **Custom Claims**: `{ role: 'student', schoolId: '<schoolId>' }`
- **Permissions**:
  - Read: Own data, approved grades, class information
  - Write: Update own profile (limited fields)

### 5. **Parent**
- **Role**: `parent`
- **Custom Claims**: `{ role: 'parent', schoolId: '<schoolId>' }`
- **Permissions**:
  - Read: Children's data, approved grades
  - Write: Update own profile (limited fields)

### 6. **Registration Operator**
- **Role**: `registration-operator`
- **Custom Claims**: `{ role: 'registration-operator', schoolId: '<schoolId>' }`
- **Permissions**:
  - Create: Students, parents
  - Read: Student and parent data in their school
  - Limited update permissions

---

## Authentication Flow

### User Creation
1. **Admin creates user** via `userManagement.service.ts`
2. **Firebase Auth account created** with email/password
3. **Custom claims set** immediately: `{ role, schoolId }`
4. **Firestore document created** in `users` collection
5. **Welcome email sent** with temporary password

### Login Process
1. User logs in with email/password
2. Backend verifies credentials in Firestore
3. Custom claims refreshed/updated
4. JWT tokens generated (access + refresh)
5. User data returned to frontend

### Custom Claims Refresh
- Set during registration/creation
- Refreshed on every login
- Used by Firestore rules for permission checks
- **NO DATABASE READ NEEDED** - claims are in JWT token

---

## Firestore Security Rules

### Key Principles
1. **Use custom claims** instead of database reads for better performance
2. **Separate read/write permissions** for granular control
3. **Owner checks** for user-specific data
4. **School isolation** - users can only access their school's data

### Helper Functions
```javascript
// Get role from JWT token (no database read)
function getRole() {
  return request.auth.token.role;
}

// Get school ID from JWT token
function getSchoolId() {
  return request.auth.token.schoolId;
}

// Check if user is admin
function isAdmin() {
  return getRole() in ['admin', 'super-admin'];
}

// Check if user belongs to school
function belongsToSchool(schoolId) {
  return getSchoolId() == schoolId;
}
```

### Collection Rules

#### Users Collection
- **Read**: All authenticated users
- **Create**: Anyone (for registration)
- **Update**: Owner or admin
- **Delete**: Admin only

#### Students Collection
- **Read**: Students (own), parents, teachers, admins
- **Create**: Admin, registration operators
- **Update**: Admin, or student (limited fields)
- **Delete**: Admin only

#### Parents Collection
- **Read**: Parents (own), admins
- **Create**: Admin, registration operators
- **Update**: Admin, or parent (limited fields)
- **Delete**: Admin only

#### templateAssignments Collection (Gradebook)
- **Read**: All authenticated (teachers see own)
- **Create**: Admin only
- **Update**: Teachers (own assignments), admins
- **Delete**: Admin only
- **Real-time**: ✅ Teachers have live listener

#### gradeSubmissions Collection
- **Read**: Teachers, admins
- **Create**: Teachers (own school only)
- **Update**: Teachers (own submissions), admins
- **Delete**: Admin only

#### approvedGrades Collection
- **Read**: All users in school
- **Write**: Admin only

---

## Gradebook Firebase Connections

### Template Assignment Flow
1. **Admin assigns template** → Creates document in `templateAssignments`
2. **Real-time listener** in `EnhancedGradebook.tsx` (line 129)
3. **Teacher sees template** immediately via `onSnapshot`
4. **Query**: `schoolId`, `instructorId`, `subject`

### Saving Grades
1. Teacher edits grades in table
2. **Clicks "Save Grades"** → `handleSaveGrades()` (line 525)
3. **Serializes elements** → Flattens 2D arrays to Firestore format
4. **Updates `templateAssignments`** → Saves `editedElements`
5. **Permission check**: `resource.data.instructorId == request.auth.uid`

### Submitting Grades
1. **Clicks "Submit for Approval"** → `handleSubmitGrades()` (line 610)
2. **Saves first** → Ensures latest data in Firestore
3. **Fetches saved data** → Gets serialized elements
4. **Checks serialization** → Auto-detects if 2D arrays need flattening
5. **Creates/updates `gradeSubmissions`** document
6. **Permission check**: `instructorId == request.auth.uid && role == 'teacher'`

### Real-time Updates
```typescript
// Template assignments listener (line 129)
const q = query(
  collection(db, 'templateAssignments'),
  where('schoolId', '==', schoolId),
  where('instructorId', '==', teacherId),
  where('subject', '==', selectedSubject)
);

const unsubscribe = onSnapshot(q, (snapshot) => {
  // Updates immediately when admin assigns/updates template
});
```

---

## Recent Fixes Applied

### 1. ✅ Firestore Rules Optimization
- **Changed**: Use `request.auth.token.role` instead of database lookups
- **Impact**: Faster permission checks, reduced reads
- **Files**: `backend/firestore.rules`

### 2. ✅ Nested Array Issue Fixed
- **Problem**: Firestore rejects nested arrays
- **Solution**: Auto-detect and serialize 2D arrays to flat format
- **Files**: `EnhancedGradebook.tsx` (line 641)

### 3. ✅ Permission Error Fixed
- **Problem**: Teachers couldn't save grades
- **Solution**: Fixed update rule to check `instructorId` OR `teacherId`
- **Files**: `backend/firestore.rules` (line 194-198)

### 4. ✅ Added Student/Parent Rules
- **Added**: Complete rules for students and parents collections
- **Permissions**: Proper read/write access based on role
- **Files**: `backend/firestore.rules` (line 141-183)

---

## Testing Checklist

### Teacher Account
- [x] Can login with credentials
- [x] Can see assigned templates in real-time
- [ ] Can save grades successfully
- [ ] Can submit grades for approval
- [ ] Real-time updates work when admin modifies template

### Student Account
- [ ] Can login with credentials
- [ ] Can view own data
- [ ] Can view approved grades
- [ ] Cannot modify critical fields (role, schoolId, grade)

### Parent Account
- [ ] Can login with credentials
- [ ] Can view children's data
- [ ] Can view children's grades
- [ ] Cannot access other parents' data

### Admin Account
- [x] Can create users (all types)
- [x] Can assign templates to teachers
- [ ] Can approve grade submissions
- [ ] Can view all school data

---

## Troubleshooting

### Permission Denied Errors
1. **Check custom claims**: Use browser console to inspect `request.auth.token`
2. **Refresh token**: Have user log out and log back in
3. **Check Firestore rules**: Verify rules deployed with `firebase deploy --only firestore:rules`

### Real-time Updates Not Working
1. **Check listener setup**: Ensure `onSnapshot` is called
2. **Verify query**: Confirm `where` clauses match document fields
3. **Check network**: Real-time requires active connection

### Nested Array Errors
1. **Ensure serialization**: `serializeElements()` should flatten 2D arrays
2. **Check data format**: Use `_row`, `_col` format for Firestore
3. **Verify before save**: Log data before `addDoc`/`updateDoc`

---

## Environment Variables

Required Firebase config in `.env`:
```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=smartbase-68d40
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

Backend requires:
```
FIREBASE_SERVICE_ACCOUNT_KEY=<path-to-service-account.json>
```

---

## Next Steps

1. **Test save/submit**: Verify teachers can save and submit grades without errors
2. **Test real-time**: Have admin assign template while teacher is logged in
3. **Test student login**: Verify students can view grades
4. **Test parent login**: Verify parents can view children's grades
5. **Performance monitoring**: Check Firestore usage and optimize queries

---

## Support

For Firebase-related issues:
- Check browser console for detailed error messages
- Review Firestore rules in Firebase Console
- Verify custom claims in Authentication section
- Check real-time database usage and costs
