# User Management Guide

## Overview
This document describes the user management functionality available to Admin and Super Admin accounts, including block, unblock, delete, and disable features.

## Features Implemented

### 1. **Block User** 🚫
**Who can do this:** Admin, Registration Operator, Super Admin

**What it does:**
- Sets user status to `blocked` in Firestore
- Disables the user's Firebase Authentication account
- Prevents the user from logging in
- Creates an audit log entry

**How to use:**
1. Navigate to **User Management** in the dashboard
2. Find the user you want to block
3. Click the **Block** button (lock icon with slash)
4. Confirm the action
5. User status will change to "Blocked"

**Restrictions:**
- Cannot block Super Admin users
- Admins can only block users in their own school
- Reg Operators can only block users in their own school

---

### 2. **Unblock User** ✅
**Who can do this:** Admin, Registration Operator, Super Admin

**What it does:**
- Sets user status to `active` in Firestore
- Re-enables the user's Firebase Authentication account
- Allows the user to log in again
- Creates an audit log entry

**How to use:**
1. Navigate to **User Management** in the dashboard
2. Find the blocked user
3. Click the **Unblock** button (open lock icon)
4. Confirm the action
5. User status will change to "Active"

**Restrictions:**
- Can only unblock users who are currently blocked
- Same school restrictions apply

---

### 3. **Delete User** 🗑️
**Who can do this:** Admin, Super Admin

**What it does:**
- Performs a **soft delete** (marks as deleted, doesn't remove from database)
- Sets user status to `deleted` in Firestore
- Disables the user's Firebase Authentication account
- Adds `deletedAt` timestamp and `deletedBy` field
- Creates an audit log entry
- User is filtered out from all queries (useUsers hook filters deleted users)

**How to use:**
1. Navigate to **User Management** in the dashboard
2. Find the user you want to delete
3. Click the **Delete** button (trash icon)
4. Confirm the action with the warning dialog
5. User will be removed from the list

**Restrictions:**
- Cannot delete Super Admin users
- Cannot delete your own account
- Admins can only delete users in their own school
- Registration Operators **cannot** delete users (only Admins and Super Admins)

**Important Notes:**
- This is a **soft delete** - data is preserved in Firestore
- Deleted users cannot log in
- Deleted users don't appear in user lists
- To permanently remove data, use Firebase Console (not recommended)

---

### 4. **Disable User** ❌
**Who can do this:** Admin, Super Admin

**What it does:**
- Same as **Block User** functionality
- The "Disable" term is synonymous with "Block" in this system

**How to use:**
- See "Block User" above

---

## Cloud Functions

### `toggleUserStatus`
**Purpose:** Toggle user between active and blocked status

**Parameters:**
```typescript
{
  userId: string,      // Firebase Auth UID
  status: 'active' | 'blocked'
}
```

**Returns:**
```typescript
{
  success: boolean,
  message: string
}
```

**Permissions:**
- Admin (own school only)
- Registration Operator (own school only)
- Super Admin (all schools)

---

### `deleteSchoolUser`
**Purpose:** Soft delete a user

**Parameters:**
```typescript
{
  userId: string       // Firebase Auth UID
}
```

**Returns:**
```typescript
{
  success: boolean,
  message: string
}
```

**Permissions:**
- Admin (own school only)
- Super Admin (all schools)

**Prevents:**
- Deleting Super Admins
- Deleting your own account

---

### `updateSchoolUser`
**Purpose:** Update user information

**Parameters:**
```typescript
{
  userId: string,
  updates: {
    firstName?: string,
    lastName?: string,
    phoneNumber?: string,
    grade?: number,
    avatar?: string
  }
}
```

**Returns:**
```typescript
{
  success: boolean,
  message: string
}
```

**Permissions:**
- Admin (own school only)
- Registration Operator (own school only)
- Super Admin (all schools)

**Allowed Fields:**
- firstName
- lastName
- phoneNumber
- grade
- avatar

**Prevents:**
- Modifying Super Admins (unless you are a Super Admin)

---

## User Status Values

| Status | Description | Can Login? | Visible in Lists? |
|--------|-------------|------------|-------------------|
| `active` | Normal user | ✅ Yes | ✅ Yes |
| `blocked` | Blocked/Disabled | ❌ No | ✅ Yes (with indicator) |
| `deleted` | Soft deleted | ❌ No | ❌ No (filtered out) |
| `pending` | Not yet activated | ❌ No | ✅ Yes |

---

## Audit Logs

All user management actions are logged to the `audit_logs` collection:

**Logged Actions:**
- `USER_BLOCKED` - When a user is blocked
- `USER_UNBLOCKED` - When a user is unblocked
- `USER_DELETED` - When a user is deleted
- `USER_UPDATED` - When user info is updated
- `USER_CREATED` - When a new user is created

**Audit Log Structure:**
```typescript
{
  action: string,           // Action type
  performedBy: string,      // UID of user who performed action
  performedByRole: string,  // Role of performer
  targetUserId: string,     // UID of affected user
  targetUserEmail: string,  // Email of affected user
  targetUserRole: string,   // Role of affected user
  schoolId: string,         // School ID
  timestamp: Timestamp,     // When action occurred
  metadata?: object         // Additional action-specific data
}
```

**Who can view audit logs:**
- Super Admins only

---

## Error Handling

### Common Errors:

**"Insufficient permissions"**
- You don't have the required role to perform this action
- Solution: Verify your account has Admin or Super Admin role

**"You can only manage users in your own school"**
- Trying to manage a user from a different school
- Solution: Admins can only manage users in their own school. Super Admins can manage all schools.

**"Cannot block/delete super admin users"**
- Trying to block or delete a Super Admin
- Solution: Super Admin accounts cannot be blocked or deleted by regular admins

**"Cannot delete your own account"**
- Trying to delete yourself
- Solution: Ask another admin to delete your account if needed

**"User not found"**
- The user ID doesn't exist
- Solution: Refresh the page and try again

---

## UI Components

### ManageUsers Component
**Location:** `components/dashboard/ManageUsers.tsx`

**Features:**
- User list with search and filtering
- Block/Unblock button (lock icons)
- Delete button (trash icon)
- Edit button (pencil icon)
- View details button (eye icon)

**User Table Columns:**
- Avatar & Name
- Email
- Role
- Status badge
- Last Login
- Actions (Edit, Block/Unblock, Delete)

### Status Badges

**Active:** Green badge
**Blocked:** Red badge  
**Pending:** Yellow badge

---

## Testing Checklist

### As Admin:
- [ ] Block a user in my school
- [ ] Unblock a user in my school
- [ ] Delete a user in my school
- [ ] Try to block a user from another school (should fail)
- [ ] Try to delete a Super Admin (should fail)
- [ ] Try to delete myself (should fail)
- [ ] Verify blocked user cannot log in
- [ ] Verify deleted user cannot log in
- [ ] Verify deleted user doesn't appear in user list

### As Super Admin:
- [ ] Block a user in any school
- [ ] Unblock a user in any school
- [ ] Delete a user in any school
- [ ] Verify audit logs are created
- [ ] View all audit logs

### As Registration Operator:
- [ ] Block a user in my school
- [ ] Unblock a user in my school
- [ ] Verify I cannot delete users (button should be hidden or disabled)
- [ ] Try to manage users from another school (should fail)

---

## Security Notes

1. **Authentication Required:** All operations require valid Firebase authentication

2. **Role-Based Access:** Operations are restricted by user role and school

3. **Soft Deletes:** Users are never permanently deleted from Firestore, only marked as deleted

4. **Audit Trail:** All actions are logged for accountability

5. **Firebase Auth Integration:** Both Firestore and Firebase Authentication are updated together

6. **School Isolation:** Admins can only manage users in their own school (except Super Admins)

7. **Protection Against Self-Deletion:** Users cannot delete their own accounts

8. **Super Admin Protection:** Super Admin accounts cannot be blocked or deleted by regular admins

---

## Troubleshooting

### User can still log in after blocking:
- Check Firestore status field is set to `blocked`
- Check Firebase Auth account is disabled
- User may have cached session - they need to log out and try logging in again

### Deleted user still appears:
- Check if useUsers hook is filtering deleted users
- Verify query doesn't include `status !== 'deleted'` users
- Clear browser cache and refresh

### Permission denied errors:
- Verify Cloud Functions are deployed: `firebase deploy --only functions`
- Check Firestore rules allow the operation
- Verify user has correct role in custom claims

### Audit logs not appearing:
- Verify you're logged in as Super Admin
- Check Firestore Console for `audit_logs` collection
- Verify Firestore rules allow Super Admins to read audit_logs

---

## Related Files

**Frontend:**
- `components/dashboard/ManageUsers.tsx` - Main UI
- `src/hooks/useUsers.ts` - User management hook
- `src/services/api.ts` - API service layer

**Backend:**
- `functions/src/index.ts` - Cloud Functions
- `firestore.rules` - Security rules

**Documentation:**
- `AUTHENTICATION_FLOW.md` - User authentication flow
- `USER_PROFILES.md` - User profile management
- `FIREBASE_DATA_MIGRATION.md` - Firebase data usage

---

## Future Enhancements

- [ ] Hard delete functionality (permanent removal)
- [ ] Bulk operations (block/delete multiple users at once)
- [ ] User suspension with automatic unblock date
- [ ] Email notifications when user is blocked/unblocked
- [ ] Password reset functionality
- [ ] Export audit logs to CSV
- [ ] User activity monitoring
- [ ] Account recovery for deleted users
