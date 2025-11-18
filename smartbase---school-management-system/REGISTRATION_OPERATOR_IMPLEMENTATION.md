# Registration Operator Implementation Requirements

## ✅ Completed Components

### 1. User Types and Interfaces
- `types.ts` includes `regOperator` role
- User interface has `loginId` and `operatorPermissions` fields
- Type definitions support all operator-specific fields

### 2. Cloud Function (createSchoolUser)
- Located in `functions/src/index.ts`
- Validates operator creation (only admin/superAdmin can create)
- Stores `loginId` and `operatorPermissions` permanently in Firestore
- Prevents operators from creating other operators

### 3. API Service
- `src/services/api.ts` includes operator fields in user creation payload
- Sends `loginId` and `operatorPermissions` to cloud function

### 4. Admin UI (AdvancedUserForm)
- Located in `components/dashboard/AdvancedUserForm.tsx`
- Includes Registration Operator tab in user creation modal
- Captures loginId and permissions during creation
- Only visible to admin/superAdmin roles

### 5. Registration Operator Dashboard
- Created in `src/components/registrationOperator/RegistrationOperatorDashboard.tsx`
- Displays operator profile with loginId
- Shows assigned permissions
- Permission-based quick actions
- Placeholder for user management and activity log

---

## 🔨 Missing/Incomplete Components

### 1. **User Management Interface for Operators**

**Status:** Not implemented  
**Priority:** HIGH  
**Description:** Registration operators need a full user management interface to:
- Create new users (students, teachers, parents, staff)
- View list of existing users
- Edit user information
- Deactivate/block users
- Bulk user import

**Files to Create:**
```
src/components/registrationOperator/UserManagement.tsx
src/components/registrationOperator/CreateUserModal.tsx
src/components/registrationOperator/EditUserModal.tsx
src/components/registrationOperator/BulkUserImport.tsx
```

**Firebase Connection:**
- Read from `users` collection filtered by `schoolId`
- Write new users via `createSchoolUser` cloud function
- Update existing users in Firestore
- Enforce `operatorPermissions` checks on all operations

---

### 2. **Audit Logging System**

**Status:** Partially implemented (hook exists but not integrated)  
**Priority:** HIGH  
**Description:** Track all operator actions for accountability

**Existing:** `src/hooks/useAuditLogs.ts` exists but needs integration

**Files to Create/Update:**
```
src/services/auditLog.service.ts (create log entries)
src/components/registrationOperator/ActivityLog.tsx (display logs)
```

**Firebase Connection:**
- Collection: `auditLogs`
- Document structure:
```typescript
{
  id: string;
  operatorId: string;
  operatorLoginId: string;
  operatorName: string;
  action: 'create_user' | 'update_user' | 'delete_user' | 'view_payment' | 'generate_report';
  targetType: 'student' | 'teacher' | 'parent' | 'staff';
  targetId: string;
  targetName: string;
  timestamp: Timestamp;
  schoolId: string;
  metadata: object; // Additional context
}
```

**Implementation:**
```typescript
// Log every operator action
const logActivity = async (action: string, targetType: string, targetId: string) => {
  await addDoc(collection(db, 'auditLogs'), {
    operatorId: user.uid,
    operatorLoginId: user.loginId,
    operatorName: `${user.firstName} ${user.lastName}`,
    action,
    targetType,
    targetId,
    timestamp: Timestamp.now(),
    schoolId: user.schoolId,
  });
};
```

---

### 3. **Firestore Security Rules for Operators**

**Status:** Needs to be added/verified  
**Priority:** HIGH  
**Description:** Enforce operator permissions at database level

**File to Update:** `firestore.rules`

**Required Rules:**
```javascript
// Registration Operator Rules
match /users/{userId} {
  // Operators can read users in their school
  allow read: if isOperator() && 
                 resource.data.schoolId == getUser().schoolId;
  
  // Operators can create students, teachers, parents, staff
  // BUT cannot create other operators
  allow create: if isOperator() && 
                   hasPermission('create_users') &&
                   request.resource.data.schoolId == getUser().schoolId &&
                   request.resource.data.role != 'regOperator' &&
                   request.resource.data.role != 'admin' &&
                   request.resource.data.role != 'superAdmin';
  
  // Operators can update users they have permission to manage
  allow update: if isOperator() && 
                   hasPermission('manage_users') &&
                   resource.data.schoolId == getUser().schoolId &&
                   resource.data.role != 'admin' &&
                   resource.data.role != 'superAdmin';
  
  // Operators cannot delete users (only admins can)
  allow delete: if false;
}

// Audit Logs - operators can only read their own logs
match /auditLogs/{logId} {
  allow read: if isOperator() && 
                 resource.data.operatorId == request.auth.uid;
  allow write: if false; // Audit logs written via cloud functions only
}

// Helper functions
function isOperator() {
  return request.auth != null && 
         getUser().role == 'regOperator';
}

function hasPermission(permission) {
  return getUser().operatorPermissions.hasAny([permission, 'all']);
}

function getUser() {
  return get(/databases/$(database)/documents/users/$(request.auth.uid)).data;
}
```

---

### 4. **Permission Enforcement Middleware**

**Status:** Not implemented  
**Priority:** HIGH  
**Description:** Client-side and server-side permission checks

**Files to Create:**
```
src/hooks/usePermissions.ts (client-side permission checks)
functions/src/middleware/operatorPermissions.ts (server-side validation)
```

**Implementation - Client Hook:**
```typescript
// src/hooks/usePermissions.ts
import { useAuth } from '../context/AuthContext';

export const usePermissions = () => {
  const { user } = useAuth();
  
  const hasPermission = (permission: string): boolean => {
    if (!user || user.role !== 'regOperator') return false;
    const permissions = user.operatorPermissions || [];
    return permissions.includes(permission) || permissions.includes('all');
  };
  
  const canCreateUsers = () => hasPermission('create_users');
  const canManageStudents = () => hasPermission('manage_students');
  const canViewPayments = () => hasPermission('view_payments');
  const canManageAttendance = () => hasPermission('manage_attendance');
  const canGenerateReports = () => hasPermission('generate_reports');
  const canManageDocuments = () => hasPermission('manage_documents');
  
  return {
    hasPermission,
    canCreateUsers,
    canManageStudents,
    canViewPayments,
    canManageAttendance,
    canGenerateReports,
    canManageDocuments,
  };
};
```

**Implementation - Cloud Function Middleware:**
```typescript
// functions/src/middleware/operatorPermissions.ts
export const validateOperatorPermission = async (
  operatorId: string,
  requiredPermission: string
): Promise<boolean> => {
  const userDoc = await admin.firestore()
    .collection('users')
    .doc(operatorId)
    .get();
  
  if (!userDoc.exists) return false;
  
  const userData = userDoc.data();
  if (userData.role !== 'regOperator') return false;
  
  const permissions = userData.operatorPermissions || [];
  return permissions.includes(requiredPermission) || permissions.includes('all');
};
```

---

### 5. **Enhanced Cloud Functions for Operator Actions**

**Status:** Basic validation exists, needs expansion  
**Priority:** MEDIUM  
**Description:** Server-side functions that validate operator permissions

**Files to Create/Update:**
```
functions/src/operators/createUserAsOperator.ts
functions/src/operators/updateUserAsOperator.ts
functions/src/operators/generateReportAsOperator.ts
```

**Example Implementation:**
```typescript
export const createUserAsOperator = functions.https.onCall(async (data, context) => {
  // 1. Verify authenticated
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be logged in');
  }
  
  // 2. Get operator data
  const operatorDoc = await admin.firestore()
    .collection('users')
    .doc(context.auth.uid)
    .get();
  
  const operator = operatorDoc.data();
  
  // 3. Verify is operator
  if (!operator || operator.role !== 'regOperator') {
    throw new functions.https.HttpsError('permission-denied', 'Not an operator');
  }
  
  // 4. Verify has permission
  if (!operator.operatorPermissions?.includes('create_users') && 
      !operator.operatorPermissions?.includes('all')) {
    throw new functions.https.HttpsError('permission-denied', 'No create_users permission');
  }
  
  // 5. Verify not trying to create operator/admin
  if (['regOperator', 'admin', 'superAdmin'].includes(data.role)) {
    throw new functions.https.HttpsError('permission-denied', 'Cannot create operator or admin');
  }
  
  // 6. Create user via existing createSchoolUser function
  const result = await createSchoolUser(data, context);
  
  // 7. Log activity
  await admin.firestore().collection('auditLogs').add({
    operatorId: context.auth.uid,
    operatorLoginId: operator.loginId,
    operatorName: `${operator.firstName} ${operator.lastName}`,
    action: 'create_user',
    targetType: data.role,
    targetId: result.uid,
    targetName: `${data.firstName} ${data.lastName}`,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
    schoolId: operator.schoolId,
  });
  
  return result;
});
```

---

### 6. **Operator-Specific Routing**

**Status:** Not implemented  
**Priority:** MEDIUM  
**Description:** Route operators to their dashboard after login

**File to Update:** `src/App.tsx` or router configuration

**Implementation:**
```typescript
// Redirect based on role after login
const getDashboardRoute = (role: UserRole): string => {
  switch (role) {
    case 'student': return '/student/dashboard';
    case 'teacher': return '/teacher/dashboard';
    case 'parent': return '/parent/dashboard';
    case 'staff': return '/staff/dashboard';
    case 'regOperator': return '/operator/dashboard';
    case 'admin': return '/admin/dashboard';
    case 'superAdmin': return '/superadmin/dashboard';
    default: return '/';
  }
};
```

---

### 7. **Multi-Operator Support Verification**

**Status:** Needs testing  
**Priority:** MEDIUM  
**Description:** Ensure multiple operators can work simultaneously

**What to Verify:**
- Multiple operators can be created for same school ✓ (cloud function allows this)
- Each operator has unique loginId ✓ (validation in cloud function)
- Each operator logs in with their own email/password ✓ (uses Firebase Auth)
- Operators share same dashboard interface ✓ (same component)
- Operators see same school data ✓ (filtered by schoolId)
- Operator actions are individually tracked ✓ (via loginId in audit logs)

**Test Scenarios:**
1. Create Operator A with loginId "OPR001"
2. Create Operator B with loginId "OPR002"
3. Both log in separately
4. Both create a student
5. Check audit logs show correct loginId for each action
6. Verify both operators see all users in the school

---

### 8. **Bulk User Import Feature**

**Status:** Not implemented  
**Priority:** LOW  
**Description:** Allow operators to import multiple users via CSV/Excel

**Files to Create:**
```
src/components/registrationOperator/BulkImport.tsx
src/services/bulkImport.service.ts
functions/src/operators/bulkCreateUsers.ts
```

**Features:**
- Upload CSV/Excel file
- Preview data before import
- Validate all rows
- Show import progress
- Handle errors gracefully
- Generate import report

---

### 9. **Reports Generation Interface**

**Status:** Not implemented  
**Priority:** MEDIUM  
**Description:** Allow operators with `generate_reports` permission to create reports

**Files to Create:**
```
src/components/registrationOperator/ReportGenerator.tsx
src/components/registrationOperator/ReportTemplates.tsx
functions/src/reports/generateReport.ts
```

**Report Types:**
- Student enrollment report
- Attendance report
- Payment report
- User activity report

---

### 10. **Document Management Interface**

**Status:** Not implemented  
**Priority:** LOW  
**Description:** Allow operators to upload/manage school documents

**Files to Create:**
```
src/components/registrationOperator/DocumentManager.tsx
src/services/document.service.ts
```

**Features:**
- Upload documents to Firebase Storage
- Categorize documents
- Search documents
- Download documents
- Delete documents (if permitted)

---

## Summary Checklist

### Critical (Must Have)
- [ ] User Management Interface
- [ ] Audit Logging Integration
- [ ] Firestore Security Rules
- [ ] Permission Enforcement Hook
- [ ] Operator Routing

### Important (Should Have)
- [ ] Enhanced Cloud Functions
- [ ] Multi-Operator Testing
- [ ] Reports Generation
- [ ] Permission Middleware

### Nice to Have
- [ ] Bulk Import
- [ ] Document Management
- [ ] Advanced Analytics

---

## Testing Recommendations

1. **Unit Tests:**
   - Permission checking logic
   - Audit log creation
   - User creation validation

2. **Integration Tests:**
   - Operator login flow
   - User creation by operator
   - Permission enforcement
   - Audit log recording

3. **End-to-End Tests:**
   - Complete operator workflow
   - Multi-operator scenarios
   - Permission-based UI rendering

4. **Security Tests:**
   - Attempt to create operator as operator (should fail)
   - Attempt to access admin functions (should fail)
   - Attempt to modify other school's data (should fail)

---

## Next Steps

1. Implement User Management interface (highest priority)
2. Integrate audit logging throughout the system
3. Update Firestore security rules
4. Create permission enforcement hook
5. Test multi-operator scenarios
6. Add remaining features incrementally
