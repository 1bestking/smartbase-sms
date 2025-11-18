# Route Guards and Role-Based Access Control

This directory contains components and utilities for implementing role-based access control (RBAC) in the SmartBase application.

## Components

### RouteGuard

A React component that wraps content and restricts access based on user roles.

**Usage:**
```tsx
import RouteGuard from './components/guards/RouteGuard';

<RouteGuard allowedRoles={['admin', 'teacher']}>
  <AdminDashboard />
</RouteGuard>
```

**Props:**
- `children`: React components to protect
- `allowedRoles`: Array of UserRole that can access the content
- `fallbackMessage`: Optional custom message to show when access is denied

### withRoleAccess (HOC)

A Higher-Order Component for wrapping components with role-based access control.

**Usage:**
```tsx
import { withRoleAccess } from './components/guards/withRoleAccess';

const ProtectedComponent = withRoleAccess(MyComponent, ['admin', 'teacher']);
```

## Custom Hooks

### useRoleAccess

Check if the current user has one of the required roles.

```tsx
import { useRoleAccess } from './components/guards/withRoleAccess';

const hasAccess = useRoleAccess(['admin', 'teacher']);
```

### useHasAnyRole

Check if the current user has any of the specified roles.

```tsx
import { useHasAnyRole } from './components/guards/withRoleAccess';

const canEdit = useHasAnyRole(['admin', 'teacher']);
```

### useIsAdmin

Check if the current user is an admin or super admin.

```tsx
import { useIsAdmin } from './components/guards/withRoleAccess';

const isAdmin = useIsAdmin();
```

## Role Hierarchy

The application supports the following user roles:

1. **superAdmin** - Platform-wide administrative access
2. **admin** - School-level administrative access
3. **teacher** - Can manage classes, grades, and assignments
4. **regOperator** - Registration and user management
5. **parent** - View child's academic information
6. **student** - Access own academic information

## Implementation Examples

### Protecting a Dashboard View

```tsx
// In AdminDashboard.tsx
import RouteGuard from '../guards/RouteGuard';

const AdminDashboard = () => {
  return (
    <RouteGuard allowedRoles={['admin', 'superAdmin']}>
      <div>
        {/* Admin dashboard content */}
      </div>
    </RouteGuard>
  );
};
```

### Conditional Rendering in Components

```tsx
import { useIsAdmin } from '../guards/withRoleAccess';

const MyComponent = () => {
  const isAdmin = useIsAdmin();
  
  return (
    <div>
      <h1>Dashboard</h1>
      {isAdmin && (
        <button>Admin Only Action</button>
      )}
    </div>
  );
};
```

### Protecting Specific Features

```tsx
import { useRoleAccess } from '../guards/withRoleAccess';

const GradeManagement = () => {
  const canManageGrades = useRoleAccess(['admin', 'teacher']);
  
  if (!canManageGrades) {
    return <p>You don't have permission to manage grades.</p>;
  }
  
  return (
    <div>
      {/* Grade management UI */}
    </div>
  );
};
```

## Integration with Firebase

The route guards integrate seamlessly with the Firebase authentication context. They use the `useAuth()` hook to access the current user's information and role.

## Security Notes

- **Client-side only**: These guards provide UI/UX protection but should NOT be relied upon for security. Always implement server-side permission checks.
- **Backend validation**: All API endpoints must validate user permissions on the server.
- **Token-based auth**: Firebase authentication tokens should include role claims for server-side validation.
- **Security Rules**: Firestore security rules should enforce role-based access at the database level.
