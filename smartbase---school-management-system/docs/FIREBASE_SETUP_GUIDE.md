# Firebase Project Setup Guide

## Prerequisites

- Node.js installed (v16 or later)
- npm or yarn package manager
- Firebase CLI installed (`npm install -g firebase-tools`)
- A Google account

---

## Step 1: Create Firebase Project

1. **Go to Firebase Console**
   - Visit [https://console.firebase.google.com/](https://console.firebase.google.com/)
   - Click "Add project" or "Create a project"

2. **Configure Project**
   - **Project name**: `smartbase-school-management` (or your preferred name)
   - **Google Analytics**: Enable (recommended for monitoring)
   - **Analytics location**: Select your country
   - Click "Create project"

3. **Wait for Project Creation**
   - Firebase will set up your project (takes 30-60 seconds)
   - Click "Continue" when done

---

## Step 2: Register Your Web App

1. **Add Web App to Project**
   - In Firebase Console, click the **Web icon** (`</>`) to add a web app
   - **App nickname**: `SmartBase Web App`
   - **Firebase Hosting**: Check this box (we'll set it up later)
   - Click "Register app"

2. **Copy Firebase Configuration**
   - Firebase will display your config object:
   ```javascript
   const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "your-project.firebaseapp.com",
     projectId: "your-project-id",
     storageBucket: "your-project.appspot.com",
     messagingSenderId: "123456789",
     appId: "1:123456789:web:abcdef123456"
   };
   ```
   - **Keep this information safe!**

3. **Update Environment Files**
   
   Create `.env.local` file in your project root:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key_here
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain_here
   VITE_FIREBASE_PROJECT_ID=your_project_id_here
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket_here
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id_here
   VITE_FIREBASE_APP_ID=your_app_id_here
   ```

   Create `.env.production` file for production:
   ```env
   VITE_FIREBASE_API_KEY=your_production_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_production_auth_domain
   # ... rest of production config
   ```

---

## Step 3: Enable Firebase Services

### 3.1 Enable Authentication

1. In Firebase Console, go to **Authentication**
2. Click "Get started"
3. Enable sign-in methods:
   - **Email/Password**: Enable
   - **Google**: Enable (optional but recommended)
   - **Anonymous**: Enable for testing (optional)

### 3.2 Create Firestore Database

1. Go to **Firestore Database**
2. Click "Create database"
3. **Security rules**: Start in **test mode** (we'll secure it later)
4. **Location**: Choose closest to your users
5. Click "Enable"

### 3.3 Enable Firebase Storage

1. Go to **Storage**
2. Click "Get started"
3. **Security rules**: Start in **test mode**
4. **Location**: Use same as Firestore
5. Click "Done"

---

## Step 4: Configure Firestore Security Rules

1. **Go to Firestore Database > Rules**
2. **Replace default rules** with comprehensive role-based rules (see `firestore.rules` file)
3. Click "Publish"

---

## Step 5: Set Up Firebase Indexes

### Why Indexes?

Firestore requires composite indexes for complex queries. Without them, queries will fail.

### Create Indexes

**Option 1: Automatic (Recommended)**
1. Run your app and trigger queries
2. Check browser console for index creation links
3. Click links to auto-create indexes

**Option 2: Manual**
1. Go to **Firestore Database > Indexes**
2. Create indexes based on `firestore.indexes.json`

**Option 3: Use Firebase CLI**
```bash
firebase deploy --only firestore:indexes
```

---

## Step 6: Backend Firebase Admin SDK Setup

### 6.1 Generate Service Account Key

1. Go to **Project Settings** (gear icon) > **Service accounts**
2. Click "Generate new private key"
3. Download the JSON file
4. **IMPORTANT**: Keep this file secure! Never commit to Git!

### 6.2 Configure Backend

1. Save the service account file as:
   ```
   server/config/serviceAccountKey.json
   ```

2. Add to `.gitignore`:
   ```
   server/config/serviceAccountKey.json
   *.json
   !package.json
   ```

3. Create `server/.env`:
   ```env
   GOOGLE_APPLICATION_CREDENTIALS=./config/serviceAccountKey.json
   PORT=5000
   ```

4. Initialize Firebase Admin in your server:
   ```javascript
   // server/config/firebase-admin.js
   const admin = require('firebase-admin');
   const serviceAccount = require('./serviceAccountKey.json');

   admin.initializeApp({
     credential: admin.credential.cert(serviceAccount),
     storageBucket: 'your-project.appspot.com'
   });

   module.exports = admin;
   ```

---

## Step 7: Test Firebase Connection

### Run Connection Tests

```bash
# Start your development server
npm run dev

# In browser console, run:
import { quickFirebaseTest } from './utils/firebaseTest';
quickFirebaseTest();
```

### Expected Output

```
🔥 Starting Firebase Connection Tests...

📊 Firebase Connection Test Results:
============================================================

1. ✅ Firestore Connection
   Status: SUCCESS
   Message: Successfully connected to Firestore

2. ✅ Firestore Read/Write
   Status: SUCCESS
   Message: Successfully wrote and read from Firestore

3. ✅ Firebase Auth
   Status: SUCCESS
   Message: Auth initialized (no user signed in)

4. ✅ Firebase Storage
   Status: SUCCESS
   Message: Successfully uploaded and retrieved file from Storage

============================================================

✨ Tests Passed: 4/4
```

---

## Step 8: Create Initial Data Structure

### Firestore Collections

Create these collections with sample documents:

#### 1. **users**
```javascript
{
  id: "user123",
  email: "admin@school.com",
  name: "Admin User",
  role: "admin",
  schoolId: "school123",
  createdAt: "2024-01-01T00:00:00.000Z"
}
```

#### 2. **schools**
```javascript
{
  id: "school123",
  name: "Demo School",
  address: "123 School St",
  adminId: "user123",
  createdAt: "2024-01-01T00:00:00.000Z"
}
```

#### 3. **grades**
```javascript
{
  studentId: "student123",
  classId: "class123",
  subject: "Mathematics",
  grade: 85,
  term: "Fall 2024",
  teacherId: "teacher123"
}
```

#### 4. **assignments**
```javascript
{
  title: "Math Homework 1",
  description: "Complete exercises 1-10",
  subject: "Mathematics",
  teacherId: "teacher123",
  classId: "class123",
  dueDate: "2024-12-31",
  status: "Pending"
}
```

#### 5. **attendance**
```javascript
{
  studentId: "student123",
  classId: "class123",
  date: "2024-01-15",
  status: "Present",
  subject: "Mathematics",
  teacherId: "teacher123"
}
```

---

## Step 9: Enable Firebase Features (Optional)

### 9.1 Firebase Analytics

Already enabled if you chose it during project creation.

### 9.2 Firebase Cloud Messaging (Push Notifications)

1. Go to **Cloud Messaging**
2. Generate Web Push certificate
3. Add to your web app config

### 9.3 Firebase Performance Monitoring

1. Go to **Performance**
2. Click "Get started"
3. Add Performance SDK to your app

---

## Step 10: Deploy Security Rules and Indexes

```bash
# Login to Firebase
firebase login

# Initialize Firebase in your project
firebase init

# Select:
# - Firestore
# - Storage
# - Hosting
# - Functions (if using Cloud Functions)

# Deploy everything
firebase deploy

# Or deploy specific services
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
firebase deploy --only storage
```

---

## Troubleshooting

### Common Issues

#### 1. **"Permission denied" errors**
- **Cause**: Security rules blocking access
- **Solution**: Check Firestore rules match your user role
- **Quick fix**: Temporarily use test mode rules:
  ```javascript
  rules_version = '2';
  service cloud.firestore {
    match /databases/{database}/documents {
      match /{document=**} {
        allow read, write: if true; // ONLY FOR TESTING!
      }
    }
  }
  ```

#### 2. **"Missing indexes" errors**
- **Cause**: Complex queries need composite indexes
- **Solution**: Click the index creation link in console error
- **Or**: Deploy indexes using `firebase deploy --only firestore:indexes`

#### 3. **"Storage bucket not configured"**
- **Cause**: Storage not enabled or bucket name incorrect
- **Solution**: 
  - Enable Storage in Firebase Console
  - Check bucket name in config matches Firebase

#### 4. **"Auth domain is not authorized"**
- **Cause**: Domain not whitelisted
- **Solution**: 
  - Go to Authentication > Settings > Authorized domains
  - Add your localhost and production domains

---

## Security Best Practices

1. **Never commit**:
   - `.env` files
   - `serviceAccountKey.json`
   - Any files with API keys

2. **Use environment variables** for all sensitive data

3. **Enable App Check** (protects against abuse):
   ```bash
   firebase appcheck
   ```

4. **Monitor usage** in Firebase Console regularly

5. **Set up billing alerts** to avoid unexpected charges

6. **Review security rules** regularly

7. **Rotate service account keys** periodically

---

## Next Steps

- ✅ Firebase project created and configured
- ✅ Environment variables set up
- ✅ Services enabled (Auth, Firestore, Storage)
- ✅ Security rules deployed
- ✅ Indexes created
- ✅ Connection tests passed

**You're ready to start developing!** 🚀

Continue to:
- [Firestore Security Rules Guide](./FIRESTORE_SECURITY_RULES.md)
- [Firebase Indexes Configuration](./FIREBASE_INDEXES.md)
- [Deployment Guide](./DEPLOYMENT_GUIDE.md)
