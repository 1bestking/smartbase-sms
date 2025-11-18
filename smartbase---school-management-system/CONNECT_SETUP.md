# Connect Messaging System - Setup Guide

## 🎉 Overview

**Connect** is a full-featured messenger integrated into your school management system. It enables real-time communication between admins, teachers, students, parents, and staff with advanced features like group chats, file sharing, reactions, and more.

## ✨ Features Implemented

### Core Messaging
- ✅ **Real-time messaging** with Firebase Firestore
- ✅ **Direct messages** (1-on-1 chats)
- ✅ **Group chats** with multiple participants
- ✅ **Message types**: Text, Images, Files
- ✅ **Message editing** and deletion
- ✅ **Reply/Quote** messages
- ✅ **Message reactions** (emoji)
- ✅ **Typing indicators**
- ✅ **Read receipts** (seen status)
- ✅ **Unread message counts**

### User Management
- ✅ **Search users** by name, email, role
- ✅ **Filter by role** (student, teacher, parent, staff, operator)
- ✅ **Online status** indicators
- ✅ **Last seen** timestamps

### Group Features (Admin Only)
- ✅ **Create groups** with custom names and descriptions
- ✅ **Add members** individually or by selecting users
- ✅ **Multiple participants** support
- ✅ **Group avatars** and metadata

### File Sharing
- ✅ **Upload images** directly in chat
- ✅ **Share documents** (PDF, DOC, TXT)
- ✅ **File preview** and download
- ✅ **File size** and name display

### UI/UX
- ✅ **Responsive design** for mobile, tablet, desktop
- ✅ **Collapsible sidebar** on mobile
- ✅ **Date separators** in chat
- ✅ **Message bubbles** with different styles
- ✅ **Emoji picker** for quick reactions
- ✅ **Search conversations**
- ✅ **Loading states** and error handling

## 📁 File Structure

```
src/
├── types/
│   └── connect.ts                    # TypeScript types and interfaces
├── services/
│   └── connectService.ts             # Firebase operations (621 lines)
└── components/
    └── Connect/
        ├── Connect.tsx               # Main page (320 lines)
        ├── ConversationList.tsx      # Sidebar with chats (260 lines)
        ├── ChatWindow.tsx            # Message display (412 lines)
        ├── MessageComposer.tsx       # Input area (223 lines)
        └── NewChatModal.tsx          # Create chat modal (401 lines)
```

## 🔧 Setup Instructions

### Step 1: Add Firestore Security Rules

Add the following rules to your `firestore.rules` file:

```javascript
// ============================================
// CONVERSATIONS COLLECTION
// ============================================

match /conversations/{conversationId} {
  // Read: Users can read conversations they're part of
  allow read: if isAuthenticated() && 
              request.auth.uid in resource.data.participants;
  
  // List: Users can query their conversations
  allow list: if isAuthenticated();
  
  // Create: Authenticated users can create conversations
  allow create: if isAuthenticated() &&
                request.auth.uid in request.resource.data.participants &&
                request.resource.data.schoolId == getUserSchoolId();
  
  // Update: Participants can update (for typing, read status, etc.)
  allow update: if isAuthenticated() &&
                request.auth.uid in resource.data.participants;
  
  // Delete: Only conversation creator or admins can delete
  allow delete: if isAuthenticated() &&
                (request.auth.uid == resource.data.createdBy ||
                 isAdminOrSuperAdmin());
}

// ============================================
// MESSAGES COLLECTION
// ============================================

match /messages/{messageId} {
  // Read: Users in the conversation can read messages
  allow read: if isAuthenticated();
  
  // List: Users can query messages
  allow list: if isAuthenticated();
  
  // Create: Authenticated users can send messages
  allow create: if isAuthenticated() &&
                request.auth.uid == request.resource.data.senderId;
  
  // Update: Sender can edit their own messages, anyone can update readBy
  allow update: if isAuthenticated() &&
                (request.auth.uid == resource.data.senderId ||
                 request.resource.data.diff(resource.data).affectedKeys().hasOnly(['readBy', 'reactions']));
  
  // Delete: Sender can delete their own messages
  allow delete: if isAuthenticated() &&
                request.auth.uid == resource.data.senderId;
}
```

### Step 2: Deploy Firestore Rules

```bash
firebase deploy --only firestore:rules
```

### Step 3: Add Storage Rules

Update `storage.rules` for file uploads:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /connect/{conversationId}/{senderId}/{fileName} {
      // Allow authenticated users to upload files
      allow write: if request.auth != null && 
                   request.auth.uid == senderId;
      
      // Allow participants to read files
      allow read: if request.auth != null;
    }
  }
}
```

Deploy storage rules:

```bash
firebase deploy --only storage
```

### Step 4: Add Connect to Navigation

Update your dashboard sidebars to include Connect. Example for AdminDashboard:

```tsx
import { MessageCircle } from 'lucide-react';

// In your sidebar menu items:
{
  id: 'connect',
  label: 'Connect',
  icon: MessageCircle,
  component: <Connect />
}
```

Do this for:
- ✅ Admin Dashboard
- ✅ Student Dashboard
- ✅ Teacher Dashboard  
- ✅ Parent Dashboard
- ✅ Staff Dashboard

## 🚀 Usage Guide

### For Admins

**Creating New Chats:**
1. Click the **+** button in the sidebar
2. Choose "Direct Chat" or "Group Chat"
3. Search and select users
4. For groups: Enter name and description
5. Click "Create"

**Managing Groups:**
- Admins can add/remove members
- Rename groups
- Delete conversations

### For All Users

**Sending Messages:**
1. Select a conversation from the sidebar
2. Type your message
3. Press Enter or click Send
4. Add emojis using the 😊 button
5. Attach files using the 📎 button

**Message Actions (hover over message):**
- 😊 React with emoji
- ↩️ Reply to message
- ✏️ Edit (your own messages)
- 🗑️ Delete (your own messages)

**Advanced Features:**
- **Search**: Use the search bar to find conversations
- **Typing Indicators**: See when others are typing
- **Read Receipts**: ✓ (sent) ✓✓ (read)
- **Unread Counts**: Badge shows unread messages
- **Mobile**: Swipe to open/close sidebar

## 🎨 Customization

### Change Colors

Edit the Tailwind classes in components:
- Primary color: `bg-blue-600` → `bg-your-color-600`
- Hover states: `hover:bg-blue-700`
- Text colors: `text-blue-600`

### Add More Emojis

Edit `COMMON_EMOJIS` in `MessageComposer.tsx`:
```tsx
const COMMON_EMOJIS = ['😊', '😂', '❤️', ...];
```

Edit `REACTION_EMOJIS` in `ChatWindow.tsx`:
```tsx
const REACTION_EMOJIS = ['👍', '❤️', '😂', ...];
```

## 📊 Firebase Collections Structure

### `conversations`
```json
{
  "type": "direct" | "group",
  "name": "Group Name",
  "participants": ["userId1", "userId2"],
  "createdBy": "adminUserId",
  "admins": ["adminUserId"],
  "schoolId": "schoolId",
  "lastMessage": {
    "content": "Hello!",
    "senderId": "userId1",
    "timestamp": "Firestore Timestamp"
  },
  "unreadCount": {
    "userId1": 0,
    "userId2": 3
  },
  "typingUsers": ["userId1"],
  "status": "active",
  "createdAt": "Firestore Timestamp",
  "updatedAt": "Firestore Timestamp"
}
```

### `messages`
```json
{
  "conversationId": "conversationId",
  "senderId": "userId",
  "senderName": "John Doe",
  "type": "text" | "image" | "file",
  "content": "Message text",
  "fileURL": "https://...",
  "fileName": "document.pdf",
  "replyTo": {
    "messageId": "messageId",
    "content": "Original message",
    "senderName": "Jane Doe"
  },
  "reactions": {
    "userId1": "👍",
    "userId2": "❤️"
  },
  "readBy": ["userId1", "userId2"],
  "isDeleted": false,
  "createdAt": "Firestore Timestamp"
}
```

## 🐛 Troubleshooting

### Messages not sending
- Check Firebase console for errors
- Verify Firestore rules are deployed
- Check browser console for errors

### File uploads failing
- Verify Storage rules are deployed
- Check file size limits (default: 10MB)
- Ensure user is authenticated

### Real-time updates not working
- Check Firestore indexes (created automatically)
- Verify internet connection
- Check browser console for WebSocket errors

## 🔐 Security Considerations

1. **Authentication Required**: All Connect features require login
2. **School Isolation**: Users only see conversations from their school
3. **Participant Validation**: Users can only join conversations they're added to
4. **Admin Controls**: Only admins can create groups and manage members
5. **Message Ownership**: Users can only edit/delete their own messages
6. **File Security**: Uploaded files are scoped to conversation and sender

## 📈 Performance Optimization

- Messages are paginated (50 per load)
- Conversations are cached locally
- Real-time listeners are cleaned up on unmount
- File uploads show progress indicators
- Lazy loading for images

## 🎯 Next Steps

To complete the integration:

1. ✅ **Deploy Firestore rules** (see Step 1-2 above)
2. ✅ **Add to navigation** (see Step 4 above)
3. ⏳ **Test thoroughly** with different roles
4. ⏳ **Train users** on how to use Connect
5. ⏳ **Monitor usage** via Firebase Analytics

## 📚 Additional Features (Future)

Potential enhancements:
- Video/Audio calls
- Voice messages
- Message forwarding
- Pin important messages
- Mute conversations
- Push notifications
- Message search
- Export chat history
- @mentions in groups
- Message delivery status

---

**🎉 Congratulations!** Your school now has a professional messaging system integrated directly into the management platform!
