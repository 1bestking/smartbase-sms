# User Profile System - Quick Reference

## Features Implemented ✅

### 1. **Profile Pictures**
- ✅ Upload profile pictures during user registration
- ✅ Images stored in Firebase Storage (`/avatars/{schoolId}/`)
- ✅ Fallback to auto-generated avatar if no image uploaded
- ✅ Profile pictures displayed throughout the system

### 2. **Proper Name Display**
- ✅ First Name + Last Name stored separately
- ✅ Full name displayed consistently across all dashboards
- ✅ Profile shows complete user information

### 3. **Clickable Profile in Sidebar**
- ✅ Click user avatar/name in sidebar to view profile
- ✅ Beautiful modal showing:
  - Profile picture
  - Full name and email
  - Role and status badges
  - Basic information (phone, address)
  - Role-specific details (grade, subjects, etc.)
  - Account creation details

### 4. **Real User Data**
- ✅ All user data stored in Firestore
- ✅ Avatar URLs stored with user document
- ✅ Profile updated on login
- ✅ Consistent data across all dashboards

## How to Use

### Creating a User with Profile Picture:

1. **Login as Admin**
2. **Navigate to User Management**
3. **Click "Add New User"**
4. **Fill out the form:**
   - Upload profile photo (optional)
   - Enter full name
   - Enter email
   - Set password
   - Select role
   - Fill role-specific fields
5. **Click Register**

The system will:
- Upload the photo to Firebase Storage
- Create the user account
- Set proper name fields
- Store avatar URL
- Set custom claims for access control

### Viewing User Profile:

1. **Look at the sidebar** (bottom section)
2. **Click on user avatar or name**
3. **Profile modal opens** showing:
   - Profile picture
   - Full name and contact info
   - Role and status
   - All account details

## Profile Picture Specifications

- **Max Size:** 5 MB
- **Formats:** JPG, PNG, GIF, WEBP
- **Storage Path:** `/avatars/{schoolId}/{timestamp}_{firstName}_{lastName}.{ext}`
- **Fallback:** Auto-generated avatar from UI Avatars API

## Profile Data Structure

```typescript
{
  id: string,
  email: string,
  firstName: string,
  lastName: string,
  name: string, // Full name (optional for backward compatibility)
  avatar: string, // URL to profile picture
  role: 'student' | 'teacher' | 'parent' | 'regOperator' | 'admin',
  status: 'active' | 'blocked',
  schoolId: string,
  phoneNumber?: string,
  address?: string,
  // Role-specific fields...
}
```

## Where Profiles Are Displayed

### 1. **Sidebar (All Views)**
- Profile picture (small, clickable)
- Full name
- Role badge
- **Click to view full profile**

### 2. **User Management Table**
- Profile picture (small)
- Full name
- Email
- Role
- Status
- Actions

### 3. **Profile Modal (Detailed View)**
- Large profile picture
- Complete user information
- Role-specific details
- Account metadata

### 4. **Dashboards**
- Welcome message with name
- Profile picture in headers
- User-specific content

## Technical Details

### Profile Picture Upload Flow:

```
1. User selects image in form
   ↓
2. Image stored temporarily in state
   ↓
3. On submit, image uploaded to Firebase Storage
   ↓
4. Download URL obtained
   ↓
5. URL passed to Cloud Function
   ↓
6. User created with avatar URL in Firestore
   ↓
7. Profile picture displayed everywhere
```

### Avatar URL Generation:

```javascript
// If photo uploaded
avatar = "https://firebasestorage.googleapis.com/..."

// If no photo uploaded
avatar = "https://ui-avatars.com/api/?name=John+Doe&size=150&background=random"
```

### Security:

- **Storage Rules:** Only admins/regOperators can upload to school's avatar folder
- **Read Access:** All authenticated users can view avatars
- **Firestore Rules:** User data protected by school isolation
- **Custom Claims:** Role and schoolId enforced at all levels

## Customization Options

### Change Avatar Size:
Edit the image class in Sidebar.tsx:
```tsx
className="w-10 h-10 rounded-full" // Change w-10 h-10 to desired size
```

### Change Fallback Avatar:
Edit the avatar URL in ManageUsers.tsx:
```tsx
avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=150&background=random`
```

### Add More Profile Fields:
1. Update User type in `types.ts`
2. Add fields to form in `AdvancedUserForm.tsx`
3. Update Cloud Function to accept new fields
4. Display in `UserProfileModal.tsx`

## Troubleshooting

### Profile Picture Not Uploading:
- Check Storage rules are deployed
- Verify image is under 5MB
- Check console for upload errors
- Ensure user has admin/regOperator role

### Avatar Not Displaying:
- Check avatar URL in Firestore
- Verify Storage rules allow read access
- Check image exists in Storage
- Use fallback URL if upload failed

### Name Not Displaying Correctly:
- Verify firstName and lastName fields exist
- Check name field as fallback
- Update user document if needed

### Profile Modal Not Opening:
- Check UserProfileModal import in Sidebar
- Verify user prop has all required fields
- Check console for React errors

## Best Practices

1. **Always upload profile pictures** for a professional look
2. **Use clear, professional photos** (headshots work best)
3. **Keep images under 2MB** for faster loading
4. **Use consistent naming** (First Name + Last Name)
5. **Fill all profile fields** for complete user records
6. **Test profile modal** after creating new users
7. **Verify avatars display** across all views

## Summary

✅ Complete profile system with pictures
✅ Clickable sidebar profile
✅ Detailed profile modal
✅ Real user data throughout
✅ Beautiful UI with proper styling
✅ Secure file uploads
✅ Fallback avatars for missing images
✅ Role-specific profile sections
✅ School-isolated data
