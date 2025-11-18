# 🔧 Background Job System - Implementation Guide

## Overview

Background jobs handle time-consuming operations **outside the request-response cycle**, improving user experience and system reliability.

## When to Use Background Jobs

✅ **Email notifications** (welcome emails, grade reports)  
✅ **Report generation** (PDF generation, Excel exports)  
✅ **Data processing** (grade calculations, attendance summaries)  
✅ **Scheduled tasks** (daily backups, cleanup jobs)  
✅ **Third-party API calls** (SMS, payment processing)  

❌ **NOT for:** Real-time operations, user-facing updates

---

## Implementation Options

### Option 1: Firebase Cloud Functions (Recommended)

**Best for:** Most scenarios, integrated with Firestore

**Pros:**
- Serverless (no infrastructure management)
- Scales automatically
- Integrated with Firebase ecosystem
- Pay only for execution time

**Cons:**
- Cold start latency (~1-2 seconds)
- More expensive at high scale

---

### Option 2: Firebase Extensions

**Best for:** Common tasks (email, backups)

**Pros:**
- Pre-built, tested solutions
- One-click installation
- Official Firebase support

**Cons:**
- Less customizable
- Limited to available extensions

---

## Setup: Firebase Cloud Functions

### 1. Install Firebase CLI

```bash
npm install -g firebase-tools
firebase login
```

### 2. Initialize Cloud Functions

```bash
cd C:\Users\DELL\Downloads\smartbase---school-management-system
firebase init functions

# Select:
# - TypeScript
# - ESLint (yes)
# - Install dependencies (yes)
```

This creates a `functions/` directory with:
```
functions/
├── src/
│   └── index.ts
├── package.json
└── tsconfig.json
```

### 3. Basic Function Structure

Edit `functions/src/index.ts`:

```typescript
import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();

/**
 * EXAMPLE 1: Send welcome email when user is created
 */
export const onUserCreate = functions.firestore
  .document('users/{userId}')
  .onCreate(async (snapshot, context) => {
    const user = snapshot.data();
    const userId = context.params.userId;
    
    console.log(`New user created: ${userId}`);
    
    // Send welcome email
    // await sendEmail(user.email, 'Welcome to SmartBase', welcomeTemplate);
    
    return null;
  });

/**
 * EXAMPLE 2: Generate report on demand
 */
export const generateGradeReport = functions.https.onCall(async (data, context) => {
  // Verify authentication
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }
  
  const { studentId, term } = data;
  
  console.log(`Generating report for student ${studentId}, term ${term}`);
  
  // Fetch grades
  const gradesSnapshot = await admin.firestore()
    .collection('grades')
    .where('studentId', '==', studentId)
    .where('term', '==', term)
    .get();
  
  const grades = gradesSnapshot.docs.map(doc => doc.data());
  
  // Generate PDF (using a library like pdfkit or jspdf on server)
  // const pdfBuffer = await generatePDF(grades);
  
  // Upload to Storage
  // const bucket = admin.storage().bucket();
  // const file = bucket.file(`reports/${studentId}_${term}.pdf`);
  // await file.save(pdfBuffer);
  
  // Get download URL
  // const [url] = await file.getSignedUrl({ action: 'read', expires: '03-01-2500' });
  
  return {
    success: true,
    // url,
    message: 'Report generated successfully',
  };
});

/**
 * EXAMPLE 3: Daily cleanup job (scheduled)
 */
export const dailyCleanup = functions.pubsub
  .schedule('0 0 * * *') // Every day at midnight
  .timeZone('Africa/Lagos') // Your timezone
  .onRun(async (context) => {
    console.log('Running daily cleanup...');
    
    // Delete temporary files older than 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const oldFiles = await admin.firestore()
      .collection('temp_files')
      .where('createdAt', '<', sevenDaysAgo)
      .get();
    
    const batch = admin.firestore().batch();
    oldFiles.docs.forEach(doc => batch.delete(doc.ref));
    await batch.commit();
    
    console.log(`Deleted ${oldFiles.size} old files`);
    return null;
  });

/**
 * EXAMPLE 4: Process attendance on update
 */
export const onAttendanceUpdate = functions.firestore
  .document('attendance/{attendanceId}')
  .onUpdate(async (change, context) => {
    const before = change.before.data();
    const after = change.after.data();
    
    // If status changed from present to absent
    if (before.status === 'present' && after.status === 'absent') {
      // Notify parents
      const student = await admin.firestore()
        .collection('students')
        .doc(after.studentId)
        .get();
      
      const studentData = student.data();
      
      // Send notification
      // await sendSMS(studentData?.parentPhone, `${studentData?.name} marked absent today`);
    }
    
    return null;
  });

/**
 * EXAMPLE 5: Bulk email sender
 */
export const sendBulkEmails = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
  }
  
  const { recipients, subject, body } = data;
  
  // Process in batches to avoid timeout
  const batchSize = 50;
  const batches = [];
  
  for (let i = 0; i < recipients.length; i += batchSize) {
    const batch = recipients.slice(i, i + batchSize);
    batches.push(batch);
  }
  
  let successCount = 0;
  let failureCount = 0;
  
  for (const batch of batches) {
    const promises = batch.map(async (email: string) => {
      try {
        // await sendEmail(email, subject, body);
        successCount++;
      } catch (error) {
        console.error(`Failed to send email to ${email}:`, error);
        failureCount++;
      }
    });
    
    await Promise.all(promises);
  }
  
  return {
    success: true,
    sent: successCount,
    failed: failureCount,
  };
});
```

### 4. Deploy Functions

```bash
cd functions
npm install
npm run build

# Deploy all functions
firebase deploy --only functions

# Deploy specific function
firebase deploy --only functions:generateGradeReport
```

---

## Calling Cloud Functions from Frontend

### Callable Functions (Recommended)

```typescript
import { getFunctions, httpsCallable } from 'firebase/functions';

const functions = getFunctions();

// Generate report
const generateReport = httpsCallable(functions, 'generateGradeReport');

try {
  const result = await generateReport({ 
    studentId: '123', 
    term: 'Q1 2025' 
  });
  
  console.log('Report generated:', result.data);
  toast.success('Report generated successfully');
} catch (error) {
  console.error('Error generating report:', error);
  toast.error('Failed to generate report');
}
```

### HTTP Functions (for webhooks, public endpoints)

```typescript
// In functions/src/index.ts
export const webhook = functions.https.onRequest(async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).send('Method Not Allowed');
    return;
  }
  
  // Process webhook payload
  const data = req.body;
  
  // Do something with data
  
  res.status(200).json({ success: true });
});

// Access at: https://REGION-PROJECT_ID.cloudfunctions.net/webhook
```

---

## Best Practices

### 1. Error Handling

```typescript
export const safeFunction = functions.https.onCall(async (data, context) => {
  try {
    // Your logic here
    return { success: true };
  } catch (error) {
    console.error('Function error:', error);
    
    // Log to error tracking (e.g., Sentry)
    // Sentry.captureException(error);
    
    throw new functions.https.HttpsError(
      'internal',
      'An error occurred',
      error
    );
  }
});
```

### 2. Authentication & Authorization

```typescript
export const secureFunction = functions.https.onCall(async (data, context) => {
  // Check authentication
  if (!context.auth) {
    throw new functions.https.HttpsError(
      'unauthenticated',
      'User must be authenticated'
    );
  }
  
  // Check authorization
  const uid = context.auth.uid;
  const userDoc = await admin.firestore().collection('users').doc(uid).get();
  const user = userDoc.data();
  
  if (user?.role !== 'admin') {
    throw new functions.https.HttpsError(
      'permission-denied',
      'Only admins can perform this action'
    );
  }
  
  // Proceed with logic
});
```

### 3. Timeout Management

```typescript
// For long-running tasks
export const longTask = functions
  .runWith({ timeoutSeconds: 540, memory: '1GB' }) // Max 9 minutes
  .https.onCall(async (data, context) => {
    // Your long-running logic
  });
```

### 4. Idempotency

```typescript
export const idempotentFunction = functions.firestore
  .document('orders/{orderId}')
  .onCreate(async (snapshot, context) => {
    const orderId = context.params.orderId;
    
    // Check if already processed
    const processedDoc = await admin.firestore()
      .collection('processed_orders')
      .doc(orderId)
      .get();
    
    if (processedDoc.exists) {
      console.log('Order already processed, skipping');
      return null;
    }
    
    // Process order
    // ...
    
    // Mark as processed
    await admin.firestore()
      .collection('processed_orders')
      .doc(orderId)
      .set({ processedAt: admin.firestore.FieldValue.serverTimestamp() });
    
    return null;
  });
```

---

## Common Patterns

### Pattern 1: Queue System

```typescript
// Add job to queue
await addDoc(collection(db, 'job_queue'), {
  type: 'generate_report',
  data: { studentId, term },
  status: 'pending',
  createdAt: serverTimestamp(),
});

// Process queue (Cloud Function)
export const processJobQueue = functions.firestore
  .document('job_queue/{jobId}')
  .onCreate(async (snapshot, context) => {
    const job = snapshot.data();
    
    try {
      // Process job based on type
      if (job.type === 'generate_report') {
        // Generate report logic
      }
      
      // Mark as completed
      await snapshot.ref.update({
        status: 'completed',
        completedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    } catch (error) {
      // Mark as failed
      await snapshot.ref.update({
        status: 'failed',
        error: error.message,
      });
    }
  });
```

### Pattern 2: Scheduled Batch Processing

```typescript
export const processPendingReports = functions.pubsub
  .schedule('every 5 minutes')
  .onRun(async (context) => {
    const pendingReports = await admin.firestore()
      .collection('reports')
      .where('status', '==', 'pending')
      .limit(10) // Process 10 at a time
      .get();
    
    const promises = pendingReports.docs.map(doc => 
      processReport(doc.id, doc.data())
    );
    
    await Promise.all(promises);
  });
```

---

## Monitoring & Debugging

### View Logs

```bash
# Real-time logs
firebase functions:log

# Specific function logs
firebase functions:log --only generateGradeReport
```

### Firebase Console

View function executions, errors, and performance:
https://console.firebase.google.com/project/smartbase-68d40/functions

---

## Cost Optimization

1. **Use the smallest memory size** (128MB default)
2. **Set appropriate timeouts** (don't use max unnecessarily)
3. **Batch operations** where possible
4. **Cache frequently accessed data** in memory
5. **Use scheduled functions** instead of constant polling

---

## Integration Checklist

- [ ] Initialize Cloud Functions in your project
- [ ] Create functions for common tasks (emails, reports)
- [ ] Test functions locally with Firebase emulator
- [ ] Deploy to production
- [ ] Update frontend to call functions
- [ ] Monitor function executions and errors
- [ ] Set up alerts for failures

---

## Next Steps

1. **Test locally:** `firebase emulators:start`
2. **Deploy one function:** `firebase deploy --only functions:generateGradeReport`
3. **Monitor performance** in Firebase Console
4. **Optimize** based on usage patterns

---

**Ready to implement?** Start with one simple function (e.g., welcome email) and expand from there!
