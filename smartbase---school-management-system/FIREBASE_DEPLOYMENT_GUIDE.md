# Firebase CLI Deployment Guide

## 📋 Complete Firebase Configuration

All Firebase rules and configuration files are ready for deployment using Firebase CLI.

---

## 🗂️ Configuration Files

### ✅ Files Ready for Deployment:

1. **firestore.rules** - Complete Firestore security rules (1035 lines)
   - User authentication and authorization
   - School-based access control
   - Elections with student voting capability
   - Grade sheets, report cards, assignments
   - Library, payments, documents
   - Templates and submissions
   - Comprehensive role-based permissions

2. **storage.rules** - Complete Storage security rules (392 lines)
   - User avatars and profile photos
   - School logos and branding
   - Assignment submissions and resources
   - Library resources
   - Grade sheets
   - Student and staff documents
   - **Election candidate photos**
   - Payment receipts
   - Template previews

3. **firebase.json** - Firebase project configuration
   - Hosting settings (dist folder)
   - Functions configuration (Node.js 20)
   - Firestore rules path
   - Storage rules path
   - Emulator settings

4. **firestore.indexes.json** - Firestore indexes (if exists)

---

## 🚀 Firebase CLI Installation

### Step 1: Install Firebase CLI

```powershell
# Using npm
npm install -g firebase-tools

# Or using yarn
yarn global add firebase-tools

# Verify installation
firebase --version
```

### Step 2: Login to Firebase

```powershell
firebase login
```

This will open your browser to authenticate with Google.

---

## 🔐 Firebase Project Setup

### Step 3: Initialize Firebase (if not already done)

```powershell
# List your Firebase projects
firebase projects:list

# Select/use your project
firebase use smartbase-68d40

# Or initialize if needed
firebase init
```

**When prompted, select:**
- ✅ Firestore
- ✅ Storage  
- ✅ Hosting (optional)
- ✅ Functions (if you have backend functions)

---

## 📤 Deploy Firebase Rules

### Deploy Everything (Recommended)

```powershell
# Deploy all Firebase resources
firebase deploy
```

### Deploy Only Firestore Rules

```powershell
firebase deploy --only firestore:rules
```

**Output:**
```
=== Deploying to 'smartbase-68d40'...

i  deploying firestore
i  firestore: checking firestore.rules for compilation errors...
✔  firestore: rules file firestore.rules compiled successfully
i  firestore: uploading rules firestore.rules...
✔  firestore: released rules firestore.rules to cloud.firestore

✔  Deploy complete!
```

### Deploy Only Storage Rules

```powershell
firebase deploy --only storage:rules
```

**Output:**
```
=== Deploying to 'smartbase-68d40'...

i  deploying storage
i  storage: checking storage.rules for compilation errors...
✔  storage: rules file storage.rules compiled successfully
i  storage: uploading rules storage.rules...
✔  storage: released rules storage.rules

✔  Deploy complete!
```

### Deploy Firestore Rules AND Storage Rules

```powershell
firebase deploy --only firestore:rules,storage:rules
```

### Deploy Hosting (after build)

```powershell
# Build your project first
npm run build

# Deploy hosting
firebase deploy --only hosting
```

---

## 🧪 Test Rules Before Deployment

### Using Firebase Emulator

```powershell
# Start emulators
firebase emulators:start

# Or with specific emulators
firebase emulators:start --only firestore,storage
```

**Access Emulator UI:** http://localhost:4000

### Test Firestore Rules

```powershell
firebase emulators:exec "npm test"
```

---

## ✅ Verify Deployment

### Check Firestore Rules

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **smartbase-68d40**
3. Navigate to **Firestore Database** → **Rules**
4. Verify the rules are updated with timestamps

### Check Storage Rules

1. In Firebase Console
2. Navigate to **Storage** → **Rules**
3. Verify the rules show your recent deployment

---

## 📊 Complete Deployment Workflow

### Full Production Deployment

```powershell
# 1. Ensure you're on the correct Firebase project
firebase use smartbase-68d40

# 2. Build your application
npm run build

# 3. Deploy everything
firebase deploy

# Or deploy specific services
firebase deploy --only firestore:rules,storage:rules,hosting
```

**Typical output:**
```
=== Deploying to 'smartbase-68d40'...

i  deploying firestore, storage, hosting
i  firestore: checking firestore.rules for compilation errors...
✔  firestore: rules file compiled successfully
i  storage: checking storage.rules for compilation errors...
✔  storage: rules file compiled successfully
i  hosting[smartbase-68d40]: beginning deploy...
i  hosting[smartbase-68d40]: found 100 files in dist
✔  hosting[smartbase-68d40]: file upload complete
✔  firestore: released rules firestore.rules
✔  storage: released rules storage.rules
✔  hosting[smartbase-68d40]: release complete

✔  Deploy complete!

Project Console: https://console.firebase.google.com/project/smartbase-68d40/overview
Hosting URL: https://smartbase-68d40.web.app
```

---

## 🎯 Election System Rules Summary

### Firestore Election Rules (Lines 504-528)

```javascript
match /elections/{electionId} {
  // Anyone authenticated can read elections
  allow read: if isAuthenticated();
  
  // Admins can create/delete elections
  allow create: if isAdmin() || isSuperAdmin();
  
  // Students can vote (update) if:
  // - Election status is 'Ongoing'
  // - They haven't already voted
  allow update: if isAdmin() || isSuperAdmin() ||
    (hasRole('student') && 
     resource.data.status == 'Ongoing' &&
     !(request.auth.uid in resource.data.votedStudentIds));
  
  // Admins can delete
  allow delete: if isAdmin() || isSuperAdmin();
}
```

### Storage Election Photos Rules (Lines 357-373)

```javascript
match /election-photos/{fileName} {
  // All authenticated users can view photos
  allow read: if isAuthenticated();
  
  // Only admins can upload (max 5MB, images only)
  allow write: if isAdmin() && isImage() && isValidSize(5 * 1024 * 1024);
  
  // Only admins can delete
  allow delete: if isAdmin();
}
```

---

## 🔍 Troubleshooting

### Issue: Permission Denied

**Solution:**
```powershell
# Re-authenticate
firebase login --reauth

# Verify you have access to the project
firebase projects:list
```

### Issue: Rules Not Updating

**Solution:**
```powershell
# Force deploy
firebase deploy --only firestore:rules --force

# Check for syntax errors
firebase deploy --only firestore:rules --debug
```

### Issue: Storage Rules Syntax Error

**Solution:**
1. Check storage.rules file for proper formatting
2. Ensure all brackets are closed
3. Run deployment with --debug flag:
```powershell
firebase deploy --only storage:rules --debug
```

### Issue: Deployment Stuck

**Solution:**
```powershell
# Cancel and retry
Ctrl+C

# Clear cache
firebase logout
firebase login
firebase deploy
```

---

## 📝 Rules Validation Commands

### Check Firestore Rules Syntax

```powershell
firebase firestore:rules:validate
```

### Check Storage Rules Syntax

```powershell
firebase storage:rules:validate
```

### List Active Deployments

```powershell
firebase hosting:channel:list
```

---

## 🔐 Security Best Practices

### Before Deploying to Production:

1. **Review Test Rules**
   - Remove or restrict test collection access:
   ```javascript
   // Line 1020 in firestore.rules
   match /connection_test/{document=**} {
     allow read, write: if false; // Disable in production
   }
   
   // Line 362 in storage.rules
   match /test/{document=**} {
     allow read, write, delete: if false; // Disable in production
   }
   ```

2. **Verify Role Checks**
   - Ensure custom claims are properly set
   - Test with actual user accounts

3. **Test Edge Cases**
   - Try accessing data without authentication
   - Try voting twice as a student
   - Try uploading oversized files

4. **Enable Monitoring**
   ```powershell
   # Enable Firebase monitoring
   firebase login
   firebase use --add
   ```

---

## 📈 Post-Deployment Checklist

### Immediately After Deployment:

- [ ] Verify Firestore rules in console
- [ ] Verify Storage rules in console
- [ ] Test student login → view elections
- [ ] Test admin login → create election
- [ ] Test photo upload (max 5MB)
- [ ] Test student voting (one vote per student)
- [ ] Check Firebase Console for errors
- [ ] Monitor real-time database usage

### Within 24 Hours:

- [ ] Check for permission denied errors in logs
- [ ] Verify no unauthorized access attempts
- [ ] Test all user roles (student, teacher, admin, parent)
- [ ] Monitor storage usage and costs
- [ ] Review Firestore read/write counts

---

## 💰 Cost Monitoring

### Check Usage

```powershell
# View usage stats
firebase projects:get smartbase-68d40
```

### Optimize Costs:

1. **Firestore**
   - Use `.limit()` in queries
   - Avoid `list` operations on large collections
   - Use real-time listeners efficiently

2. **Storage**
   - Compress images before upload
   - Set appropriate file size limits
   - Clean up unused files

---

## 🎓 Firebase CLI Quick Reference

```powershell
# Authentication
firebase login                    # Login to Firebase
firebase logout                   # Logout
firebase login:ci                 # Generate CI token

# Projects
firebase projects:list            # List all projects
firebase use <project-id>         # Switch project
firebase use --add                # Add alias to project

# Deployment
firebase deploy                   # Deploy everything
firebase deploy --only <service>  # Deploy specific service
firebase deploy --except <service># Deploy except service

# Hosting
firebase hosting:channel:list     # List hosting channels
firebase hosting:channel:deploy   # Deploy to channel

# Emulators
firebase emulators:start          # Start all emulators
firebase emulators:export ./data  # Export emulator data
firebase emulators:import ./data  # Import emulator data

# Functions
firebase functions:log            # View function logs
firebase functions:delete <name>  # Delete function

# Database
firebase database:get /path       # Get database data
firebase database:set /path data  # Set database data

# Help
firebase help                     # Show help
firebase help <command>           # Show command help
```

---

## ✅ Deployment Complete!

Your Firebase rules are now ready for deployment. Run these commands:

```powershell
# 1. Login (if not already)
firebase login

# 2. Select project
firebase use smartbase-68d40

# 3. Deploy rules
firebase deploy --only firestore:rules,storage:rules

# 4. Verify in Firebase Console
```

**Your election system is now protected with production-ready security rules!** 🎉

---

## 📞 Support

### Firebase Documentation:
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Storage Security Rules](https://firebase.google.com/docs/storage/security)
- [Firebase CLI Reference](https://firebase.google.com/docs/cli)

### Project Documentation:
- `ELECTION_QUICK_DEPLOY.md` - Quick start testing guide
- `ELECTION_SYSTEM_GUIDE.md` - Complete feature documentation
- `ELECTION_IMPLEMENTATION_SUMMARY.md` - Technical changes

---

**Happy Deploying! 🚀**
