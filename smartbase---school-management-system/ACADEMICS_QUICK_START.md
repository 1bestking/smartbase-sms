# Quick Start Guide - Firebase Academics Integration

## 🚀 Get Started in 5 Minutes

### Prerequisites
- Firebase project already configured
- Environment variables set in `.env`
- Application running locally

## Step 1: Deploy Firebase Configuration (2 minutes)

### Option A: Using Firebase CLI (Recommended)
```bash
# From project root
firebase deploy --only firestore:rules,firestore:indexes
```

### Option B: Manual Setup
1. **Deploy Security Rules**
   - Open Firebase Console → Firestore Database → Rules
   - Copy contents from `firestore-academics.rules`
   - Click "Publish"

2. **Deploy Indices**
   - Open Firebase Console → Firestore Database → Indexes
   - Click "Import indexes"
   - Upload `firestore-academics.indexes.json`
   - Wait for indices to build (usually 1-2 minutes)

## Step 2: Test Admin Workflow (2 minutes)

1. **Login as Admin**
   ```
   Navigate to: /admin/dashboard
   ```

2. **Create a Template**
   - Click "Academics" in sidebar
   - Click "Spreadsheet Designer"
   - Design a simple grade sheet (add text, table, etc.)
   - Click "Save Template"
   - Enter name: "Test Template"
   - ✅ Check Firestore Console: `spreadsheetTemplates` collection should have 1 document

3. **Assign Template to Teacher**
   - Navigate to "Spreadsheet Templates"
   - Click "Assign" on your template
   - Select a teacher, class, and academic year
   - Click "Assign"
   - ✅ Check Firestore Console: `templateAssignments` collection should have 1 document

## Step 3: Test Teacher Workflow (1 minute)

1. **Login as Teacher** (use incognito/different browser)
   ```
   Navigate to: /teacher/dashboard
   ```

2. **View Assignment**
   - Click "Academics" → "Master Grade Sheets"
   - ✅ You should see the assigned template immediately (real-time sync!)

3. **Start Working**
   - Click "Start Working"
   - ✅ Assignment status changes to "In Progress" in Firestore

## Step 4: Verify Real-time Sync (<1 minute)

Keep both admin and teacher dashboards open side-by-side:

1. **Admin Dashboard**: Go to "Grade Submissions"
2. **Teacher Dashboard**: In the grade sheet, click "Submit"
3. **Admin Dashboard**: ✅ You should see the new submission appear instantly!

## 🎉 Success Indicators

You'll know everything is working when:
- [x] Template appears in Firestore after creation
- [x] Teacher sees assignment immediately without refresh
- [x] Status updates appear in real-time on both dashboards
- [x] No console errors
- [x] Toast notifications appear for each action

## 🔍 Quick Debug Checklist

### If something doesn't work:

**Templates not appearing?**
- Check Firestore rules are deployed
- Verify `schoolId` matches user's school in Firestore
- Check browser console for errors

**Real-time not working?**
- Ensure `realtime: true` in hook options
- Check Network tab for WebSocket connection
- Verify Firestore indices are built (check Firebase Console)

**Permission denied errors?**
- Verify user role in Firestore `users` collection
- Check security rules in Firebase Console
- Ensure `schoolId` is set on user document

**Data not showing?**
- Open Firestore Console and verify data exists
- Check filters (schoolId, instructorId, etc.)
- Look for errors in browser console

## 📊 Monitor Your Deployment

### Firebase Console Checks
1. **Firestore → Data**
   - Verify collections are created
   - Check documents have correct structure

2. **Firestore → Indexes**
   - All indices should show "Enabled" status
   - If "Building", wait a few minutes

3. **Firestore → Rules**
   - Rules should match `firestore-academics.rules`

4. **Firestore → Usage**
   - Monitor read/write operations
   - Check for unusual patterns

## 🧪 Test Scenarios

### Scenario 1: Basic Template Workflow
```
Admin creates template → Admin assigns to teacher → 
Teacher views assignment → Teacher submits grades → 
Admin confirms → Admin publishes
```
**Expected Time**: 3-5 minutes
**Success**: All steps complete without errors

### Scenario 2: Real-time Collaboration
```
Open admin and teacher dashboards simultaneously →
Admin assigns template → 
Teacher sees assignment immediately
```
**Expected Time**: 30 seconds
**Success**: Updates appear without page refresh

### Scenario 3: Multiple Teachers
```
Admin assigns same template to multiple teachers →
All teachers see assignment at same time
```
**Expected Time**: 1 minute
**Success**: Real-time sync works for multiple users

## 🔧 Quick Fixes

### Clear Local Cache
```javascript
// In browser console
localStorage.clear();
sessionStorage.clear();
location.reload();
```

### Re-deploy Rules
```bash
firebase deploy --only firestore:rules --force
```

### Check Connection Status
```javascript
// In browser console
firebase.firestore().enableNetwork()
  .then(() => console.log("Network enabled"))
  .catch(err => console.error(err));
```

## 📞 Need Help?

1. **Check Documentation**
   - Full guide: `ACADEMICS_FIREBASE_DEPLOYMENT_GUIDE.md`
   - Summary: `FIREBASE_ACADEMICS_SUMMARY.md`

2. **Firebase Console**
   - Check Firestore logs for errors
   - Review security rules simulation

3. **Browser Console**
   - Look for JavaScript errors
   - Check network requests

## ✅ Production Deployment

Once testing is complete:

1. ✅ All test scenarios pass
2. ✅ Real-time sync verified
3. ✅ Security rules tested
4. ✅ Performance acceptable
5. ✅ Error handling works
6. Deploy to production:
   ```bash
   firebase use production
   firebase deploy --only firestore:rules,firestore:indexes
   ```

## 🎯 Key Metrics to Watch

After deployment, monitor:
- **Response time**: < 500ms for reads
- **Real-time latency**: < 100ms for updates
- **Error rate**: < 0.1%
- **Concurrent users**: System should handle 100+ easily

## 🚀 You're Ready!

Your Firebase-integrated Academics module is now live and functioning. The system supports:
- ✅ Real-time collaboration
- ✅ Secure role-based access
- ✅ Scalable infrastructure
- ✅ Offline support
- ✅ Multi-school isolation

Happy coding! 🎉
