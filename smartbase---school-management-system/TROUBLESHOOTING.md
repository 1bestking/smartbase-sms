# 🔧 Troubleshooting Guide

## Errors You Just Encountered

### ❌ "SunIcon is not defined" / "announcement is not defined"

**Cause:** Vite dev server was showing cached/stale code from before the refactoring

**Solution Applied:**
1. ✅ Cleared Vite cache: `node_modules/.vite` deleted
2. ✅ Installed `date-fns` dependency
3. ⏭️ **Next:** Restart your dev server

---

## 🚀 How to Restart the Server (Clean)

### Option 1: Using the Script (Recommended)
```powershell
.\restart-dev.ps1
```

### Option 2: Manual Commands
```bash
# Stop current server (Ctrl+C)

# Clear cache
Remove-Item node_modules\.vite -Recurse -Force

# Start server
npm run dev
```

### Option 3: Fresh Start (If still having issues)
```bash
# Stop server (Ctrl+C)

# Clear all caches
Remove-Item node_modules\.vite -Recurse -Force
Remove-Item .next -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item dist -Recurse -Force -ErrorAction SilentlyContinue

# Reinstall dependencies
npm install

# Start server
npm run dev
```

---

## 🐛 Common Errors & Solutions

### 1. "Failed to reload /App.tsx"
**Symptoms:** Server shows 500 errors, components won't load

**Causes:**
- Cached old code
- Missing dependencies
- Import errors

**Solutions:**
```bash
# 1. Clear cache and restart
Remove-Item node_modules\.vite -Recurse -Force
npm run dev

# 2. If that doesn't work, reinstall
npm install
npm run dev
```

---

### 2. "Cannot find module 'date-fns'"
**Symptoms:** NotificationsPage fails to load

**Solution:**
```bash
npm install date-fns
```

---

### 3. Import errors (NotificationsBell, NotificationsPage, etc.)
**Symptoms:** "Failed to load resource: 500"

**Causes:**
- File paths don't match
- Components not exported correctly

**Solutions:**
1. Check file exists at the path
2. Check component has `export default`
3. Clear cache and restart

---

### 4. Firebase errors
**Symptoms:** "Permission denied", "Document not found"

**Causes:**
- Missing Firebase indexes
- Incorrect security rules
- User doesn't have schoolId

**Solutions:**
1. Add Firestore indexes (see `NOTIFICATION_SYSTEM_QUICK_START.md`)
2. Update security rules (see `ANNOUNCEMENT_NOTIFICATION_SYSTEM_IMPLEMENTATION.md`)
3. Verify user document has `schoolId` and `role` fields

---

### 5. Notifications not appearing
**Symptoms:** Bell shows no count, notifications page empty

**Causes:**
- No notifications created yet
- User ID mismatch
- Firebase listener not working

**Solutions:**
1. Test by creating an announcement as admin
2. Check browser console for Firebase errors
3. Verify user is logged in:
   ```javascript
   // In browser console
   console.log(currentUser)
   ```

---

### 6. Theme doesn't persist on refresh
**Symptom:** Theme resets to default on page reload

**Cause:** Not a bug - theme persistence not implemented yet

**Status:** Working as intended (will be added in future update)

---

### 7. Profile edit doesn't save
**Symptom:** Changes don't persist after clicking "Save"

**Cause:** Firebase update not implemented (TODO in code)

**Status:** UI works, backend connection needs to be added

---

## 🔍 Debugging Tips

### Check Browser Console
Press F12 and look for:
- ❌ Red errors
- ⚠️ Yellow warnings  
- 🔵 Firebase logs

### Check Network Tab
Press F12 → Network tab:
- Look for failed requests (red)
- Check Firebase calls
- Verify API responses

### Check Firebase Console
Go to Firebase Console:
1. **Authentication** → Verify user exists
2. **Firestore** → Check notifications collection
3. **Rules** → Verify read/write permissions

### Force Clear Everything
If nothing else works:
```bash
# Stop server (Ctrl+C)

# Clear all caches
Remove-Item node_modules\.vite -Recurse -Force
Remove-Item node_modules -Recurse -Force
Remove-Item package-lock.json

# Fresh install
npm install

# Start server
npm run dev
```

Then also:
- Clear browser cache (Ctrl+Shift+Delete)
- Close all browser tabs
- Restart browser
- Open app in incognito/private window

---

## ✅ Verification Checklist

After fixing errors, verify:

- [ ] Dev server starts without errors
- [ ] App loads in browser
- [ ] No console errors
- [ ] Firebase connected (check console logs)
- [ ] Header appears with notification bell
- [ ] Profile dropdown works
- [ ] Can navigate to Notifications page
- [ ] Can navigate to Profile page
- [ ] Theme toggle works

---

## 📞 Still Having Issues?

1. Check the error message in browser console
2. Look for the specific file/line number
3. Read the error carefully - it usually tells you what's wrong
4. Search for the error in documentation
5. Make sure all new files were created properly
6. Verify imports match file locations

---

## 🎯 Quick Fix Commands

```bash
# Cache issues
Remove-Item node_modules\.vite -Recurse -Force && npm run dev

# Dependency issues  
npm install && npm run dev

# Complete reset
Remove-Item node_modules -Recurse -Force && npm install && npm run dev
```

---

**Most issues are resolved by clearing the Vite cache and restarting the server! 🚀**
