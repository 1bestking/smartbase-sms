# User Management System - Quick Reference

## 🚀 Quick Start (5 Minutes)

### 1. Deploy Functions & Rules
```bash
cd functions
npm install && npm run build
firebase deploy --only functions,firestore:rules
```

### 2. Create Super Admin
```bash
# In Firebase Console → Authentication
# Add user: superadmin@smartbase.com

# Then set claims via Cloud Function:
curl -X POST https://YOUR_REGION-YOUR_PROJECT.cloudfunctions.net/setUserRole \
  -H "Content-Type: application/json" \
  -d '{"email": "superadmin@smartbase.com", "role": "superAdmin", "isFirstSuperAdmin": true}'
```

### 3. Login & Create School
1. Go to `/super-admin`
2. Login with super admin credentials
3. Click "Create School"
4. Fill form → Create School & Admin

### 4. Test Admin Access
1. Logout, go to main portal
2. Select school → Login as admin
3. Create users via User Management

---

## 📋 User Roles Cheat Sheet

| Role | Login Portal | Can Create | Cannot Access |
|------|-------------|------------|---------------|
| **Super Admin** | `/super-admin` | Schools, Admins | Main Portal |
| **School Admin** | Main Portal | Teachers, Reg Ops, Parents, Students | Super Admin Portal |
| **Reg Operator** | Main Portal | Students, Parents, Staff, Teachers | Super Admin Portal |
| **Others** | Main Portal | Nothing | Super Admin Portal |

---

## 🔑 Key Files

### Components
- `components/superadmin/SchoolCreationModal.tsx` - School creation UI
- `components/dashboard/SuperAdminDashboard.tsx` - Super admin dashboard
- `components/landing/PublicLandingPage.tsx` - Main portal login
- `components/landing/SuperAdminLoginPage.tsx` - Super admin login

### Backend
- `functions/src/index.ts` - Firebase Functions (lines 497-753)
  - `setUserRole` (497-564)
  - `createSchoolAdmin` (569-643)
  - `createSchoolUser` (649-753)

### Security
- `firestore.rules` - Database security rules
- `src/services/api.ts` - API service with Firebase Functions integration

---

## 🔧 Common Commands

### Deploy
```bash
# Deploy everything
firebase deploy

# Deploy only functions
firebase deploy --only functions

# Deploy only rules
firebase deploy --only firestore:rules
```

### Test Locally
```bash
# Start emulators
firebase emulators:start

# Functions shell
firebase functions:shell
```

### Debug
```bash
# View function logs
firebase functions:log

# View firestore rules
firebase firestore:rules get
```

---

## 🐛 Common Issues

### "Permission denied"
→ Redeploy rules: `firebase deploy --only firestore:rules`

### "Function not found"
→ Deploy functions: `firebase deploy --only functions`

### "Custom claims not set"
→ Force token refresh:
```javascript
await firebase.auth().currentUser.getIdToken(true);
```

### "schoolId mismatch"
→ Check user document and custom claims match

---

## 📞 Support Contacts

- Testing Guide: `USER_MANAGEMENT_TESTING_GUIDE.md`
- Implementation Details: `USER_MANAGEMENT_IMPLEMENTATION_SUMMARY.md`
- Firebase Console: https://console.firebase.google.com
- Functions Logs: Firebase Console → Functions → Logs

---

## ✅ Pre-Deployment Checklist

- [ ] Functions deployed
- [ ] Firestore rules deployed
- [ ] Super admin created
- [ ] Test school created
- [ ] Test users created
- [ ] Cross-portal access blocked
- [ ] School isolation working
- [ ] Audit logs created

---

## 🎯 Success Indicators

✅ Super admin can create schools  
✅ Super admin cannot access main portal  
✅ School admin can create users  
✅ School admin cannot access super admin portal  
✅ Registration operator can create users  
✅ Users isolated by school  
✅ Firestore rules enforcing security  

---

**Version:** 1.0.0 | **Status:** Production Ready | **Updated:** 2025-01-18
