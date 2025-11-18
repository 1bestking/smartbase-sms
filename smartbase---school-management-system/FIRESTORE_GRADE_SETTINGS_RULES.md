# Firestore Security Rules for Grade Settings

## ⚠️ IMPORTANT: Add These Rules to Your Firestore

You need to add these rules to your Firebase Console:

### 📍 **Where to Add**
1. Go to **Firebase Console** → Your Project
2. Click **Firestore Database** (left sidebar)
3. Click **Rules** tab at the top
4. Add the rules below to your existing rules file

---

## 🔐 **Rules to Add**

Add this inside your `rules_version = '2';` block, within the `match /databases/{database}/documents` section:

```javascript
// Grade Settings - Admin can read/write, Teachers can read
match /schools/{schoolId}/gradeSettings/{settingId} {
  // Admins can read and write grade settings for their school
  allow read, write: if request.auth != null && 
                       get(/databases/$(database)/documents/users/$(request.auth.uid)).data.schoolId == schoolId &&
                       get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
  
  // Teachers can read grade settings (to apply them in templates)
  allow read: if request.auth != null && 
              get(/databases/$(database)/documents/users/$(request.auth.uid)).data.schoolId == schoolId &&
              get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'teacher';
}
```

---

## 📝 **Complete Example**

Your complete Firestore rules should look something like this:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // ... your existing rules ...
    
    // Users collection
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      allow read: if request.auth != null;
    }
    
    // Schools collection
    match /schools/{schoolId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.token.role == 'admin';
      
      // Grade Settings subcollection - NEW!
      match /gradeSettings/{settingId} {
        // Admins can read and write
        allow read, write: if request.auth != null && 
                           get(/databases/$(database)/documents/users/$(request.auth.uid)).data.schoolId == schoolId &&
                           get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
        
        // Teachers can read (to apply settings)
        allow read: if request.auth != null && 
                    get(/databases/$(database)/documents/users/$(request.auth.uid)).data.schoolId == schoolId &&
                    get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'teacher';
      }
    }
    
    // ... rest of your rules ...
  }
}
```

---

## ✅ **After Adding Rules**

1. Click **"Publish"** in the Firebase Console
2. Refresh your app
3. Try accessing Grade Settings again
4. The permission errors should be gone!

---

## 🔍 **What These Rules Do**

- ✅ **Admins** can create, read, update, and delete grade settings for their school
- ✅ **Teachers** can read grade settings (so they're applied in templates)
- ❌ **Students/Parents** cannot access grade settings
- ❌ **Users from other schools** cannot access your school's settings

---

## 🧪 **Testing**

After adding the rules:
1. Log in as **Admin**
2. Go to **Grade Settings** (sidebar)
3. Add a keyword: "Assignment" = 40 pts
4. Click **Save** → Should work! ✅
5. Create a template with a table
6. Column header "Assignment 1" → Should auto-limit to 40 pts ✅
