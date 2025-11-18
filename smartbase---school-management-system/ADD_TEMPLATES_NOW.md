# Add Receipt Templates NOW - Step by Step

## 🎯 Goal
Get 4 receipt templates visible in your Designer → Template Library in 5 minutes!

---

## ⚡ Quick Setup (Choose ONE method)

### Method 1: Using the Script (FASTEST - 5 minutes)

#### Step 1: Get Your Information

You need 3 pieces of information:

1. **School ID**
   - Log in to your admin account
   - Open browser console (F12)
   - Type: `localStorage.getItem('schoolId')`
   - Copy the value (without quotes)

2. **Admin UID**
   - In browser console, type: `localStorage.getItem('userId')`
   - Copy the value (without quotes)

3. **Firebase Config**
   - Open file: `src/config/firebase.ts`
   - Copy the firebaseConfig object

#### Step 2: Edit the Script

1. Open file: **`addReceiptTemplatesNow.js`**
2. Find lines 10-22 at the top
3. Replace these values:

```javascript
// Replace line 10
const SCHOOL_ID = 'your-actual-school-id';

// Replace line 11
const ADMIN_UID = 'your-actual-admin-uid';

// Replace line 12
const ADMIN_NAME = 'Your Name';

// Replace lines 15-22 with your Firebase config
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-auth-domain",
  projectId: "your-project-id",
  storageBucket: "your-storage-bucket",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id"
};
```

#### Step 3: Run the Script

```bash
# In your project folder, run:
node addReceiptTemplatesNow.js
```

#### Step 4: Verify

1. Log in to your admin account
2. Go to: **Academics → Designer**
3. Click: **Template Library**
4. You should see 4 receipt templates!

---

### Method 2: Add Directly via Firestore Console (10 minutes)

If you prefer to add manually through Firebase Console:

#### Step 1: Open Firestore Console
1. Go to: https://console.firebase.google.com
2. Select your project
3. Click "Firestore Database"
4. Click "Start collection" or go to `spreadsheetTemplates`

#### Step 2: Add Template 1 (Classic Professional)

Click "Add document" and enter:

**Document ID:** (Auto-generate)

**Fields:**
```
schoolId: "your-school-id" (string)
name: "Classic Professional Receipt" (string)
description: "Traditional formal receipt with clean layout" (string)
type: "receipt" (string)
category: "receipt" (string)
visibility: "visible" (string)
createdBy: "your-admin-uid" (string)
createdByName: "Admin" (string)
createdAt: (timestamp - click "set to current time")
lastModified: (timestamp - click "set to current time")
elementsCount: 29 (number)
isTemplate: true (boolean)
templateType: "receipt" (string)
pageSize: {width: 800, height: 1000} (map)
elements: [COPY FROM FILE - see below] (array)
```

**For elements array:**
- Copy the `elements` array from the `addReceiptTemplatesNow.js` file
- Lines 37-82 for Template 1
- Paste into Firestore console as JSON

#### Step 3: Repeat for Templates 2, 3, 4

Use the same process for:
- Template 2: Lines 93-109
- Template 3: Lines 120-140
- Template 4: Lines 151-169

---

### Method 3: Quick Test via Browser Console (IMMEDIATE)

For instant testing without files:

#### Step 1: Log in to Admin Account

#### Step 2: Open Browser Console (F12)

#### Step 3: Paste This Code

```javascript
// Get Firebase imports
const { collection, addDoc, Timestamp } = await import('firebase/firestore');
const { db } = await import('./src/config/firebase');

// Your info
const schoolId = localStorage.getItem('schoolId');
const adminUid = localStorage.getItem('userId');

// Add one template
const template = {
  schoolId: schoolId,
  name: 'Classic Professional Receipt',
  description: 'Traditional formal receipt',
  type: 'receipt',
  category: 'receipt',
  visibility: 'visible',
  createdBy: adminUid,
  createdByName: 'Admin',
  createdAt: Timestamp.now(),
  lastModified: Timestamp.now(),
  elementsCount: 29,
  isTemplate: true,
  templateType: 'receipt',
  pageSize: { width: 800, height: 1000 },
  elements: [
    { id: 'header-bg', type: 'rectangle', x: 0, y: 0, width: 800, height: 120, backgroundColor: '#1e40af' },
    { id: 'school-name', type: 'text', x: 50, y: 30, content: '{{schoolName}}', fontSize: 32, fontWeight: 'bold', color: '#ffffff' },
    { id: 'receipt-title', type: 'text', x: 300, y: 150, content: 'OFFICIAL RECEIPT', fontSize: 28, fontWeight: 'bold', color: '#1e40af' },
    { id: 'receipt-number', type: 'text', x: 150, y: 200, content: '{{receiptNumber}}', fontSize: 14, color: '#1f2937' },
    { id: 'student-name', type: 'text', x: 180, y: 290, content: '{{studentName}}', fontSize: 13, color: '#1f2937' },
    { id: 'amount', type: 'text', x: 180, y: 460, content: '{{amount}}', fontSize: 18, fontWeight: 'bold', color: '#059669' },
    { id: 'verification-code', type: 'text', x: 170, y: 945, content: '{{verificationCode}}', fontSize: 11, fontWeight: 'bold', color: '#dc2626' }
  ]
};

// Add to Firestore
const docRef = await addDoc(collection(db, 'spreadsheetTemplates'), template);
console.log('✅ Template added! ID:', docRef.id);
console.log('Go to: Academics → Designer → Template Library');
```

#### Step 4: Refresh and Check
- Refresh the page
- Go to: Academics → Designer → Template Library
- Template should appear!

---

## ✅ Verification Checklist

After adding templates, check:

- [ ] Go to Academics → Designer
- [ ] Click "Template Library"
- [ ] See 4 receipt templates listed
- [ ] Click any template - it should open in designer
- [ ] All elements should be visible and positioned correctly

---

## 🔧 Troubleshooting

### Issue: Script says "Please edit this file"

**Solution:** You didn't replace the configuration values. Go back to Step 2 and replace:
- `YOUR_SCHOOL_ID_HERE`
- `YOUR_ADMIN_UID_HERE`
- Firebase config values

### Issue: Templates not visible in library

**Solution 1:** Check Firestore Console
1. Go to Firebase Console
2. Open Firestore Database
3. Check `spreadsheetTemplates` collection
4. Verify `visibility` field = "visible" (not "blocked")
5. Verify `schoolId` matches your school ID

**Solution 2:** Clear cache
1. Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
2. Or clear browser cache
3. Log out and log back in

### Issue: Permission denied error

**Solution:** Check Firestore rules
1. Go to Firebase Console → Firestore → Rules
2. Ensure admins can write to `spreadsheetTemplates`
3. Example rule:
```javascript
match /spreadsheetTemplates/{templateId} {
  allow read: if request.auth != null;
  allow write: if request.auth != null && 
    get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['admin', 'superAdmin'];
}
```

### Issue: Firebase import errors

**Solution:** Install dependencies
```bash
npm install firebase
# or
yarn add firebase
```

---

## 💡 Quick Tips

1. **Use Method 1** (script) - It's the fastest and adds all 4 templates at once
2. **Test with one template first** using Method 3 to ensure everything works
3. **Take a screenshot** of your Firestore config before editing
4. **Check schoolId carefully** - it must match exactly
5. **Refresh the page** after adding templates

---

## 📞 Need Help?

If templates still don't appear:

1. Check browser console for errors (F12)
2. Verify Firebase connection is working
3. Confirm you're logged in as admin
4. Check Firestore rules allow template creation
5. Ensure schoolId in templates matches your account

---

## 🎉 Success!

Once templates appear, you can:
1. Select any template from the library
2. Customize colors, fonts, layout
3. Add your school logo and branding
4. Save as your own version
5. Use for payment receipts

**Time to complete:** 5-10 minutes  
**Result:** 4 professional receipt templates ready to use!

---

**Need the full guide?** See `RECEIPT_TEMPLATES_LIBRARY_GUIDE.md` for complete documentation.
