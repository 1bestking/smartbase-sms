# Firestore Setup Guide for Financial Integrity System

## Required Composite Indexes

You need to create these composite indexes in Firebase Console for the financial integrity features to work properly.

### How to Create Indexes

1. Go to Firebase Console → Firestore Database → Indexes tab
2. Click "Create Index"
3. Enter the collection name and add fields as specified below
4. Click "Create"

### Required Indexes

#### 1. financialAuditLogs

**Index 1**: Query by school and time
- Collection ID: `financialAuditLogs`
- Fields:
  - `schoolId` (Ascending)
  - `timestamp` (Descending)

**Index 2**: Query by entity
- Collection ID: `financialAuditLogs`
- Fields:
  - `schoolId` (Ascending)
  - `entityId` (Ascending)
  - `timestamp` (Descending)

**Index 3**: Query by transaction type
- Collection ID: `financialAuditLogs`
- Fields:
  - `schoolId` (Ascending)
  - `transactionType` (Ascending)
  - `timestamp` (Descending)

**Index 4**: Query by entity type
- Collection ID: `financialAuditLogs`
- Fields:
  - `schoolId` (Ascending)
  - `entityType` (Ascending)
  - `timestamp` (Descending)

#### 2. fraudAlerts

**Index 1**: Query by status and severity
- Collection ID: `fraudAlerts`
- Fields:
  - `schoolId` (Ascending)
  - `status` (Ascending)
  - `detectedAt` (Descending)

**Index 2**: Query by severity
- Collection ID: `fraudAlerts`
- Fields:
  - `schoolId` (Ascending)
  - `severity` (Ascending)
  - `detectedAt` (Descending)

**Index 3**: Combined status and severity
- Collection ID: `fraudAlerts`
- Fields:
  - `schoolId` (Ascending)
  - `status` (Ascending)
  - `severity` (Ascending)
  - `detectedAt` (Descending)

#### 3. officialReceipts

**Index 1**: Query by school and date
- Collection ID: `officialReceipts`
- Fields:
  - `schoolId` (Ascending)
  - `issuedAt` (Descending)

**Index 2**: Query by receipt number
- Collection ID: `officialReceipts`
- Fields:
  - `schoolId` (Ascending)
  - `receiptNumber` (Ascending)

**Index 3**: Query by school, year, and sequence
- Collection ID: `officialReceipts`
- Fields:
  - `schoolId` (Ascending)
  - `year` (Ascending)
  - `sequenceNumber` (Descending)

#### 4. paymentVerifications

**Index 1**: Query by payment
- Collection ID: `paymentVerifications`
- Fields:
  - `schoolId` (Ascending)
  - `paymentId` (Ascending)
  - `verifiedAt` (Descending)

**Index 2**: Query by student
- Collection ID: `paymentVerifications`
- Fields:
  - `schoolId` (Ascending)
  - `studentId` (Ascending)
  - `verifiedAt` (Descending)

#### 5. reconciliations

**Index 1**: Query by date
- Collection ID: `reconciliations`
- Fields:
  - `schoolId` (Ascending)
  - `performedAt` (Descending)

**Index 2**: Query by status
- Collection ID: `reconciliations`
- Fields:
  - `schoolId` (Ascending)
  - `status` (Ascending)
  - `performedAt` (Descending)

#### 6. approvalWorkflows

**Index 1**: Query by status
- Collection ID: `approvalWorkflows`
- Fields:
  - `schoolId` (Ascending)
  - `status` (Ascending)
  - `requestedAt` (Descending)

**Index 2**: Query by workflow type
- Collection ID: `approvalWorkflows`
- Fields:
  - `schoolId` (Ascending)
  - `workflowType` (Ascending)
  - `requestedAt` (Descending)

---

## Firestore Security Rules

Add these rules to your `firestore.rules` file:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper function to check if user is admin
    function isAdmin() {
      return request.auth != null && 
        (get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin' ||
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'superAdmin');
    }
    
    // Helper function to check if user belongs to the school
    function belongsToSchool(schoolId) {
      return request.auth != null &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.schoolId == schoolId;
    }
    
    // Financial Audit Logs - Immutable, admin read only
    match /financialAuditLogs/{logId} {
      allow read: if isAdmin() && belongsToSchool(resource.data.schoolId);
      allow create: if request.auth != null;
      allow update, delete: if false; // Immutable - cannot be modified or deleted
    }
    
    // Payment Verifications - Admin access only
    match /paymentVerifications/{verificationId} {
      allow read: if isAdmin() && belongsToSchool(resource.data.schoolId);
      allow create: if isAdmin() && belongsToSchool(request.resource.data.schoolId);
      allow update: if isAdmin() && belongsToSchool(resource.data.schoolId);
      allow delete: if false; // Cannot be deleted
    }
    
    // Official Receipts - Read by authenticated users, write by admins only
    match /officialReceipts/{receiptId} {
      allow read: if request.auth != null && belongsToSchool(resource.data.schoolId);
      allow create: if isAdmin() && belongsToSchool(request.resource.data.schoolId);
      allow update: if false; // Immutable once created
      allow delete: if false; // Cannot be deleted
    }
    
    // Fraud Alerts - Admin access only
    match /fraudAlerts/{alertId} {
      allow read: if isAdmin() && belongsToSchool(resource.data.schoolId);
      allow create: if request.auth != null && belongsToSchool(request.resource.data.schoolId);
      allow update: if isAdmin() && belongsToSchool(resource.data.schoolId);
      allow delete: if isAdmin() && belongsToSchool(resource.data.schoolId);
    }
    
    // Reconciliations - Admin access only
    match /reconciliations/{reconciliationId} {
      allow read: if isAdmin() && belongsToSchool(resource.data.schoolId);
      allow create: if isAdmin() && belongsToSchool(request.resource.data.schoolId);
      allow update: if isAdmin() && belongsToSchool(resource.data.schoolId);
      allow delete: if false; // Cannot be deleted for audit purposes
    }
    
    // Approval Workflows - Admin access only
    match /approvalWorkflows/{workflowId} {
      allow read: if isAdmin() && belongsToSchool(resource.data.schoolId);
      allow create: if isAdmin() && belongsToSchool(request.resource.data.schoolId);
      allow update: if isAdmin() && belongsToSchool(resource.data.schoolId);
      allow delete: if false; // Cannot be deleted for audit purposes
    }
  }
}
```

---

## Automated Index Creation (Optional)

You can also use the Firebase CLI to deploy indexes automatically.

### 1. Install Firebase CLI

```bash
npm install -g firebase-tools
```

### 2. Login to Firebase

```bash
firebase login
```

### 3. Initialize Firestore

```bash
firebase init firestore
```

### 4. Create `firestore.indexes.json`

Create this file in your project root:

```json
{
  "indexes": [
    {
      "collectionGroup": "financialAuditLogs",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "timestamp", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "financialAuditLogs",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "entityId", "order": "ASCENDING" },
        { "fieldPath": "timestamp", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "financialAuditLogs",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "transactionType", "order": "ASCENDING" },
        { "fieldPath": "timestamp", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "financialAuditLogs",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "entityType", "order": "ASCENDING" },
        { "fieldPath": "timestamp", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "fraudAlerts",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "detectedAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "fraudAlerts",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "severity", "order": "ASCENDING" },
        { "fieldPath": "detectedAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "fraudAlerts",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "severity", "order": "ASCENDING" },
        { "fieldPath": "detectedAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "officialReceipts",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "issuedAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "officialReceipts",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "receiptNumber", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "officialReceipts",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "year", "order": "ASCENDING" },
        { "fieldPath": "sequenceNumber", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "paymentVerifications",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "paymentId", "order": "ASCENDING" },
        { "fieldPath": "verifiedAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "paymentVerifications",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "studentId", "order": "ASCENDING" },
        { "fieldPath": "verifiedAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "reconciliations",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "performedAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "reconciliations",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "performedAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "approvalWorkflows",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "requestedAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "approvalWorkflows",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "workflowType", "order": "ASCENDING" },
        { "fieldPath": "requestedAt", "order": "DESCENDING" }
      ]
    }
  ],
  "fieldOverrides": []
}
```

### 5. Deploy Indexes

```bash
firebase deploy --only firestore:indexes
```

This will automatically create all required indexes in your Firestore database.

---

## Testing Indexes

After creating indexes, test them by:

1. **Navigate to Admin Financial Page** → Audit Trail tab
2. **Try different filters** (transaction type, date ranges)
3. **Check console for errors** - Firestore will show missing index errors if any are needed

If you see errors like:
```
The query requires an index. You can create it here: https://console.firebase.google.com/...
```

Click the provided link to auto-create the missing index.

---

## Index Build Time

- **Small databases** (<1000 documents): Indexes build in seconds
- **Medium databases** (1000-10000 documents): Indexes build in minutes
- **Large databases** (>10000 documents): Indexes may take 10-30 minutes

You can check index build status in:
Firebase Console → Firestore Database → Indexes tab

---

## Troubleshooting

### Error: "Missing or insufficient permissions"
- Check that security rules are deployed
- Verify user role is 'admin' or 'superAdmin'
- Ensure user's schoolId matches the documents they're querying

### Error: "Query requires an index"
- Click the provided link to create the missing index
- Or manually create the index in Firebase Console
- Wait for index to finish building (check status in console)

### Slow Queries
- Ensure all required indexes are built
- Check index build status in Firebase Console
- Consider adding more specific indexes for your query patterns

---

## Maintenance

### Monthly Tasks
- Review audit log sizes
- Export old audit logs for archival
- Clean up resolved fraud alerts (if desired)
- Back up reconciliation records

### Quarterly Tasks
- Review security rules
- Update indexes based on new query patterns
- Optimize collections based on usage patterns

---

## Security Best Practices

1. **Never expose write access** to audit logs
2. **Always validate** schoolId in security rules
3. **Keep logs immutable** - no updates or deletes
4. **Regularly audit** security rules
5. **Monitor usage** through Firebase Console
6. **Set up alerts** for unusual access patterns

---

**Last Updated**: November 2025
**Status**: Production Ready ✅
