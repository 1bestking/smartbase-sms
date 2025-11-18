# Connect Group Management Features

## Overview
The Connect messaging system now includes comprehensive group management features that allow admins to control group settings, members, and permissions.

## Features Implemented

### 1. Group Information Panel
A dedicated sidebar panel accessible via the Info icon in the chat header that displays:
- Group photo/avatar
- Group name
- Group description
- Member count
- Complete member list with roles

### 2. Group Settings Management

#### Group Name
- **Who can edit:** Group admins
- **How to edit:** Click the edit icon next to the group name
- **Validation:** Name cannot be empty

#### Group Description
- **Who can edit:** Group admins
- **How to edit:** Click the edit icon in the Description section
- **Features:** Multi-line text support, optional field

#### Group Avatar/Photo
- **Who can upload:** Group admins
- **How to upload:** Hover over the group photo and click the image icon
- **Validation:** 
  - Must be an image file
  - Maximum size: 5MB
- **Storage:** Firebase Storage under `connect/avatars/{conversationId}/`

### 3. Member Management

#### View Members
- All participants can view the complete member list
- Each member shows:
  - Profile photo (or initials)
  - Name
  - Role in school (admin, teacher, student, etc.)
  - Admin status (Crown icon for creator, Shield icon for admins)
  - "(You)" indicator for current user

#### Add Members
- **Who can add:** Group admins
- **How to add:**
  1. Click the "Add" button in the Members section
  2. Search for users by name or email
  3. Select one or more users via checkboxes
  4. Click "Add X member(s)" button
- **Features:**
  - Real-time search
  - Filters out users already in the group
  - Bulk add support
  - Shows user roles during selection

#### Remove Members
- **Who can remove:** Group admins
- **Restrictions:** 
  - Cannot remove the group creator
  - Cannot remove yourself (use Leave Group instead)
- **How to remove:** Click the UserMinus icon next to a member
- **Confirmation:** Requires confirmation dialog

#### Promote/Demote Admins
- **Who can manage:** Only the group creator
- **How to promote:** Click the Shield icon next to a member
- **Permissions granted:** 
  - Edit group name and description
  - Change group photo
  - Add/remove members (except creator)
  - Delete messages (their own)

### 4. Group Actions

#### Leave Group
- **Who can leave:** Any member (except creator)
- **Effect:** Removes user from participants and admin list
- **Confirmation:** Requires confirmation dialog

#### Delete Group
- **Who can delete:** Only the group creator
- **Effect:** Marks conversation as deleted (status: 'deleted')
- **Confirmation:** Requires confirmation dialog with warning
- **Note:** This is a soft delete; messages are preserved

## Technical Implementation

### Components

#### GroupInfoPanel.tsx
Main component for group management interface:
- **Location:** `src/components/Connect/GroupInfoPanel.tsx`
- **Props:**
  - `conversation`: Current conversation data
  - `currentUserId`: ID of logged-in user
  - `participantsMap`: Map of user IDs to User objects
  - `onClose`: Callback to close the panel
  - `onUpdateConversation`: Callback to refresh conversation data

#### ChatWindow.tsx (Updated)
Integrated group info panel:
- Added Info button to header
- Toggle visibility of GroupInfoPanel
- Pass conversation update callback

### Service Functions

#### New Functions in connectService.ts

```typescript
// Upload group avatar
uploadGroupAvatar(file: File, conversationId: string): Promise<{ url: string }>

// Update conversation (already existed, used for group settings)
updateConversation(conversationId: string, updates: UpdateConversationDTO): Promise<void>

// Add participants (already existed)
addParticipants(conversationId: string, userIds: string[]): Promise<void>

// Remove participant (already existed)
removeParticipant(conversationId: string, userId: string): Promise<void>

// Delete conversation (already existed)
deleteConversation(conversationId: string): Promise<void>

// Search users (already existed)
searchUsers(schoolId: string, searchQuery: string, currentUserId: string, roleFilter?: string[]): Promise<User[]>
```

### Data Structure

#### Conversation Document (Firestore)
```typescript
{
  id: string;
  type: 'direct' | 'group';
  name?: string;                    // Group name
  description?: string;             // Group description
  photoURL?: string;                // Group avatar URL
  participants: string[];           // Array of user IDs
  createdBy: string;                // Creator user ID
  admins: string[];                 // Array of admin user IDs
  schoolId: string;
  status: 'active' | 'archived' | 'deleted';
  // ... other fields
}
```

## User Roles and Permissions

### Group Creator
- Full control over the group
- Can delete the group
- Can promote/demote admins
- Can add/remove any member (except themselves)
- Can edit all group settings
- Cannot be removed by others
- Identified by Crown icon

### Group Admin
- Can edit group name and description
- Can change group photo
- Can add/remove members (except creator)
- Cannot delete the group
- Cannot promote/demote other admins
- Can leave the group
- Identified by Shield icon

### Regular Member
- Can view group information
- Can view member list
- Can send messages
- Can leave the group
- Cannot modify group settings
- Cannot add/remove members

## UI/UX Features

### Visual Indicators
- **Crown icon (👑):** Group creator
- **Shield icon (🛡️):** Group admin
- **(You):** Current user indicator
- **Edit icons:** Appear only for users with edit permissions
- **Hover effects:** On group photo for admins to indicate uploadable

### Responsive Design
- Panel width: 384px (24rem)
- Scrollable content area
- Fixed header and footer sections
- Mobile-friendly (slides in from right)

### Loading States
- Upload progress indicator for group photos
- Search loading spinner for user search
- Disabled states during operations

### Feedback
- Success toasts for completed actions
- Error toasts for failed operations
- Confirmation dialogs for destructive actions

## Security Considerations

### Client-Side Validation
- Check user role before showing admin controls
- Verify admin status before allowing modifications
- Confirm destructive actions with dialogs

### Server-Side (Firestore Rules - Recommended)
```javascript
// Recommended Firestore security rules
match /conversations/{conversationId} {
  // Only participants can read
  allow read: if request.auth.uid in resource.data.participants;
  
  // Only admins can update (except participants and status)
  allow update: if request.auth.uid in resource.data.admins &&
                   !request.resource.data.diff(resource.data).affectedKeys()
                     .hasAny(['createdBy', 'schoolId']);
  
  // Only creator can delete
  allow update: if request.resource.data.status == 'deleted' &&
                   request.auth.uid == resource.data.createdBy;
}
```

## Usage Examples

### Opening Group Info
```typescript
// In ChatWindow component
<button onClick={() => setShowGroupInfo(true)}>
  <Info className="w-5 h-5" />
</button>
```

### Adding Members Programmatically
```typescript
import * as connectService from '../../services/connectService';

// Add multiple members
const userIdsToAdd = ['user1', 'user2', 'user3'];
await connectService.addParticipants(conversationId, userIdsToAdd);
```

### Updating Group Name
```typescript
await connectService.updateConversation(conversationId, {
  name: 'New Group Name'
});
```

### Uploading Group Avatar
```typescript
const file = inputElement.files[0];
const result = await connectService.uploadGroupAvatar(file, conversationId);
await connectService.updateConversation(conversationId, {
  photoURL: result.url
});
```

## Testing Checklist

- [ ] Group creator can edit all settings
- [ ] Group admins can edit settings (but not delete group)
- [ ] Regular members cannot see edit controls
- [ ] Add members search works correctly
- [ ] Added members receive messages immediately
- [ ] Removed members lose access to conversation
- [ ] Group photo upload validates file type and size
- [ ] Promoted admins get Shield icon
- [ ] Creator cannot be removed
- [ ] Leave group works for non-creators
- [ ] Delete group works only for creator
- [ ] Confirmation dialogs appear for destructive actions
- [ ] Toast notifications show for all actions
- [ ] Panel is responsive on mobile devices
- [ ] Info button toggles panel visibility

## Future Enhancements

### Potential Features
1. **Member permissions:** Fine-grained control (e.g., who can send messages)
2. **Group settings:** Mute notifications, allow/disallow member adds
3. **Member search:** Filter members in large groups
4. **Audit log:** Track who added/removed whom
5. **Transfer ownership:** Allow creator to transfer to another admin
6. **Bulk operations:** Add entire classes at once
7. **Group templates:** Pre-defined group structures for common use cases
8. **Member roles:** Custom roles beyond admin (moderator, etc.)
9. **Group analytics:** Message activity, most active members
10. **Export members:** Download member list as CSV

## Troubleshooting

### Group photo not uploading
- Check file size (must be < 5MB)
- Verify file type is an image
- Check Firebase Storage rules
- Ensure user has admin permissions

### Cannot add members
- Verify user is group admin
- Check that target users exist in the same school
- Ensure target users are not already members

### Changes not reflecting
- Try refreshing the conversation list
- Check network connection
- Verify Firestore real-time listeners are working
- Check browser console for errors

### Permission denied errors
- Verify user role (admin/creator)
- Check Firestore security rules
- Ensure user is authenticated

## Support
For issues or questions about group management features, please contact the development team or refer to the main Connect documentation.
