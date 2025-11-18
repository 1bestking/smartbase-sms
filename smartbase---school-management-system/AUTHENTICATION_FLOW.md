# School Management System - Authentication & Authorization Flow

## Overview
This is a **multi-tenant school management system** where each school operates independently with their own admin, teachers, students, parents, and registration operators.

## Key Features

### 1. **School Isolation**
- Each user belongs to ONE school (identified by `schoolId`)
- Users can ONLY access data from their own school
- Cross-school access is prevented at multiple levels:
  - Firebase Authentication (custom claims)
  - Firestore Security Rules
  - Application logic

### 2. **Role-Based Access Control (RBAC)**
The system supports 6 user roles:

| Role | Description | Dashboard | Created By |
|------|-------------|-----------|------------|
| **Super Admin** | System administrator, manages all schools | SuperAdminDashboard | System/Manual |
| **Admin** | School administrator, manages their school | AdminDashboard | Super Admin |
| **Registration Operator** | Handles student registrations and payments | RegistrationOperatorDashboard | Admin |
| **Teacher** | Manages classes, grades, assignments | TeacherDashboard | Admin |
| **Student** | Accesses grades, assignments, learning tools | StudentParentDashboard | Admin |
| **Parent** | Views their children's academic progress | StudentParentDashboard | Admin |

### 3. **User Creation Flow**

#### Admin Creates Users:
1. Admin logs into their school's dashboard
2. Navigates to "User Management"
3. Clicks "Add New User"
4. Fills out the form with:
   - Full Name
   - Email
   - **Password** (required for login)
   - Role (Teacher/Student/Parent/Reg Operator)
   - Role-specific fields
5. System automatically:
   - Creates Firebase Authentication account
   - Sets custom claims (`role`, `schoolId`)
   - Creates Firestore user document
   - Links user to the admin's school

#### Important: Password Field
- **All users need a password** to log in
- The admin sets the initial password when creating the account
- Users can change their password later

### 4. **Login Flow**

#### For School Users (Admin, Teacher, Student, Parent, Reg Operator):
1. User visits the public landing page
2. Selects their **school** from dropdown
3. Enters their **email** and **password**
4. System:
   - Authenticates via Firebase Auth
   - Verifies custom claims (role, schoolId)
   - Loads school-specific data
   - Routes to role-appropriate dashboard

#### For Super Admin:
1. Visit `/super-admin` route
2. Enter super admin credentials
3. Access system-wide administration

### 5. **Security Enforcement**

#### Firebase Custom Claims:
```javascript
{
  role: "teacher",           // User's role
  schoolId: "a8Jf0nPG7bH5", // School they belong to
  superAdmin: false          // Super admin flag
}
```

#### Firestore Security Rules:
- All queries automatically filtered by `schoolId`
- Example: Teachers can only see students from their school
- Example: Students can only see grades from their school

#### Application Level:
- All hooks (`useUsers`, `useGrades`, etc.) filter by `schoolId`
- UI components only show school-specific data

### 6. **User Dashboards**

Each role sees different features:

**Admin Dashboard:**
- User Management
- School Profile
- Announcements
- Attendance Reports
- Grade Publication
- Elections
- Library Management
- Financial Overview

**Teacher Dashboard:**
- Class Management
- Assignments
- Grading
- Attendance Marking
- Student Progress

**Student Dashboard:**
- View Grades
- Submit Assignments
- Learning Tools (AI Tutor, Quiz Games)
- School Announcements
- Voting (Elections)

**Parent Dashboard:**
- View Children's Grades
- View Assignments
- Communication with Teachers
- Payment History

**Registration Operator Dashboard:**
- Student Registration
- Payment Processing
- Document Management
- User Management (limited)

### 7. **Data Flow Example**

**Scenario: Admin creates a new teacher**

1. **Admin Action:**
   ```
   Name: John Doe
   Email: john.doe@school.com
   Password: Welcome123!
   Role: Teacher
   ```

2. **System Processing:**
   - Cloud Function `createSchoolUser` is called
   - Validates admin's `schoolId` matches target `schoolId`
   - Creates Firebase Auth account with password
   - Sets custom claims: `{ role: "teacher", schoolId: "school-1" }`
   - Creates Firestore document: `/users/{userId}`
   - Logs audit trail

3. **Teacher Login:**
   - Teacher visits landing page
   - Selects "School 1" from dropdown
   - Enters: `john.doe@school.com` / `Welcome123!`
   - System authenticates and loads TeacherDashboard
   - Teacher can ONLY see/manage data for "School 1"

4. **Teacher Cannot:**
   - Access data from "School 2"
   - See students from other schools
   - View grades from other schools
   - Firestore rules enforce this automatically

## Technical Implementation

### Cloud Function: `createSchoolUser`
**Location:** `functions/src/index.ts`

**Validation:**
- Verifies caller is admin/regOperator/superAdmin
- Ensures admin can only create users for their own school
- Validates required fields (email, password, firstName, lastName, role, schoolId)

**Process:**
1. Create Firebase Auth account
2. Set custom claims
3. Create Firestore user document
4. Log audit trail
5. Return success with user ID

### Firestore Security Rules
**Location:** `firestore.rules`

**Key Rules:**
```javascript
// Users can only read users from their school
match /users/{userId} {
  allow read: if isAuthenticated() && isSameSchool(resource.data.schoolId);
}

// Teachers can only create grades for their school
match /grades/{gradeId} {
  allow create: if hasRole('teacher') && isSameSchool(request.resource.data.schoolId);
}
```

## Setup & Configuration

### 1. Deploy Cloud Functions:
```bash
cd functions
npm run build
cd ..
firebase deploy --only functions:createSchoolUser
```

### 2. Deploy Firestore Rules:
```bash
firebase deploy --only firestore:rules
```

### 3. Create First Admin:
Use Firebase Console or Cloud Function `createSchoolAdmin`

### 4. Admin Creates Other Users:
Login as admin → User Management → Add New User

## Testing the Flow

1. **Create Admin Account** (via Super Admin or direct Firebase)
2. **Admin Login** → Select school → Dashboard
3. **Create Teacher** → Set name, email, password, role
4. **Logout**
5. **Teacher Login** → Enter credentials → See TeacherDashboard
6. **Verify Isolation** → Teacher cannot see data from other schools

## Troubleshooting

### "Permission Denied" Errors:
- Check custom claims are set correctly
- Verify Firestore rules are deployed
- Ensure `schoolId` matches in all places

### User Cannot Login:
- Verify email/password are correct
- Check Firebase Auth account exists
- Verify custom claims are set
- Check school selection matches user's schoolId

### User Sees Wrong Dashboard:
- Check `role` custom claim
- Verify App.tsx role routing
- Clear browser cache

## Security Best Practices

1. **Never expose `schoolId` to users** - it's automatically set
2. **Always validate `schoolId`** in Cloud Functions
3. **Use custom claims** for role-based access
4. **Test security rules** thoroughly
5. **Audit user creation** events
6. **Enforce strong passwords**
7. **Enable 2FA** for admin accounts (optional)

## Summary

✅ Admin creates users with email and password
✅ Users login via public landing page by selecting their school
✅ Each role has a dedicated dashboard
✅ School isolation enforced at all levels
✅ Cross-school access is prevented
✅ Custom claims enable role-based access control
✅ Firestore rules enforce data security
