# Quick Start - Authentication Testing

## 🚀 Get Started in 3 Steps

### Step 1: Create Your Super Admin Account
1. Open `setup-super-admin.html` in your browser
2. Enter email: `admin@smartbase.com` (or any email)
3. Enter password: `Admin123!` (min 6 characters)
4. Click "Create Super Admin Account"
5. Wait for redirect to Super Admin Portal

### Step 2: Login as Super Admin
1. Go to: https://smartbase-68d40.web.app/super-admin
2. Login with the credentials you just created
3. You'll see the Super Admin Dashboard

### Step 3: Create a School and Test School Login
1. In Super Admin Dashboard, create a test school:
   - Name: "Test Academy"
   - Status: Active
2. Create a test student/teacher/admin for that school (through Firebase Console or Admin UI)
3. Set their role using the `setUserRole` function
4. Test login at: https://smartbase-68d40.web.app
5. Select "Test Academy" from the school list
6. Login with the user credentials

---

## 🔑 Two Login Portals

| Portal | URL | Users |
|--------|-----|-------|
| **School Portal** | https://smartbase-68d40.web.app | Students, Teachers, Parents, Admins |
| **Super Admin Portal** | https://smartbase-68d40.web.app/super-admin | Super Admins Only |

---

## ✅ What's Fixed

- ✅ Login now authenticates with Firebase (no more demo mode)
- ✅ School list fetches real schools from Firestore
- ✅ Role-based routing works properly
- ✅ Super Admin has dedicated secure login portal
- ✅ Users can only access their assigned school
- ✅ Logout functionality implemented
- ✅ Error messages display properly
- ✅ Loading states during authentication

---

## 🧪 Testing Checklist

### Test Super Admin Login
- [ ] Open https://smartbase-68d40.web.app/super-admin
- [ ] Try invalid credentials (should show error)
- [ ] Login with valid super admin account
- [ ] Verify Super Admin Dashboard loads
- [ ] Check you can create/manage schools
- [ ] Test logout button

### Test School User Login
- [ ] Open https://smartbase-68d40.web.app
- [ ] Click "Login to Your School"
- [ ] Verify only active schools appear
- [ ] Search for a school
- [ ] Select a school
- [ ] Try invalid credentials (should show error)
- [ ] Login with valid school user
- [ ] Verify correct dashboard loads based on role
- [ ] Test logout button

### Test Security
- [ ] Try accessing super admin portal with school user (should deny)
- [ ] Try accessing school with wrong schoolId (should deny)
- [ ] Verify super admin can't login through school portal
- [ ] Check error messages are user-friendly

---

## 📝 Important Notes

1. **First Time Setup**: Use `setup-super-admin.html` to create your first super admin
2. **School Status**: Only schools with `status: 'active'` appear in the selector
3. **Custom Claims**: Users need proper custom claims set via `setUserRole` function
4. **Firestore Rules**: Current rules give super admins full access
5. **Logout**: Always use the logout button to properly sign out

---

## 🐛 Common Issues

**Issue**: No schools appearing in list
- **Fix**: Make sure you've created schools in Firestore with `status: 'active'`

**Issue**: "Access denied" error
- **Fix**: Check that user has correct custom claims (role, schoolId, superAdmin)

**Issue**: Can't login as super admin
- **Fix**: Ensure `superAdmin` custom claim is set to `true` via `setUserRole` function

**Issue**: User can't access their school
- **Fix**: Verify `schoolId` custom claim matches the school they're trying to access

---

## 📚 Documentation

- Full details: `AUTHENTICATION_GUIDE.md`
- Deployment info: `DEPLOYMENT_COMPLETE.md`
- Permissions: `PERMISSION_FIX_GUIDE.md`

---

## 🎉 You're All Set!

The authentication system is fully deployed and ready to use. Start by creating your super admin account, then create schools and users as needed.

**Live URLs:**
- Main App: https://smartbase-68d40.web.app
- Super Admin: https://smartbase-68d40.web.app/super-admin
- Firebase Console: https://console.firebase.google.com/project/smartbase-68d40

Happy testing! 🚀
