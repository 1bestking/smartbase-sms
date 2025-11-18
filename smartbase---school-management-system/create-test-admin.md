# Create Test School Admin Account

## Current Situation
- You have 4 super admin accounts
- Super admins **cannot** login at main portal
- You need to create a school and school admin first

---

## Quick Fix - Create Test School & Admin

### Option 1: Via Super Admin Dashboard (Recommended)

1. **Login as Super Admin:**
   - Go to: `https://smartbase-68d40.web.app/super-admin`
   - Email: `king@gmail.com` or `yex@gmail.com`
   - Password: (your password)

2. **Create School:**
   - Click "School Management" in sidebar
   - Click "Create School" button
   - Fill Step 1 (School Details):
     ```
     School Name: Test Academy
     Address: 123 Test Street
     Contact: +1-555-0100
     Email: info@testacademy.com
     Motto: Excellence in Education
     Plan: Standard
     ```
   - Fill Step 2 (Admin Account):
     ```
     First Name: Test
     Last Name: Admin
     Email: admin@testacademy.com
     Password: TestAdmin123!
     Phone: +1-555-0101
     ```
   - Click "Create School & Admin"
   - **SAVE THE CREDENTIALS!**

3. **Test Main Portal Login:**
   - Logout from super admin
   - Go to: `https://smartbase-68d40.web.app`
   - Click "Login to Your School"
   - Select "Test Academy"
   - Login with: `admin@testacademy.com` / `TestAdmin123!`

---

## Your Existing Accounts

### Super Admin Accounts (Use at `/super-admin` portal)
| Email | Custom Claims | Portal |
|-------|---------------|--------|
| `king@gmail.com` | ✅ Full super admin | `/super-admin` |
| `yex@gmail.com` | ✅ Full super admin | `/super-admin` |
| `kinelol877@gmail.com` | ✅ Super admin | `/super-admin` |
| `yes@gmail.com` | ✅ Super admin | `/super-admin` |

### Regular Account (Use at main portal - but not admin)
| Email | Status | Portal |
|-------|--------|--------|
| `smartbase@gmail.com` | ⚠️ No custom claims | Main portal (limited) |

---

## Why You're Getting the Error

```
Error: auth/invalid-credential
```

**Reason:** You're trying to login at the main portal with super admin credentials.

**The Fix:**
1. Super admins → Use `/super-admin` portal
2. School admins → Use main portal (create one first via super admin)
3. Teachers/Students → Use main portal (create via school admin)

---

## Quick Test Commands

If you want to test via Firebase CLI:

```powershell
# Check your super admin claims
firebase auth:export check.json
# Look for "customAttributes" in the JSON
```

---

## Expected Behavior

✅ **Correct:**
- Super admin logs in at `/super-admin` → ✅ Success
- School admin logs in at main portal → ✅ Success

❌ **Incorrect (Will Fail):**
- Super admin logs in at main portal → ❌ Error: "Use Super Admin portal"
- School admin logs in at `/super-admin` → ❌ Error: "Access denied"

---

## Next Steps

1. **Right now:** Login at `https://smartbase-68d40.web.app/super-admin` with `king@gmail.com`
2. **Create:** A test school and admin account
3. **Then test:** Main portal with the school admin credentials

---

**The system is working correctly!** You just need to use the right portal for the right account type. 🎯
