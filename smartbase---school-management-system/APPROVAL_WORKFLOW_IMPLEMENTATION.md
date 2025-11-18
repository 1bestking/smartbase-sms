# Registration Operator Approval Workflow - Implementation Guide

## ✅ What Has Been Created

### 1. Type Definitions (`src/types/approvalRequest.ts`)
- ✅ `ApprovalRequest` interface
- ✅ `ApprovalRequestType` types (user_edit, user_delete, user_status_change)
- ✅ `ApprovalStatus` types (pending, approved, rejected, cancelled)
- ✅ Helper interfaces for creating and reviewing requests

### 2. Approval Request Service (`src/services/approvalRequestService.ts`)
- ✅ `createApprovalRequest()` - Create new approval requests
- ✅ `getPendingApprovalRequests()` - Get pending requests for admins
- ✅ `getAllApprovalRequests()` - Get all requests
- ✅ `getMyApprovalRequests()` - Get requests created by specific user
- ✅ `approveRequest()` - Approve a request
- ✅ `rejectRequest()` - Reject a request
- ✅ `markRequestExecuted()` - Mark request as executed
- ✅ `cancelRequest()` - Cancel a request

### 3. Admin Requests Page (`src/components/admin/AdminRequests.tsx`)
- ✅ Full UI for viewing approval requests
- ✅ Stats cards showing pending/approved/rejected counts
- ✅ Filter by pending or all requests
- ✅ Approve/Reject buttons with confirmation
- ✅ Execute approved requests automatically
- ✅ Display before/after changes
- ✅ Show request history

---

## 🔧 What Still Needs to Be Done

### Step 1: Add Route to Admin Dashboard

**File:** `src/components/admin/AdminDashboard.tsx`

Add a link to the Requests page in the admin navigation:

```typescript
// Add this to the navigation menu
<Link
  to="/admin/requests"
  className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-blue-50"
>
  <span className="text-2xl">📋</span>
  <div>
    <p className="font-semibold">Approval Requests</p>
    <p className="text-sm text-gray-600">Review operator requests</p>
  </div>
</Link>
```

### Step 2: Add Route to App Router

**File:** `src/App.tsx`

```typescript
import AdminRequests from './components/admin/AdminRequests';

// Add this route
<Route path="/admin/requests" element={<AdminRequests />} />
```

### Step 3: Update Registration Operator User Management

**File:** `src/components/registrationOperator/ManageUsers.tsx` or `UserManagement.tsx`

Replace direct actions with approval request creation:

```typescript
import { createApprovalRequest } from '../../services/approvalRequestService';

// Instead of deleteUser(), do this:
const handleDelete = async (userId: string, user: any) => {
  try {
    await createApprovalRequest({
      type: 'user_delete',
      schoolId: currentUser.schoolId!,
      requestedBy: currentUser.id!,
      requestedByName: `${currentUser.firstName} ${currentUser.lastName}`,
      requestedByEmail: currentUser.email!,
      targetUserId: userId,
      targetUserName: `${user.firstName} ${user.lastName}`,
      targetUserEmail: user.email,
      targetUserRole: user.role,
      requestTitle: `Delete User: ${user.firstName} ${user.lastName}`,
      requestDescription: `Request to delete ${user.role} user ${user.email}`,
    });
    
    alert('✅ Delete request submitted! Waiting for admin approval.');
  } catch (error) {
    alert('Failed to submit request');
  }
};

// Instead of updateUser(), do this:
const handleEdit = async (userId: string, before: any, after: any) => {
  try {
    await createApprovalRequest({
      type: 'user_edit',
      schoolId: currentUser.schoolId!,
      requestedBy: currentUser.id!,
      requestedByName: `${currentUser.firstName} ${currentUser.lastName}`,
      requestedByEmail: currentUser.email!,
      targetUserId: userId,
      targetUserName: `${before.firstName} ${before.lastName}`,
      targetUserEmail: before.email,
      targetUserRole: before.role,
      requestTitle: `Edit User: ${before.firstName} ${before.lastName}`,
      requestDescription: `Request to update user information`,
      changes: {
        before: before,
        after: after,
        fields: Object.keys(after)
      }
    });
    
    alert('✅ Edit request submitted! Waiting for admin approval.');
  } catch (error) {
    alert('Failed to submit request');
  }
};

// Instead of toggleStatus(), do this:
const handleStatusChange = async (userId: string, user: any, newStatus: string) => {
  try {
    await createApprovalRequest({
      type: 'user_status_change',
      schoolId: currentUser.schoolId!,
      requestedBy: currentUser.id!,
      requestedByName: `${currentUser.firstName} ${currentUser.lastName}`,
      requestedByEmail: currentUser.email!,
      targetUserId: userId,
      targetUserName: `${user.firstName} ${user.lastName}`,
      targetUserEmail: user.email,
      targetUserRole: user.role,
      requestTitle: `${newStatus === 'blocked' ? 'Block' : 'Unblock'} User: ${user.firstName} ${user.lastName}`,
      requestDescription: `Request to ${newStatus === 'blocked' ? 'block' : 'unblock'} user`,
      changes: {
        before: { status: user.status },
        after: { status: newStatus }
      }
    });
    
    alert(`✅ ${newStatus === 'blocked' ? 'Block' : 'Unblock'} request submitted! Waiting for admin approval.`);
  } catch (error) {
    alert('Failed to submit request');
  }
};
```

### Step 4: Add "My Requests" Tab for Registration Operators

Add a tab in the Registration Operator dashboard to view their submitted requests:

```typescript
import { getMyApprovalRequests } from '../../services/approvalRequestService';

const [myRequests, setMyRequests] = useState([]);

useEffect(() => {
  loadMyRequests();
}, []);

const loadMyRequests = async () => {
  const requests = await getMyApprovalRequests(user.schoolId, user.id);
  setMyRequests(requests);
};

// Display in a tab/section
<div>
  <h3>My Pending Requests</h3>
  {myRequests.filter(r => r.status === 'pending').map(request => (
    <div key={request.id}>
      <p>{request.requestTitle}</p>
      <p>Status: {request.status}</p>
      <p>Requested: {request.requestedAt.toDate().toLocaleString()}</p>
    </div>
  ))}
</div>
```

### Step 5: Revert Cloud Function Changes (Optional)

Since registration operators now submit approval requests instead of direct actions, you can revert the Cloud Function changes if you want:

```typescript
// In functions/src/index.ts, change back to:
if (!['admin', 'superAdmin'].includes(callerRole)) {
  throw new functions.https.HttpsError('permission-denied', 'Only admins can delete users');
}
```

Or keep it as is to allow direct admin actions + approval workflow for regOperators.

### Step 6: Add Firestore Security Rules

**File:** `firestore.rules`

```javascript
// Add approval requests rules
match /approvalRequests/{requestId} {
  // Allow users to read their own requests
  allow read: if request.auth != null && 
    (resource.data.requestedBy == request.auth.uid || 
     get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['admin', 'superAdmin']);
  
  // Allow regOperators to create requests
  allow create: if request.auth != null && 
    get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'regOperator';
  
  // Only admins can update (approve/reject)
  allow update: if request.auth != null && 
    get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['admin', 'superAdmin'];
  
  // No one can delete
  allow delete: if false;
}
```

### Step 7: Add Notifications (Optional but Recommended)

When a request is created, notify admins:

```typescript
import { createNotification } from '../../services/notificationService';

// After creating approval request
await createNotification({
  userId: adminId, // Get from school admins list
  type: 'approval_request',
  title: 'New Approval Request',
  message: `${currentUser.firstName} ${currentUser.lastName} submitted a ${requestType} request`,
  relatedId: requestId,
  relatedType: 'approval_request',
  schoolId: currentUser.schoolId,
});
```

When a request is approved/rejected, notify the requester:

```typescript
// After approving/rejecting
await createNotification({
  userId: request.requestedBy,
  type: request.status === 'approved' ? 'request_approved' : 'request_rejected',
  title: `Request ${request.status}`,
  message: `Your ${request.type} request has been ${request.status}`,
  relatedId: request.id,
  relatedType: 'approval_request',
  schoolId: request.schoolId,
});
```

---

## 🚀 Quick Implementation Steps

1. **Add the AdminRequests route** to your App.tsx router
2. **Add link** to Requests page in Admin Dashboard navigation
3. **Update UserManagement.tsx** to create approval requests instead of direct actions
4. **Deploy Firestore rules** for approvalRequests collection
5. **Test the workflow**:
   - Log in as regOperator
   - Try to delete/edit a user
   - See "Request submitted" message
   - Log in as admin
   - Go to /admin/requests
   - See pending request
   - Approve it
   - Watch it execute automatically

---

## 📊 Firestore Structure

### Collection: `approvalRequests`

```json
{
  "id": "auto-generated",
  "type": "user_delete",
  "status": "pending",
  "schoolId": "school123",
  "requestedBy": "user456",
  "requestedByName": "John Doe",
  "requestedByEmail": "john@school.com",
  "requestedAt": "timestamp",
  "targetUserId": "user789",
  "targetUserName": "Jane Smith",
  "targetUserEmail": "jane@school.com",
  "targetUserRole": "student",
  "requestTitle": "Delete User: Jane Smith",
  "requestDescription": "Request to delete student user jane@school.com",
  "changes": {
    "before": {...},
    "after": {...}
  },
  "reviewedBy": null,
  "reviewedByName": null,
  "reviewedAt": null,
  "reviewNotes": null,
  "executed": false,
  "executedAt": null,
  "executionResult": null,
  "createdAt": "timestamp",
  "updatedAt": "timestamp",
  "expiresAt": "timestamp (7 days)"
}
```

---

## ✅ Benefits of This System

1. **Audit Trail** - Every action is logged with requester and approver
2. **Security** - Registration operators can't make direct changes
3. **Transparency** - Clear record of what was requested and why
4. **Control** - Admins review before execution
5. **Accountability** - Know who requested and who approved
6. **History** - Keep records of all requests (approved/rejected)

---

## 🎯 User Flow

### Registration Operator Flow:
1. Clicks "Delete User" button
2. Sees confirmation: "Submit request for admin approval?"
3. Request is created in Firestore
4. Sees success message: "Request submitted! Waiting for approval."
5. Can view their pending requests in "My Requests" tab
6. Gets notification when admin approves/rejects

### Admin Flow:
1. Gets notification of new request
2. Goes to Admin Dashboard → Requests
3. Sees list of pending requests
4. Reviews request details (what, who, when)
5. Sees before/after changes
6. Clicks "Approve" or "Reject"
7. If approved, action executes automatically
8. Requester gets notified of decision

---

## 📝 Next Steps

1. ✅ Types and service created
2. ✅ Admin Requests page created
3. ⏳ Add routes and navigation
4. ⏳ Update Registration Operator components
5. ⏳ Add Firestore security rules
6. ⏳ Test the workflow
7. ⏳ Add notifications (optional)
8. ⏳ Deploy to production

**Everything is ready! Just need to wire it up to your existing components.**
