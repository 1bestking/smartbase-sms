# Academics Module - Firebase Deployment Guide

## Overview
This guide provides step-by-step instructions for deploying the Academics module Firebase configuration, including security rules and composite indexes.

## Prerequisites
- Firebase CLI installed (`npm install -g firebase-tools`)
- Firebase project initialized
- Appropriate permissions to deploy security rules and indexes
- Project configured with `firebase init`

---

## Step 1: Deploy Firestore Security Rules

### 1.1 Review Security Rules
The security rules are defined in `firestore.rules` and cover:
- **spreadsheetTemplates**: Admin/superAdmin create/update/delete; teachers and admins read
- **templateAssignments**: Admins manage; teachers read their own
- **gradeSubmissions**: Teachers create/manage their own; admins have full access
- **publishedGradeSheets**: Admins publish; all authenticated users in school read; public verification code access

### 1.2 Deploy Rules
```bash
firebase deploy --only firestore:rules
```

### 1.3 Verify Deployment
1. Go to Firebase Console → Firestore Database → Rules
2. Verify the rules are updated with the latest timestamp
3. Test with Firestore Rules Simulator (optional)

---

## Step 2: Deploy Firestore Composite Indexes

### 2.1 Review Indexes Configuration
The indexes are defined in `firestore.indexes.json` and include:

#### Spreadsheet Templates Indexes:
- `schoolId + createdAt` (DESC)
- `schoolId + grade + subject`
- `schoolId + createdBy + createdAt` (DESC)

#### Template Assignments Indexes:
- `schoolId + teacherId + assignedAt` (DESC)
- `schoolId + templateId`
- `teacherId + assignedAt` (DESC)

#### Grade Submissions Indexes:
- `schoolId + status + submittedAt` (DESC)
- `schoolId + instructorId + submittedAt` (DESC)
- `instructorId + status + submittedAt` (DESC)
- `schoolId + templateId + submittedAt` (DESC)

#### Published Grade Sheets Indexes:
- `schoolId + publishedAt` (DESC)
- `schoolId + grade + subject + publishedAt` (DESC)
- `verificationCode + publishedAt` (DESC)
- `schoolId + publishedBy + publishedAt` (DESC)

### 2.2 Deploy Indexes
```bash
firebase deploy --only firestore:indexes
```

### 2.3 Monitor Index Creation
Composite indexes take time to build, especially for large collections:

1. Go to Firebase Console → Firestore Database → Indexes
2. Monitor the status of each index (building/enabled)
3. Wait for all indexes to show "Enabled" status

**Note**: Index creation can take several minutes to hours depending on existing data volume.

---

## Step 3: Verify Data Structure

### 3.1 Collection Structure
Ensure your Firestore collections match this structure:

#### `spreadsheetTemplates`
```typescript
{
  id: string;
  name: string;
  description?: string;
  grade: string;
  subject: string;
  structure: {
    columns: Array<{
      id: string;
      name: string;
      type: 'text' | 'number' | 'select' | 'date';
      options?: string[];
      required?: boolean;
    }>;
    rows: Array<{
      id: string;
      data: Record<string, any>;
    }>;
  };
  schoolId: string;
  createdBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

#### `templateAssignments`
```typescript
{
  id: string;
  templateId: string;
  teacherId: string;
  schoolId: string;
  assignedBy: string;
  assignedAt: Timestamp;
}
```

#### `gradeSubmissions`
```typescript
{
  id: string;
  templateId: string;
  instructorId: string;
  instructorName: string;
  schoolId: string;
  grade: string;
  subject: string;
  academicYear: string;
  term: string;
  data: {
    columns: Array<Column>;
    rows: Array<Row>;
  };
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  submittedAt?: Timestamp;
  reviewedAt?: Timestamp;
  reviewedBy?: string;
  reviewComments?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

#### `publishedGradeSheets`
```typescript
{
  id: string;
  submissionId: string;
  templateId: string;
  schoolId: string;
  grade: string;
  subject: string;
  academicYear: string;
  term: string;
  data: {
    columns: Array<Column>;
    rows: Array<Row>;
  };
  publishedBy: string;
  publishedAt: Timestamp;
  verificationCode: string; // 8-character unique code
}
```

---

## Step 4: Test the Deployment

### 4.1 Test Security Rules
Run these tests to ensure proper access control:

#### Admin Tests:
1. Login as admin
2. Create a spreadsheet template
3. Assign template to a teacher
4. Review submitted grades
5. Publish approved grade sheets

#### Teacher Tests:
1. Login as teacher
2. View assigned templates
3. Fill grade sheet (save as draft)
4. Submit grades for review
5. Edit draft submissions
6. View submission status

#### Public Tests:
1. Access published grades with verification code (no auth required)
2. Attempt to access without code (should fail)

### 4.2 Test Indexes
Monitor Firestore usage in Firebase Console:
1. Navigate to Firestore Database → Usage tab
2. Ensure queries are not triggering "missing index" errors
3. Check query performance metrics

---

## Step 5: Production Deployment Checklist

Before going live, verify:

- [ ] All Firestore indexes are in "Enabled" status
- [ ] Security rules are deployed and tested
- [ ] All collections have proper data structure
- [ ] Test accounts created for each role (admin, teacher, student)
- [ ] End-to-end workflow tested:
  - [ ] Template creation
  - [ ] Template assignment
  - [ ] Grade entry and submission
  - [ ] Admin review and approval
  - [ ] Grade sheet publishing
  - [ ] Public verification code access
- [ ] Error handling tested (network failures, permission denials)
- [ ] Real-time listeners working correctly
- [ ] Local storage persistence enabled for offline support

---

## Step 6: Monitoring and Maintenance

### 6.1 Set Up Alerts
Configure Firebase alerts for:
- Security rule violations
- Excessive read/write operations
- Failed queries due to missing indexes

### 6.2 Regular Audits
- Review audit logs for suspicious access patterns
- Monitor verification code generation and usage
- Check for unused templates or assignments
- Review submission statuses regularly

### 6.3 Performance Optimization
- Monitor query performance in Firebase Console
- Add additional indexes if new query patterns emerge
- Consider implementing pagination for large result sets
- Use Firestore Bundle for frequently accessed data

---

## Troubleshooting

### Common Issues

#### Issue: "Missing or insufficient permissions"
**Solution**: Verify authentication token contains correct `role` and `schoolId` claims

#### Issue: "Query requires an index"
**Solution**: 
1. Click the provided link in error message
2. Or manually add the index to `firestore.indexes.json`
3. Deploy with `firebase deploy --only firestore:indexes`

#### Issue: "Verification code not working"
**Solution**: 
1. Check if `verificationCode` field exists in document
2. Verify code is exactly 8 characters
3. Ensure public read rules for `publishedGradeSheets` are deployed

#### Issue: "Real-time updates not working"
**Solution**:
1. Check internet connectivity
2. Verify Firestore listeners are properly attached
3. Ensure security rules allow read access for the user role

---

## Rollback Procedures

### Rollback Security Rules
```bash
# View previous versions
firebase firestore:rules:list

# Rollback to previous version
firebase firestore:rules:release <RULESET_ID>
```

### Rollback Indexes
1. Go to Firebase Console → Firestore → Indexes
2. Manually delete newly created indexes
3. Or redeploy previous version of `firestore.indexes.json`

---

## Additional Resources

- [Firestore Security Rules Documentation](https://firebase.google.com/docs/firestore/security/get-started)
- [Firestore Indexes Documentation](https://firebase.google.com/docs/firestore/query-data/indexing)
- [Firebase CLI Reference](https://firebase.google.com/docs/cli)

---

## Support

For issues related to the Academics module deployment:
1. Check Firebase Console error logs
2. Review browser console for client-side errors
3. Test security rules with the Rules Simulator
4. Contact your Firebase administrator or development team

---

**Last Updated**: 2025-10-23  
**Version**: 1.0.0
