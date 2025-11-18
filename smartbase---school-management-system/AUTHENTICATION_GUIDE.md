# Authentication System Guide

## Overview
The SmartBase system now has a fully functional Firebase-based authentication system with separate login portals for different user types.

---

## Login Portals

### 1. **Main Login Portal** (For School Users)
**URL:** https://smartbase-68d40.web.app

**Who uses this:**
- Students
- Parents
- Teachers
- School Admins
- Registration Operators

**How it works:**
1. Users see a public landing page with school feed and announcements
2. Click "Login to Your School" button
3. Search and select their school from the list
4. Enter email and password
5. System verifies:
   - User exists in Firebase Auth
   - User has valid role (student, parent, teacher, admin, regOperator)
   - User belongs to the selected school (except regOperators)
   - User is NOT a super admin
6. Upon successful login, user is routed to their role-specific dashboard

**School Selection:**
- Only **active schools registered in Firestore** appear in the school selector
- Schools are fetched from the `schools` collection with `status: 'active'`
- Search functionality available to filter schools by name

---

### 2. **Super Admin Portal** (For System Administrators)
**URL:** https://smartbase-68d40.web.app/super-admin

**Who uses this:**
- Super Administrators only

**How it works:**
1. Direct access to dedicated super admin login page
2. Enter email and password
3. System verifies:
   - User exists in Firebase Auth
   - User has `superAdmin` custom claim set to `true`
4. Upon successful login, redirected to Super Admin Dashboard
5. Super admins CANNOT login through the main school portal

**Security Features:**
- Dark themed secure portal design
- All login attempts are monitored
- Only users with superAdmin custom claim can access
- Cannot login with regular school accounts

---

## Setting Up Your First Super Admin

### Option 1: Using the Setup Page (Easiest)
1. Open `setup-super-admin.html` in your browser (located in project root)
2. Enter email and password for your super admin account
3. Click "Create Super Admin Account"
4. The page will:
   - Create the Firebase Auth user
   - Call the `setUserRole` cloud function to grant super admin privileges
   - Redirect you to the Super Admin Portal
5. Login with your credentials

### Option 2: Using the Cloud Function Directly
If you already have a Firebase Auth user and want to make them a super admin:

```javascript
const setUserRole = firebase.functions().httpsCallable('setUserRole');
await setUserRole({
  email: 'admin@example.com',
  role: 'superAdmin',
  schoolId: null,
  isFirstSuperAdmin: true
});
```

### Option 3: Using the Node.js Script
1. Update `set-super-admin.js` with the user's email
2. Run: `node set-super-admin.js`

---

## User Roles and Access

### Student / Parent / Teacher / Admin
- Login through main portal
- Select their school
- Must be assigned to a specific school
- Access school-specific features

### Registration Operator
- Login through main portal
- Can access any school (cross-school access)
- Manages user registrations across schools

### Super Admin
- Login through `/super-admin` portal
- Full system access
- Can manage all schools
- Can view audit logs
- Can create/suspend/delete schools

---

## Authentication Flow

### For School Users:
```
1. Visit https://smartbase-68d40.web.app
2. Click "Login to Your School"
3. Search and select school
4. Enter credentials
5. Firebase authenticates user
6. System checks custom claims (role, schoolId)
7. Verifies school access
8. Routes to appropriate dashboard
```

### For Super Admins:
```
1. Visit https://smartbase-68d40.web.app/super-admin
2. Enter credentials
3. Firebase authenticates user
4. System checks superAdmin custom claim
5. Routes to Super Admin Dashboard
```

---

## Security Rules

### Firestore Rules
Current rules grant full access to super admins:
```javascript
match /{document=**} {
  allow read, write: if request.auth.token.superAdmin == true;
}
```

### Custom Claims
Users must have appropriate custom claims set:
- `role`: 'student' | 'parent' | 'teacher' | 'admin' | 'regOperator'
- `schoolId`: ID of the school (null for regOperator and superAdmin)
- `superAdmin`: true (only for super admins)

Claims are set via the `setUserRole` cloud function.

---

## Creating School Users

School admins or super admins can create users through:

1. **Firebase Auth** - Create user account
2. **Cloud Function** - Set custom claims via `setUserRole`
3. **Firestore** - Store user profile data in `users` collection

Example:
```javascript
// 1. Create auth user (done by admin UI or cloud function)
// 2. Set role
const setUserRole = firebase.functions().httpsCallable('setUserRole');
await setUserRole({
  email: 'student@school.com',
  role: 'student',
  schoolId: 'school_id_123',
  isFirstSuperAdmin: false
});

// 3. User can now login through school portal
```

---

## Troubleshooting

### "Access denied. This portal is for Super Admins only."
- You're trying to login to `/super-admin` without super admin privileges
- Solution: Use the main portal or get super admin role assigned

### "You do not have access to this school."
- Your account is registered to a different school
- Solution: Select the correct school from the list

### "Please use the Super Admin portal to login."
- You're a super admin trying to use the school portal
- Solution: Go to https://smartbase-68d40.web.app/super-admin

### School not appearing in list
- School status might not be 'active' in Firestore
- Solution: Check `schools` collection and set `status: 'active'`

### Permission denied errors
- Custom claims not set properly
- Solution: Use `setUserRole` function to set claims and refresh token

---

## URLs Summary

| User Type | Login URL |
|-----------|-----------|
| Students, Parents, Teachers, Admins | https://smartbase-68d40.web.app |
| Super Admins | https://smartbase-68d40.web.app/super-admin |
| First Super Admin Setup | Open `setup-super-admin.html` locally |

---

## Features

✅ Firebase Authentication integration
✅ Role-based access control
✅ Separate super admin portal
✅ Real-time school list from Firestore
✅ School-specific user verification
✅ Custom claims validation
✅ Secure logout functionality
✅ Error handling and user feedback
✅ Loading states and spinners
✅ Responsive design

---

## Next Steps

1. **Create your first super admin** using `setup-super-admin.html`
2. **Create schools** through the Super Admin Dashboard
3. **Add users** to schools with appropriate roles
4. **Test login** for different user types

For support, refer to `DEPLOYMENT_COMPLETE.md` and `PERMISSION_FIX_GUIDE.md`.
