# Admin Template Controls - Quick Reference

## 🎯 What You Can Do Now

### 1️⃣ Delete Any Template
**Button:** Red "Delete" button on template card  
**Action:** Permanently removes template + all teacher assignments  
**Confirmation:** Yes (with clear warning)  
**Undo:** No (by design)

### 2️⃣ Edit Any Template
**Button:** Purple "Edit" button on template card  
**Action:** Opens template in designer  
**On Save:** Updates original template + ALL teacher assignments  
**Real-time:** Teachers see changes immediately

### 3️⃣ Add Student to Template
**Steps:**
1. Click "Edit" on template
2. Modify table (add student row)
3. Press Ctrl+S
4. ✅ All teachers get updated template with new student

### 4️⃣ Block/Unblock Template
**Button:** Orange/Green visibility toggle  
**Action:** Controls teacher access  
**Note:** Doesn't delete assignments

---

## 🔄 Update Flow

```
Admin Edits Template
        ↓
    Saves (Ctrl+S)
        ↓
Template Updated in Firebase
        ↓
All Assignments Updated
        ↓
Teachers See Changes (Real-time)
```

---

## 🗑️ Delete Flow

```
Admin Clicks Delete
        ↓
    Confirms Dialog
        ↓
Assignments Deleted (Batch)
        ↓
Template Deleted
        ↓
Removed from All Dashboards
```

---

## 📋 Common Scenarios

| Scenario | Action | Result |
|----------|--------|--------|
| New student enrolled | Edit template → Add student → Save | All teachers get updated template |
| Fix typo in template | Edit template → Fix → Save | All assignments corrected |
| Template outdated | Click Delete → Confirm | Template + assignments removed |
| Template needs work | Toggle to "Blocked" | Hidden from teachers temporarily |

---

## 💡 Key Features

✅ **One Edit, All Updated** - Change template once, updates everywhere  
✅ **Cascading Delete** - Deleting template removes all assignments  
✅ **Real-time Sync** - Teachers see changes instantly  
✅ **Batch Operations** - Efficient updates for many assignments  
✅ **Full Control** - Edit, delete, or block any template  

---

## 🚨 Important Notes

- **Deletes are permanent** - Cannot be undone
- **Edits propagate** - Changes affect all teachers immediately  
- **Visibility toggle** - Doesn't delete, just hides from teachers
- **Ctrl+S** - Updates existing template (no duplicates)
- **Confirmation required** - For all delete operations

---

## 🔍 Where to Find

**Templates Page:**
- Edit button: Purple, top row
- Delete button: Red, bottom row
- Visibility toggle: Orange/Green, bottom row
- Preview button: Gray, top row
- Assign button: Blue, top row

---

## 📊 What Gets Updated

When you edit and save a template:

```javascript
✓ Template document in Firebase
✓ All assignment documents
✓ templateElements array
✓ templateName field
✓ updatedAt timestamp
```

---

## 🎓 Quick Tips

1. **Test first:** Edit in blocked state, then make visible
2. **Add students:** Use table editor, add rows
3. **Check teachers:** Verify they see updates immediately
4. **Delete wisely:** Remember it's permanent
5. **Use Ctrl+S:** Fast save for quick edits

---

## 📞 Need More Detail?

See `ADMIN_TEMPLATE_CONTROLS.md` for:
- Technical implementation details
- Firestore operations breakdown
- Complete testing checklist
- Error handling information
- Future enhancement ideas
