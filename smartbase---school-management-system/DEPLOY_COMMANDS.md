# 🚀 Quick Firebase Deployment Commands

## Install Firebase CLI
```powershell
npm install -g firebase-tools
```

## Login & Select Project
```powershell
firebase login
firebase use smartbase-68d40
```

## Deploy All Rules
```powershell
firebase deploy --only firestore:rules,storage:rules
```

## Full Deployment (Rules + Hosting)
```powershell
npm run build
firebase deploy
```

---

## 📁 Files Configured

✅ **firestore.rules** (1035 lines)
- Complete security rules for entire project
- Elections with student voting
- All collections protected

✅ **storage.rules** (392 lines)
- Complete storage security rules
- Election candidate photos
- All file uploads protected

✅ **firebase.json**
- Project configuration
- Hosting, Functions, Emulators

---

## ✅ What's Ready

- [x] Firestore rules with election voting capability
- [x] Storage rules with election photo uploads
- [x] Firebase CLI configuration
- [x] Build successful (TypeScript compiled)
- [x] Development server running (localhost:3001)

---

## 🎯 Next Action

**Deploy the rules:**
```powershell
firebase deploy --only firestore:rules,storage:rules
```

**Then test the election system!**

---

See `FIREBASE_DEPLOYMENT_GUIDE.md` for complete documentation.
