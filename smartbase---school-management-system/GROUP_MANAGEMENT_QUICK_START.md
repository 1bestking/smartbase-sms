# Group Management Quick Start Guide

## 🚀 Getting Started

This guide will help you quickly understand and use the new group management features in Connect.

## 📍 How to Access

1. Open Connect from the sidebar menu
2. Select a group conversation
3. Click the **Info (ℹ️)** button in the top-right corner of the chat header
4. The Group Info Panel will slide in from the right

## 👥 User Roles

### 👑 Group Creator
- **Full control** over the group
- Can do everything admins can do, PLUS:
  - Promote/demote admins
  - Delete the entire group
- **Cannot** be removed by others
- **Cannot** leave (must delete the group)

### 🛡️ Group Admin
- **Moderate control** over the group
- Can:
  - Edit group name and description
  - Change group photo
  - Add new members
  - Remove members (except creator)
  - Leave the group
- **Cannot**:
  - Delete the group
  - Promote/demote other admins
  - Remove the creator

### 📝 Regular Member
- **Basic access** to the group
- Can:
  - View group information
  - View member list
  - Send and receive messages
  - Leave the group
- **Cannot**:
  - Edit group settings
  - Add or remove members
  - Change group photo

## 🎯 Common Tasks

### Editing Group Name
**Who:** Admins and Creator

1. Click the **edit icon (✏️)** next to the group name
2. Type the new name
3. Click **Save** or **Cancel**
4. ✅ Success toast will appear

### Editing Group Description
**Who:** Admins and Creator

1. Click the **edit icon (✏️)** in the Description section
2. Type or update the description
3. Click **Save** or **Cancel**
4. ✅ Success toast will appear

### Changing Group Photo
**Who:** Admins and Creator

1. **Hover** over the group photo
2. Click the **image icon** that appears
3. Select an image file (max 5MB)
4. Wait for upload to complete
5. ✅ Success toast will appear

### Adding Members
**Who:** Admins and Creator

1. Click the **Add** button in the Members section
2. Type a name or email in the search box
3. **Check the boxes** next to users you want to add
4. Click **Add X member(s)** button
5. ✅ Success toast will appear

**Tips:**
- You can add multiple members at once
- Users already in the group won't appear in search results
- The search is real-time as you type

### Removing a Member
**Who:** Admins and Creator

1. Find the member in the Members list
2. Click the **remove icon (👤➖)** next to their name
3. Confirm the action in the dialog
4. ✅ Success toast will appear

**Note:** You cannot remove:
- The group creator
- Yourself (use Leave Group instead)

### Promoting to Admin
**Who:** Creator only

1. Find the member in the Members list
2. Click the **shield icon (🛡️)** next to their name
3. The shield will become blue (they're now an admin)
4. ✅ Success toast will appear

### Demoting from Admin
**Who:** Creator only

1. Find the admin in the Members list
2. Click the **blue shield icon (🛡️)** next to their name
3. The shield will become gray (they're now a regular member)
4. ✅ Success toast will appear

### Leaving a Group
**Who:** Admins and Regular Members (not Creator)

1. Scroll to the bottom of the Group Info Panel
2. Click the red **Leave Group** button
3. Confirm the action in the dialog
4. You'll be removed from the group
5. ✅ Success toast will appear

### Deleting a Group
**Who:** Creator only

1. Scroll to the bottom of the Group Info Panel
2. Click the red **Delete Group** button
3. Read the warning carefully
4. Confirm the action in the dialog
5. The group will be marked as deleted
6. ✅ Success toast will appear

**⚠️ Warning:** This action cannot be undone!

## 🔍 Visual Indicators

| Icon | Meaning |
|------|---------|
| 👑 Crown | Group creator |
| 🛡️ Blue Shield | Group admin |
| 🛡️ Gray Shield | Available to promote |
| (You) | Your user account |
| ✏️ Edit icon | Click to edit (admins only) |
| 🖼️ Image icon | Upload photo (appears on hover) |
| ➕ Add button | Add new members |
| 👤➖ Remove icon | Remove this member |

## 💡 Tips & Best Practices

### For Group Creators
- **Promote trusted admins** to help manage large groups
- **Set a clear description** so members know the group's purpose
- **Use a recognizable photo** to make the group easy to identify
- **Be careful with delete** - there's no undo!

### For Group Admins
- **Add members gradually** to avoid overwhelming the chat
- **Remove inactive members** to keep the group focused
- **Update the description** when the group's purpose changes
- **Communicate with the creator** before making major changes

### For Regular Members
- **Check the member list** to see who's in the group
- **Leave politely** if the group isn't relevant to you
- **Ask an admin** if you want someone added to the group
- **View the description** to understand the group's purpose

## ⚠️ Common Issues

### "I can't see the edit buttons"
- You must be an admin or creator to edit group settings
- Ask the group creator to promote you to admin

### "The group photo won't upload"
- Check the file size (must be under 5MB)
- Make sure it's an image file (JPG, PNG, etc.)
- Try a different image or compress the file

### "I can't remove a member"
- You cannot remove the group creator
- You cannot remove yourself (use Leave Group)
- Make sure you're an admin or creator

### "I don't see the Add button"
- Only admins and creators can add members
- Ask an admin to add the person for you

### "Changes aren't showing up"
- Wait a few seconds for real-time sync
- Check your internet connection
- Try refreshing the page

## 🎨 UI Layout

```
┌─────────────────────────────────────────┐
│ Group Info                           ✕  │  ← Header
├─────────────────────────────────────────┤
│                                         │
│           👥 [Group Photo] 🖼️           │  ← Photo (hover to change)
│                                         │
│         Group Name Here ✏️               │  ← Name (click pencil to edit)
│           12 members                    │
│                                         │
├─────────────────────────────────────────┤
│ Description                         ✏️  │
│ This is the group description...        │  ← Description
├─────────────────────────────────────────┤
│ Members (12)                      [Add] │  ← Members section
│                                         │
│ 👤 John Doe        👑 (You)             │  ← Creator
│ 👤 Jane Smith      🛡️                   │  ← Admin
│ 👤 Bob Johnson              👤➖         │  ← Member (removable)
│ 👤 Alice Brown              👤➖         │
│ ...                                     │
├─────────────────────────────────────────┤
│                                         │
│      [🚪 Leave Group]  or               │  ← Actions
│      [🗑️ Delete Group]                  │
│                                         │
└─────────────────────────────────────────┘
```

## 🆘 Need Help?

### Documentation
- **Full Documentation:** See `CONNECT_GROUP_MANAGEMENT.md`
- **Technical Details:** See `GROUP_MANAGEMENT_SUMMARY.md`

### Support
- Contact your school admin
- Check the troubleshooting section in the full documentation
- Report bugs to the development team

## ✅ Testing Checklist

Before deploying to production, test:

- [ ] Opening the group info panel
- [ ] Editing group name as admin
- [ ] Editing group description as admin
- [ ] Uploading a group photo
- [ ] Searching for users to add
- [ ] Adding single member
- [ ] Adding multiple members
- [ ] Removing a member as admin
- [ ] Promoting member to admin as creator
- [ ] Demoting admin to member as creator
- [ ] Leaving group as regular member
- [ ] Leaving group as admin
- [ ] Deleting group as creator
- [ ] Verifying regular members can't edit
- [ ] Testing on mobile device
- [ ] Testing on tablet device

## 🎓 Tutorial Example

Let's walk through creating and managing a class group:

### Step 1: Create Group (using NewChatModal)
1. Click "New Chat" in Connect
2. Select "Group" tab
3. Search and add teachers and students
4. Name it "Math 101 - Room 304"
5. Click "Create"

### Step 2: Customize Group (as Creator)
1. Click Info button
2. Hover over photo, upload class icon
3. Click edit on description
4. Add: "Homework help and announcements for Math 101"
5. Click Save

### Step 3: Promote Admin (as Creator)
1. Find the assistant teacher in member list
2. Click their shield icon to promote
3. They can now help manage the group

### Step 4: Add More Students (as Admin)
1. Click Add button
2. Search for new students
3. Select all who enrolled late
4. Click "Add 3 members"

### Step 5: Maintenance
- Remove students who dropped the class
- Update description for new semester
- Change photo if moving classrooms

---

**Quick Start Version:** 1.0  
**Last Updated:** 2025-11-08  
**Status:** ✅ Ready to Use

Happy chatting! 🎉
