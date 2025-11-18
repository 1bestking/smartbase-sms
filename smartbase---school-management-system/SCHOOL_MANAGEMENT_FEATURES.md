# School Management System - Multi-Tenancy Features

## Overview
This document describes the comprehensive multi-tenancy school management features implemented in the SmartBase platform. Each school operates as an independent, isolated portal with its own data, users, and customization options.

---

## 🎯 Key Features Implemented

### 1. **School Creation with Logo Upload**
Super Admins can now create schools with complete branding capabilities:

#### Features:
- ✅ **Logo/Profile Picture Upload**: Schools can upload custom logos during creation
- ✅ **Unique School ID**: Each school receives a unique, non-duplicable ID (Firestore document ID)
- ✅ **Complete School Information**: Name, address, contact details, motto, subscription plan
- ✅ **Admin Account Creation**: Automatically creates an admin account for the school
- ✅ **Firebase Storage Integration**: Logos are stored in Firebase Storage at `schools/logos/`

#### Location:
- **Component**: `components/superadmin/SchoolCreationModal.tsx`
- **Backend Function**: `functions/src/index.ts` → `createSchoolAdmin()`

#### How to Use:
1. Super Admin logs in and navigates to "School Management"
2. Clicks "Create School" button
3. Fills in school details on Step 1:
   - Uploads school logo (recommended: 200x200px minimum)
   - Enters school name, address, contact info, motto
   - Selects subscription plan
4. Proceeds to Step 2 to create the admin account:
   - Admin's first name, last name, email
   - Temporary password (admin can change later)
   - Phone number (optional)
5. Submits the form to create both school and admin account

---

### 2. **School Selection Modal on Login**
Users are greeted with a beautiful school selection interface before logging in:

#### Features:
- ✅ **Visual School Directory**: Displays all active schools with logos and descriptions
- ✅ **Search Functionality**: Users can search schools by name or location
- ✅ **Responsive Design**: Works on all device sizes
- ✅ **Real-time Data**: Fetches schools from Firestore dynamically
- ✅ **Smooth Transitions**: Animated slideshow on school login pages

#### Location:
- **Component**: `components/landing/PublicLandingPage.tsx`
- **School Selection Modal**: Built-in modal with grid layout

#### User Flow:
1. User visits the platform
2. Sees the public feed with announcements and achievements
3. Clicks "Login to Your School"
4. School selection modal appears showing:
   - School logos
   - School names
   - Descriptions
   - Addresses
5. User selects their school
6. Redirected to school-specific login page
7. Authenticates with email/password

---

### 3. **Data Isolation & Multi-Tenancy**
Each school operates in complete isolation:

#### Security Features:
- ✅ **Firestore Security Rules**: Enforces school-level data isolation
- ✅ **Role-Based Access Control (RBAC)**: Users can only access data from their school
- ✅ **Custom Claims**: `schoolId` stored in Firebase Auth custom claims
- ✅ **Query Filtering**: All database queries automatically filter by `schoolId`

#### Security Rules Location:
- **File**: `firestore.rules`
- **Key Functions**:
  ```javascript
  function getUserSchoolId() {
    return request.auth.token.schoolId;
  }
  
  function isSameSchool(schoolId) {
    return isAuthenticated() && getUserSchoolId() == schoolId;
  }
  ```

#### Data Collections Protected:
- ✅ Users
- ✅ Grades
- ✅ Assignments
- ✅ Attendance
- ✅ Payments
- ✅ Library Resources
- ✅ Announcements
- ✅ Elections
- ✅ Classes

---

### 4. **Unique School IDs**
Every school has a globally unique identifier:

#### Implementation:
- **ID Generation**: Firestore automatically generates unique document IDs
- **Format**: Alphanumeric string (e.g., `ABC123XYZ456`)
- **Storage**:
  - Firebase Auth custom claims: `token.schoolId`
  - Firestore user documents: `users/{userId}/schoolId`
  - All school-related data: `{collection}/{docId}/schoolId`

#### Usage in Code:
```typescript
// When creating a school
const schoolRef = await addDoc(collection(db, 'schools'), {
  name: schoolName,
  logo: logoUrl,
  // ... other fields
});
const uniqueSchoolId = schoolRef.id; // ← This is unique!

// When creating admin
await createSchoolAdminFunction({
  email: adminEmail,
  schoolId: uniqueSchoolId, // ← Linked to school
});
```

---

### 5. **Advanced Login Page Customization**
Super Admins can customize each school's login experience:

#### Features:
- ✅ **Custom Background Images**: Upload slideshow images
- ✅ **School Logo Display**: Prominently featured on login page
- ✅ **Custom Colors & Branding**: Theme customization (via LoginPageCustomizer)
- ✅ **School-Specific UI**: Each school has unique login appearance

#### Location:
- **Component**: `components/superadmin/LoginPageCustomizer.tsx`
- **Usage**: Super Admin Dashboard → School Management → Select School → "Customize Login"

---

## 📊 Database Structure

### Schools Collection
```
schools/{schoolId}
  ├── name: string
  ├── logo: string (Firebase Storage URL)
  ├── address: string
  ├── contactNumber: string
  ├── email: string
  ├── motto: string
  ├── status: 'active' | 'suspended'
  ├── plan: 'basic' | 'standard' | 'premium' | 'enterprise'
  ├── storageUsed: number
  ├── createdAt: Timestamp
  └── updatedAt: Timestamp
```

### Users Collection
```
users/{userId}
  ├── email: string
  ├── firstName: string
  ├── lastName: string
  ├── role: UserRole
  ├── schoolId: string ← KEY FIELD FOR ISOLATION
  ├── avatar: string
  ├── status: 'Active' | 'Inactive' | 'Blocked'
  └── ... (role-specific fields)
```

---

## 🔐 Authentication Flow

### 1. User Perspective:
```
Public Landing Page
    ↓
Click "Login to Your School"
    ↓
School Selection Modal (shows all active schools)
    ↓
Select School
    ↓
School-Specific Login Page
    ↓
Enter Email & Password
    ↓
Firebase Authentication
    ↓
Verify schoolId matches selected school
    ↓
Access Granted → School Dashboard
```

### 2. Super Admin Perspective:
```
Navigate to /super-admin
    ↓
Super Admin Login Page
    ↓
Enter Credentials
    ↓
Verify superAdmin claim
    ↓
Super Admin Dashboard
    ↓
Access to ALL schools
```

---

## 🛠️ Technical Implementation Details

### Firebase Storage Structure
```
schools/
  └── logos/
      ├── 1234567890_school_logo.png
      ├── 1234567891_another_school.jpg
      └── ...
```

### Custom Claims Structure
```javascript
{
  role: 'admin' | 'teacher' | 'student' | 'parent' | 'regOperator' | 'superAdmin',
  schoolId: 'ABC123XYZ456', // null for super admins
  superAdmin: true // only for super admins
}
```

### Key Functions

#### School Creation
**File**: `components/superadmin/SchoolCreationModal.tsx`
```typescript
const handleCreateSchool = async (e: React.FormEvent) => {
  // 1. Upload logo to Firebase Storage
  const logoUrl = await uploadLogoToStorage(logoFile);
  
  // 2. Create school in Firestore
  const schoolRef = await addDoc(collection(db, 'schools'), {
    name: schoolName,
    logo: logoUrl,
    // ... other fields
  });
  const schoolId = schoolRef.id; // ← Unique ID
  
  // 3. Create admin account with schoolId
  await createSchoolAdminFunction({
    email: adminEmail,
    password: adminPassword,
    schoolId: schoolId, // ← Links admin to school
  });
};
```

#### School Selection
**File**: `components/landing/PublicLandingPage.tsx`
```typescript
useEffect(() => {
  const fetchSchools = async () => {
    const schoolsRef = collection(db, 'schools');
    const q = query(schoolsRef, where('status', '==', 'active'));
    const snapshot = await getDocs(q);
    
    const schools = snapshot.docs.map(doc => ({
      id: doc.id, // ← Unique school ID
      name: doc.data().name,
      logo: doc.data().logo,
      // ... other fields
    }));
    
    setSchools(schools);
  };
  fetchSchools();
}, []);
```

#### Authentication with School Verification
**File**: `components/landing/PublicLandingPage.tsx` → `SchoolLoginPage`
```typescript
const handleLogin = async (e: React.FormEvent) => {
  // 1. Sign in with Firebase
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  
  // 2. Get custom claims
  const idTokenResult = await userCredential.user.getIdTokenResult();
  const userSchoolId = idTokenResult.claims.schoolId;
  
  // 3. Verify user belongs to selected school
  if (userSchoolId !== selectedSchool.id) {
    await auth.signOut();
    setError('You do not have access to this school');
    return;
  }
  
  // 4. Grant access
  onLogin(selectedSchool.id);
};
```

---

## 🚀 Deployment Instructions

### 1. Firebase Configuration
Ensure Firebase services are properly initialized:
- ✅ Authentication
- ✅ Firestore Database
- ✅ Cloud Storage
- ✅ Cloud Functions

### 2. Security Rules Deployment
```bash
firebase deploy --only firestore:rules
```

### 3. Cloud Functions Deployment
```bash
cd functions
npm install
firebase deploy --only functions
```

### 4. Frontend Deployment
```bash
npm run build
firebase deploy --only hosting
```

---

## 📱 User Roles & Permissions

### Super Admin
- ✅ Create/edit/delete schools
- ✅ Customize school login pages
- ✅ View all schools and their data
- ✅ Create school admins
- ✅ Access platform-wide analytics
- ❌ Cannot access individual school portals (must login as school user)

### School Admin
- ✅ Manage users within their school
- ✅ View school analytics
- ✅ Customize school settings
- ✅ Create teachers, students, parents, staff, operators
- ❌ Cannot access other schools' data
- ❌ Cannot create other schools

### Teachers, Students, Parents, Staff
- ✅ Access their own school's portal
- ✅ View data relevant to their role
- ❌ Cannot access other schools
- ❌ Cannot see platform-wide data

---

## 🔍 Testing Checklist

### School Creation
- [ ] Super admin can create a school with logo
- [ ] Logo uploads successfully to Firebase Storage
- [ ] Unique school ID is generated
- [ ] Admin account is created with correct claims
- [ ] School appears in school selection modal

### School Selection & Login
- [ ] Public landing page displays all active schools
- [ ] Search functionality works
- [ ] Selecting a school shows correct login page
- [ ] School logo displays on login page
- [ ] Authentication verifies schoolId correctly
- [ ] Users from different schools cannot cross-access

### Data Isolation
- [ ] Users can only see data from their school
- [ ] Firestore queries automatically filter by schoolId
- [ ] Security rules prevent cross-school access
- [ ] Audit logs track all school operations

---

## 🎨 UI/UX Highlights

### School Selection Modal
- **Search Bar**: Real-time filtering
- **Grid Layout**: 2 columns on desktop, 1 on mobile
- **Hover Effects**: Schools cards enlarge and highlight
- **Logos**: High-quality display with fallback avatars
- **Responsive**: Works on all screen sizes

### School Login Page
- **Left Panel**: Animated slideshow (desktop only)
- **Right Panel**: Login form with school logo
- **Remember Me**: Checkbox for convenience
- **Back Button**: Return to school selection
- **Error Handling**: Clear error messages

### Super Admin Dashboard
- **School Management**: Grid view of all schools
- **Quick Actions**: Create, edit, suspend, delete
- **Login Customization**: Visual editor for login pages
- **Statistics**: Platform-wide metrics

---

## 📈 Future Enhancements

### Planned Features:
1. **Custom Subdomains**: `school-name.smartbase.com`
2. **White-Label Options**: Complete platform rebranding per school
3. **Multi-Language Support**: Different languages per school
4. **Advanced Analytics**: School-specific dashboards
5. **Inter-School Competitions**: Optional cross-school features
6. **Bulk School Import**: CSV upload for multiple schools

---

## 🐛 Troubleshooting

### Issue: School not appearing in selection modal
**Solution**: Check if school status is 'active' in Firestore

### Issue: Login fails with "You do not have access to this school"
**Solution**: Verify user's `schoolId` custom claim matches the selected school

### Issue: Logo not displaying
**Solution**: Check Firebase Storage rules and ensure logo URL is accessible

### Issue: Super admin cannot create schools
**Solution**: Verify `superAdmin: true` in custom claims

---

## 📞 Support

For questions or issues:
1. Check Firestore audit logs
2. Review browser console for errors
3. Verify Firebase service configurations
4. Check security rules are deployed

---

**Last Updated**: January 2025  
**Version**: 1.0.0  
**Platform**: SmartBase School Management System
