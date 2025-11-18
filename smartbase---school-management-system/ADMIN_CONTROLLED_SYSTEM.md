# SmartBase - Admin-Controlled Account Management System

## 🎯 System Overview

SmartBase implements a **hierarchical admin-controlled account management system** where:

- ✅ **NO public registration** - All accounts are created by administrators
- ✅ **Super Admin** creates schools and school admins
- ✅ **School Admins** create registration operators, teachers, parents, and students
- ✅ **Registration Operators** create teachers, parents, and students (but not other operators)
- ✅ All users login with credentials provided by their administrators
- ✅ Comprehensive account management: create, edit, block, delete, reset passwords

---

## 📊 User Hierarchy

```
┌─────────────────────────────────────────┐
│          SUPER ADMIN                    │
│  - Creates schools                      │
│  - Creates school admins                │
│  - Manages all schools globally         │
│  - Can suspend/delete schools           │
└──────────────┬──────────────────────────┘
               │
               ↓
┌──────────────┴──────────────────────────┐
│          SCHOOL ADMIN                   │
│  - Creates registration operators       │
│  - Creates teachers, parents, students  │
│  - Manages all users in their school    │
│  - Cannot create users for other schools│
└──────────────┬──────────────────────────┘
               │
               ├────────────────────────────┐
               ↓                            ↓
┌──────────────────────────┐   ┌──────────────────────────┐
│  REGISTRATION OPERATOR   │   │   TEACHERS / PARENTS     │
│  - Creates teachers      │   │   / STUDENTS             │
│  - Creates parents       │   │   - Login only           │
│  - Creates students      │   │   - Use system features  │
│  - Cannot create admins  │   │                          │
│    or other operators    │   │                          │
└──────────────────────────┘   └──────────────────────────┘
```

---

## 🔑 User Roles

### 1. **Super Admin**
- **Can:**
  - Create new schools
  - Create school admins
  - View all schools
  - Suspend/activate schools
  - Delete schools
  - Update school details
  
- **Cannot:**
  - Be blocked or deleted
  - Access school-specific features without emergency access

### 2. **School Admin**
- **Can:**
  - Create registration operators
  - Create teachers, parents, students
  - Edit, block, unblock, delete users in their school
  - Reset user passwords
  - View all users in their school
  
- **Cannot:**
  - Create users for other schools
  - Create other admins
  - Be deleted by registration operators

### 3. **Registration Operator**
- **Can:**
  - Create teachers, parents, students
  - Edit, block, unblock user accounts
  - Reset user passwords
  - View users in their school
  
- **Cannot:**
  - Create other registration operators
  - Create or manage admins
  - Delete users (admin permission required)
  - Access other schools

### 4. **Teachers / Parents / Students**
- **Can:**
  - Login with provided credentials
  - Use system features based on role
  - Change their own password
  
- **Cannot:**
  - Create accounts
  - Manage other users
  - Access admin features

---

## 🚀 API Endpoints

### Authentication (Public)

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "uid": "...",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "teacher",
      "schoolId": "school-001"
    },
    "tokens": {
      "accessToken": "...",
      "refreshToken": "...",
      "expiresIn": 3600
    }
  }
}
```

---

### Super Admin Routes (Protected)

**Authorization:** `Bearer <super_admin_token>`

#### Create School
```http
POST /api/super-admin/schools
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "ABC High School",
  "address": "123 Main St",
  "city": "New York",
  "state": "NY",
  "country": "USA",
  "postalCode": "10001",
  "contactEmail": "contact@abcschool.com",
  "contactPhone": "+1234567890"
}
```

#### Create School Admin
```http
POST /api/users/create-admin
Authorization: Bearer <super_admin_token>
Content-Type: application/json

{
  "email": "admin@abcschool.com",
  "firstName": "Jane",
  "lastName": "Smith",
  "schoolId": "school-001",
  "phoneNumber": "+1234567890"
}
```

**Response:**
```json
{
  "success": true,
  "message": "School admin created successfully",
  "data": {
    "user": {
      "uid": "...",
      "email": "admin@abcschool.com",
      "firstName": "Jane",
      "lastName": "Smith",
      "role": "admin",
      "schoolId": "school-001",
      "status": "active"
    },
    "temporaryPassword": "generated-password-123"
  }
}
```

#### Get All Schools
```http
GET /api/super-admin/schools?status=active
Authorization: Bearer <super_admin_token>
```

#### Suspend School
```http
POST /api/super-admin/schools/:schoolId/suspend
Authorization: Bearer <super_admin_token>
Content-Type: application/json

{
  "reason": "Payment overdue"
}
```

---

### User Management Routes (Protected)

**Authorization:** `Bearer <admin_or_registrar_token>`

#### Create User (Teacher/Parent/Student/Registrar)
```http
POST /api/users/create
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "email": "teacher@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "role": "teacher",
  "schoolId": "school-001",
  "phoneNumber": "+1234567890",
  "dateOfBirth": "1990-01-01",
  "address": "123 Teacher Lane"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "user": {
      "uid": "...",
      "email": "teacher@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "teacher",
      "schoolId": "school-001",
      "status": "active"
    },
    "temporaryPassword": "auto-generated-xyz123"
  }
}
```

#### Get School Users
```http
GET /api/users/school/:schoolId?role=teacher&status=active
Authorization: Bearer <admin_token>
```

#### Update User
```http
PUT /api/users/:userId
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "firstName": "Jane",
  "phoneNumber": "+9876543210"
}
```

#### Block User
```http
POST /api/users/:userId/block
Authorization: Bearer <admin_token>
```

#### Unblock User
```http
POST /api/users/:userId/unblock
Authorization: Bearer <admin_token>
```

#### Delete User
```http
DELETE /api/users/:userId
Authorization: Bearer <admin_token>
```

#### Reset User Password (Admin Action)
```http
POST /api/users/:userId/reset-password
Authorization: Bearer <admin_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Password reset successfully",
  "data": {
    "temporaryPassword": "new-temp-password-456"
  }
}
```

---

## 📧 Email Notifications

All users created by admins receive welcome emails with their credentials:

### Welcome Email Template
```
Subject: Welcome to SmartBase - Your Account Details

Hi [FirstName]!

Your account has been created by your administrator.

Login Email: [Email]
Temporary Password: [TempPassword]

Please login and change your password immediately for security purposes.

[Login Button]
```

### Password Reset Email (Admin Action)
```
Subject: Your Password Has Been Reset

Hi [FirstName],

Your password has been reset by an administrator.

New Temporary Password: [TempPassword]

Please login and change your password immediately for security purposes.

If you didn't request this, please contact your administrator immediately.
```

---

## 🔒 Security Features

### 1. **No Public Registration**
- ✅ Public `/register` endpoint removed
- ✅ All user creation through protected admin/registrar endpoints
- ✅ Firestore rules prevent direct user creation

### 2. **Role-Based Access Control (RBAC)**
- ✅ JWT token authentication
- ✅ Role verification middleware
- ✅ School isolation (users can only access their school)
- ✅ Hierarchical permission checking

### 3. **Account Status Management**
- ✅ Active/Blocked/Deleted status
- ✅ Blocked users cannot login
- ✅ Deleted users are soft-deleted (audit trail preserved)
- ✅ All sessions invalidated when account is blocked

### 4. **Password Security**
- ✅ Bcrypt password hashing (10 rounds)
- ✅ Auto-generated strong passwords (16 chars)
- ✅ Force password change on first login
- ✅ Admin-triggered password resets

### 5. **Audit Logging**
- ✅ All admin actions logged
- ✅ User creation/deletion tracked
- ✅ Password resets recorded
- ✅ School management actions logged

---

## 🧪 Testing the System

### Step 1: Create Super Admin Account Manually

```javascript
// Run this in Firebase Console or via backend script
// This is a ONE-TIME setup

import { db } from './config/firebase';
import bcrypt from 'bcryptjs';

const createSuperAdmin = async () => {
  const hashedPassword = await bcrypt.hash('SuperSecurePass123!', 10);
  
  await db.collection('users').add({
    email: 'superadmin@smartbase.com',
    password: hashedPassword,
    firstName: 'Super',
    lastName: 'Admin',
    role: 'super-admin',
    schoolId: null, // Super admin doesn't belong to a school
    status: 'active',
    emailVerified: true,
    passwordChangeRequired: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    refreshTokens: []
  });
};

createSuperAdmin();
```

### Step 2: Login as Super Admin

```bash
curl -X POST http://localhost:5000/api/auth/login \
-H "Content-Type: application/json" \
-d '{"email":"superadmin@smartbase.com","password":"SuperSecurePass123!"}'
```

### Step 3: Create a School

```bash
curl -X POST http://localhost:5000/api/super-admin/schools \
-H "Authorization: Bearer <super_admin_token>" \
-H "Content-Type: application/json" \
-d '{
  "name": "Test High School",
  "address": "123 Test St",
  "city": "Test City",
  "state": "TS",
  "country": "USA",
  "postalCode": "12345",
  "contactEmail": "contact@testschool.com",
  "contactPhone": "+1234567890"
}'
```

### Step 4: Create School Admin

```bash
curl -X POST http://localhost:5000/api/users/create-admin \
-H "Authorization: Bearer <super_admin_token>" \
-H "Content-Type: application/json" \
-d '{
  "email": "admin@testschool.com",
  "firstName": "John",
  "lastName": "Admin",
  "schoolId": "<school_id_from_step3>",
  "phoneNumber": "+1234567890"
}'
```

**Note the temporary password returned!**

### Step 5: Login as School Admin

```bash
curl -X POST http://localhost:5000/api/auth/login \
-H "Content-Type: application/json" \
-d '{
  "email":"admin@testschool.com",
  "password":"<temporary_password_from_step4>"
}'
```

### Step 6: Create Registration Operator

```bash
curl -X POST http://localhost:5000/api/users/create \
-H "Authorization: Bearer <admin_token>" \
-H "Content-Type: application/json" \
-d '{
  "email": "registrar@testschool.com",
  "firstName": "Jane",
  "lastName": "Registrar",
  "role": "registration-operator",
  "schoolId": "<school_id>",
  "phoneNumber": "+1234567890"
}'
```

### Step 7: Create Teachers/Parents/Students

As Admin or Registration Operator:

```bash
curl -X POST http://localhost:5000/api/users/create \
-H "Authorization: Bearer <admin_or_registrar_token>" \
-H "Content-Type: application/json" \
-d '{
  "email": "teacher@testschool.com",
  "firstName": "Bob",
  "lastName": "Teacher",
  "role": "teacher",
  "schoolId": "<school_id>",
  "phoneNumber": "+1234567890"
}'
```

---

## 📱 Mobile App Changes

### Remove Registration Screen

Since users can't self-register, the mobile app should:

1. **Remove** the Sign Up button/screen
2. **Keep** only the Login screen
3. **Add** a message: "Contact your administrator for login credentials"
4. **Implement** password change flow for first-time login

### Example Login Screen

```typescript
// mobile/src/screens/LoginScreen.tsx

function LoginScreen() {
  return (
    <View>
      <Text>SmartBase School Management</Text>
      
      <TextInput placeholder="Email" />
      <TextInput placeholder="Password" secureTextEntry />
      
      <Button title="Login" onPress={handleLogin} />
      
      <Text style={styles.helpText}>
        Don't have credentials? Contact your school administrator.
      </Text>
    </View>
  );
}
```

---

## 🔥 Firebase Deployment

Deploy updated security rules:

```bash
cd C:\Users\DELL\Downloads\smartbase---school-management-system

# Deploy Firestore rules
firebase deploy --only firestore:rules --project smartbase-68d40

# Deploy all Firebase config
firebase deploy --project smartbase-68d40
```

---

## 🎯 Permission Matrix

| Action | Super Admin | School Admin | Registration Operator | Teacher/Parent/Student |
|--------|-------------|--------------|----------------------|------------------------|
| Create School | ✅ | ❌ | ❌ | ❌ |
| Create Admin | ✅ | ❌ | ❌ | ❌ |
| Create Registrar | ❌ | ✅ | ❌ | ❌ |
| Create Teacher | ✅ | ✅ | ✅ | ❌ |
| Create Parent | ✅ | ✅ | ✅ | ❌ |
| Create Student | ✅ | ✅ | ✅ | ❌ |
| Edit User | ✅ | ✅ (same school) | ✅ (same school) | ❌ |
| Block User | ✅ | ✅ (same school) | ✅ (not admin/registrar) | ❌ |
| Delete User | ✅ | ✅ (same school) | ❌ | ❌ |
| Reset Password | ✅ | ✅ (same school) | ✅ (same school) | ❌ |
| Suspend School | ✅ | ❌ | ❌ | ❌ |
| View All Schools | ✅ | ❌ | ❌ | ❌ |

---

## 🚨 Important Notes

1. **Initial Super Admin Setup**
   - Must be created manually or via Firebase console
   - Only one super admin needed initially
   - Super admin can create additional super admins if needed

2. **Password Management**
   - All new users receive auto-generated temporary passwords
   - Users must change password on first login
   - Admins can reset passwords anytime
   - Old sessions invalidated on password change

3. **School Isolation**
   - School admins can only manage users in their school
   - Users cannot see or interact with other schools
   - Super admin has cross-school access

4. **Blocking vs Deleting**
   - **Block**: Temporarily disables account (can be unblocked)
   - **Delete**: Soft-delete, preserves audit trail
   - Blocked users cannot login
   - Deleted users are hidden from normal queries

5. **Email Delivery**
   - Configure SMTP settings in `.env`
   - Emails sent via queue system
   - Failed emails logged for retry

---

## 🎉 System is Ready!

Your SmartBase admin-controlled system is now fully configured with:

✅ No public registration
✅ Hierarchical user management
✅ Role-based access control
✅ Complete CRUD operations for users
✅ School management by super admin
✅ Audit logging for all actions
✅ Email notifications
✅ Secure authentication and authorization
✅ Firebase Firestore backend
✅ Real-time features via WebSocket

**Start the backend:**
```bash
cd backend
npm run dev
```

**Backend running on:** http://localhost:5000

**API Documentation:** See this file for all endpoints!
