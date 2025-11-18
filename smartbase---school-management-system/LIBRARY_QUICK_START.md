# Library System - Quick Start Guide

## 🚀 Getting Started in 5 Minutes

This guide will help you quickly integrate the new library system into your application.

## Step 1: Deploy Security Rules

### Firestore Rules
Add to `firestore.rules`:

```javascript
match /libraryResources/{resourceId} {
  allow read: if request.auth != null 
    && (resource.data.isPublic == true && resource.data.status == 'approved'
        || request.auth.token.role in ['admin', 'superAdmin']);
  allow create: if request.auth != null 
    && request.auth.token.role in ['teacher', 'admin', 'superAdmin'];
  allow update, delete: if request.auth != null 
    && request.auth.token.role in ['admin', 'superAdmin'];
}

match /libraryFavorites/{favoriteId} {
  allow read: if request.auth != null && request.auth.uid == resource.data.userId;
  allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
  allow delete: if request.auth != null && request.auth.uid == resource.data.userId;
}

match /libraryDownloads/{downloadId} {
  allow create: if request.auth != null;
  allow read: if request.auth != null 
    && request.auth.token.role in ['admin', 'superAdmin'];
}
```

### Storage Rules
Add to `storage.rules`:

```javascript
match /library/{filename} {
  allow read: if request.auth != null;
  allow write: if request.auth != null 
    && request.auth.token.role in ['teacher', 'admin', 'superAdmin'];
  allow delete: if request.auth != null 
    && request.auth.token.role in ['admin', 'superAdmin'];
}
```

Deploy rules:
```bash
firebase deploy --only firestore:rules,storage
```

## Step 2: Create Firestore Indexes

Go to Firebase Console > Firestore > Indexes and create:

1. Collection: `libraryResources`
   - `status` (Ascending) + `uploadedAt` (Descending)

2. Collection: `libraryResources`
   - `category` (Ascending) + `uploadedAt` (Descending)

3. Collection: `libraryResources`
   - `subject` (Ascending) + `uploadedAt` (Descending)

4. Collection: `libraryResources`
   - `grade` (Ascending) + `uploadedAt` (Descending)

5. Collection: `libraryFavorites`
   - `userId` (Ascending) + `resourceId` (Ascending)

## Step 3: Integrate Components

### For Admin Dashboard

```typescript
// components/dashboard/AdminDashboard.tsx
import AdminLibrary from './AdminLibrary';
import { useAuth } from '../../hooks/useAuth';

function AdminDashboard() {
  const { user } = useAuth();
  
  return (
    <div>
      {/* Your other dashboard content */}
      
      <AdminLibrary 
        userRole={user.role}
        currentUserId={user.id}
        currentUserName={user.name}
      />
    </div>
  );
}
```

### For Student/Teacher Dashboard

```typescript
// components/dashboard/StudentDashboard.tsx or TeacherDashboard.tsx
import UserLibrary from './UserLibrary';
import { useAuth } from '../../hooks/useAuth';

function Dashboard() {
  const { user } = useAuth();
  
  return (
    <div>
      {/* Your other dashboard content */}
      
      <UserLibrary 
        userRole={user.role}
        userId={user.id}
        userName={user.name}
      />
    </div>
  );
}
```

## Step 4: Add to Navigation

Add library link to your navigation:

```typescript
// Navigation.tsx
const navItems = [
  // ... other nav items
  {
    path: '/library',
    label: 'Library',
    icon: BookOpenIcon,
    roles: ['student', 'teacher', 'admin', 'superAdmin']
  }
];
```

## Step 5: Create Routes

Add routes for the library:

```typescript
// App.tsx or routes.tsx
import AdminLibrary from './components/dashboard/AdminLibrary';
import UserLibrary from './components/dashboard/UserLibrary';

const routes = [
  // ... other routes
  {
    path: '/admin/library',
    element: (
      <AdminLibrary 
        userRole={user.role}
        currentUserId={user.id}
        currentUserName={user.name}
      />
    ),
    roles: ['admin', 'superAdmin']
  },
  {
    path: '/library',
    element: (
      <UserLibrary 
        userRole={user.role}
        userId={user.id}
        userName={user.name}
      />
    ),
    roles: ['student', 'teacher']
  }
];
```

## Step 6: Test the System

### Test as Admin
1. Navigate to `/admin/library`
2. Click "Add Resource"
3. Upload a test PDF file
4. Verify file appears in the list
5. Toggle visibility (show/hide)
6. View analytics

### Test as Student/Teacher
1. Navigate to `/library`
2. Search for resources
3. Filter by category and grade
4. Click the heart icon to favorite a resource
5. Download a resource
6. View favorites only

## Common Issues & Solutions

### Issue: "Permission denied" when uploading
**Solution**: Check that:
- Storage rules are deployed
- User has correct role (teacher/admin/superAdmin)
- User is authenticated

### Issue: Resources not showing
**Solution**: Check that:
- Resources are marked as "approved" and "public"
- Firestore rules are deployed
- Indexes are created

### Issue: Upload stuck at 0%
**Solution**: 
- Check file size (must be under 100MB)
- Verify file type is supported
- Check browser console for errors

## Usage Tips

### For Admins
- **Bulk Organization**: Upload related resources together and tag them consistently
- **Monitor Analytics**: Regularly check which resources are most popular
- **Keep Library Clean**: Remove outdated or unused resources

### For Users
- **Use Favorites**: Mark frequently used resources for quick access
- **Explore Tags**: Click on tags to find related content
- **Sort Effectively**: Use "Most Popular" to find highly-used resources

## Next Steps

1. **Customize Categories**: Edit the category list in components to match your school's needs
2. **Add More Grades**: Extend the grade filter range as needed
3. **Customize File Limits**: Adjust `MAX_FILE_SIZE` in components
4. **Enable Ratings**: Implement the rating system for user feedback
5. **Add Notifications**: Notify users when new resources are added

## Support

For detailed documentation, see `LIBRARY_SYSTEM_IMPLEMENTATION.md`

For issues:
1. Check Firebase Console for errors
2. Review browser console
3. Verify all deployment steps completed
4. Check security rules and indexes

## Key Files

- `services/libraryService.ts` - Firebase service layer
- `components/dashboard/AdminLibrary.tsx` - Admin interface
- `components/dashboard/UserLibrary.tsx` - User interface
- `types.ts` - Type definitions (EnhancedResource, etc.)

## Congratulations! 🎉

Your library system is now ready to use. Students and teachers can browse, search, download, and favorite resources, while admins have full control over the library with powerful analytics.
