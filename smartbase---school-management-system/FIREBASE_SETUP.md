# Firebase Setup Guide

## Prerequisites

1. **Firebase Account**: Create a free account at https://firebase.google.com/
2. **Firebase CLI**: Install globally
   ```bash
   npm install -g firebase-tools
   ```

---

## Step 1: Login to Firebase

```bash
firebase login
```

This will open your browser for authentication.

---

## Step 2: Initialize Firebase Project

From the project root directory:

```bash
firebase init
```

Select:
- **Firestore**: Firestore Database
- **Storage**: Cloud Storage
- **Emulators**: Firestore and Storage emulators (for local testing)

When prompted:
- Use existing project: **smartbase-68d40** (your project ID)
- Firestore rules: `backend/firestore.rules`
- Firestore indexes: `backend/firestore.indexes.json`
- Storage rules: `backend/storage.rules`

---

## Step 3: Deploy Security Rules

### Deploy Firestore Rules:
```bash
firebase deploy --only firestore:rules
```

### Deploy Firestore Indexes:
```bash
firebase deploy --only firestore:indexes
```

### Deploy Storage Rules:
```bash
firebase deploy --only storage
```

### Deploy Everything:
```bash
firebase deploy
```

---

## Step 4: Test Locally with Emulators

Start Firebase emulators for local development:

```bash
firebase emulators:start
```

This starts:
- **Firestore Emulator**: http://localhost:8080
- **Storage Emulator**: http://localhost:9199
- **Emulator UI**: http://localhost:4000

Update backend to use emulators in development:

```typescript
// backend/src/config/firebase.ts
if (process.env.NODE_ENV === 'development') {
  connectFirestoreEmulator(db, 'localhost', 8080);
  connectStorageEmulator(storage, 'localhost', 9199);
}
```

---

## Step 5: Firebase Console Configuration

### Enable Authentication Methods:

1. Go to: https://console.firebase.google.com/project/smartbase-68d40/authentication
2. Enable:
   - ✅ **Email/Password**
   - ✅ **Phone** (optional, for SMS notifications)

### Configure Firestore Database:

1. Go to: https://console.firebase.google.com/project/smartbase-68d40/firestore
2. Create database in **production mode**
3. Choose location closest to your users
4. Security rules will be deployed via CLI

### Configure Cloud Storage:

1. Go to: https://console.firebase.google.com/project/smartbase-68d40/storage
2. Get started with default bucket
3. Security rules will be deployed via CLI

### Get Service Account Key (for Backend):

1. Go to: https://console.firebase.google.com/project/smartbase-68d40/settings/serviceaccounts
2. Click **Generate New Private Key**
3. Download the JSON file
4. Add to backend `.env`:

```env
FIREBASE_PROJECT_ID=smartbase-68d40
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@smartbase-68d40.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

---

## Security Rules Overview

### Firestore Rules (`backend/firestore.rules`):

- **Users Collection**: Users can read/update their own data, admins have full access
- **Schools Collection**: Users can read their school data, only admins can write
- **Notifications**: Users can read their own notifications and mark them as read
- **Messages**: Users can send/receive messages in real-time
- **Audit Logs**: Only super-admins can read, system writes only

### Storage Rules (`backend/storage.rules`):

- **User Profiles**: Users can upload their own profile pictures (max 5MB)
- **School Files**: School members can read, admins can upload (max 10MB)
- **Student Documents**: Admins can upload student records (max 10MB)
- **Public Assets**: Everyone can read, admins can write

---

## Firestore Indexes

The following composite indexes are configured:

1. **Users by email and school**
2. **Users by school and role**
3. **Notifications by user and date**
4. **Notifications by school, type, and date**
5. **Messages by conversation**
6. **Schools by status and date**

These will be automatically created when you deploy.

---

## Testing Security Rules

### Test Firestore Rules:

```bash
firebase emulators:exec --only firestore "npm test"
```

### Manual Testing:

1. Start emulators: `firebase emulators:start`
2. Open Emulator UI: http://localhost:4000
3. Go to Firestore tab
4. Try CRUD operations with different user contexts

---

## Production Deployment Checklist

Before deploying to production:

- [ ] Review and test all security rules
- [ ] Set up billing in Firebase Console
- [ ] Configure production database
- [ ] Enable authentication methods
- [ ] Deploy indexes first
- [ ] Deploy security rules
- [ ] Test with real users
- [ ] Set up monitoring and alerts
- [ ] Configure backup schedule

---

## Useful Commands

```bash
# Check deployment status
firebase deploy --only firestore:rules --dry-run

# View deployed rules
firebase firestore:rules:get

# Delete test data
firebase firestore:delete --all-collections

# Export data
firebase firestore:export gs://smartbase-68d40.appspot.com/backups

# Import data
firebase firestore:import gs://smartbase-68d40.appspot.com/backups/[backup-name]
```

---

## Current Firebase Project

- **Project ID**: `smartbase-68d40`
- **Project URL**: https://console.firebase.google.com/project/smartbase-68d40
- **Firestore**: https://console.firebase.google.com/project/smartbase-68d40/firestore
- **Storage**: https://console.firebase.google.com/project/smartbase-68d40/storage
- **Authentication**: https://console.firebase.google.com/project/smartbase-68d40/authentication

---

## Troubleshooting

### "Permission Denied" Errors

1. Check security rules are deployed
2. Verify user is authenticated
3. Check user has correct role/schoolId
4. View rules in Firebase Console

### Index Errors

```
The query requires an index
```

**Solution**: Deploy indexes or create manually in console

### Storage Upload Fails

1. Check file size limits
2. Verify file type is allowed
3. Check storage rules
4. Ensure user has permission

---

## Next Steps

1. Deploy security rules: `firebase deploy --only firestore:rules,storage`
2. Test with emulators: `firebase emulators:start`
3. Create test users in authentication
4. Test mobile app with real Firebase backend
5. Monitor usage in Firebase Console

Your Firebase backend is now ready for production!
