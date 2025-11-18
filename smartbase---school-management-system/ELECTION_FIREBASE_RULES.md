# Firebase Security Rules for Elections

## Firestore Rules

Add these rules to your `firestore.rules` file:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function isSchoolMember(schoolId) {
      return isAuthenticated() && request.auth.token.schoolId == schoolId;
    }
    
    function isAdmin() {
      return isAuthenticated() && request.auth.token.role == 'admin';
    }
    
    function isSuperAdmin() {
      return isAuthenticated() && request.auth.token.superAdmin == true;
    }
    
    // Elections Collection
    match /elections/{electionId} {
      // Allow admins to read elections in their school
      allow read: if isAuthenticated() && 
        (isAdmin() || isSuperAdmin() || 
         (resource.data.schoolId == request.auth.token.schoolId && 
          resource.data.status == 'active'));
      
      // Only admins can create elections
      allow create: if isAuthenticated() && 
        (isAdmin() || isSuperAdmin()) &&
        request.resource.data.schoolId == request.auth.token.schoolId;
      
      // Only admins can update elections
      allow update: if isAuthenticated() && 
        (isAdmin() || isSuperAdmin()) &&
        resource.data.schoolId == request.auth.token.schoolId;
      
      // Only admins can delete elections
      allow delete: if isAuthenticated() && 
        (isAdmin() || isSuperAdmin()) &&
        resource.data.schoolId == request.auth.token.schoolId;
    }
    
    // Votes Collection
    match /votes/{voteId} {
      // Students can only read their own votes
      allow read: if isAuthenticated() && 
        resource.data.voterId == request.auth.uid;
      
      // Students can create votes if they are eligible
      allow create: if isAuthenticated() && 
        request.resource.data.voterId == request.auth.uid &&
        // Additional validation would be done in the service layer
        request.resource.data.timestamp != null;
      
      // Votes cannot be updated or deleted
      allow update, delete: if false;
    }
    
    // Voter Records Collection
    match /voterRecords/{recordId} {
      // Only admins can read voter records
      allow read: if isAuthenticated() && (isAdmin() || isSuperAdmin());
      
      // System creates voter records (via service/backend)
      allow create: if isAuthenticated();
      
      // Voter records cannot be updated manually
      allow update: if false;
      
      // Only admins can delete voter records
      allow delete: if isAuthenticated() && (isAdmin() || isSuperAdmin());
    }
  }
}
```

## Storage Rules

Add these rules to your `storage.rules` file:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    
    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function isAdmin() {
      return request.auth.token.role == 'admin';
    }
    
    function isSuperAdmin() {
      return request.auth.token.superAdmin == true;
    }
    
    function isValidImageType() {
      return request.resource.contentType.matches('image/.*');
    }
    
    function isUnderSizeLimit(sizeMB) {
      return request.resource.size < sizeMB * 1024 * 1024;
    }
    
    // Election-related uploads
    match /elections/{schoolId}/{electionId}/{allPaths=**} {
      // Admins can read election files in their school
      allow read: if isAuthenticated() && 
        (isAdmin() || isSuperAdmin() || 
         request.auth.token.schoolId == schoolId);
      
      // Only admins can upload election files
      allow write: if isAuthenticated() && 
        (isAdmin() || isSuperAdmin()) &&
        request.auth.token.schoolId == schoolId &&
        isValidImageType() &&
        isUnderSizeLimit(5); // Max 5MB
      
      // Only admins can delete election files
      allow delete: if isAuthenticated() && 
        (isAdmin() || isSuperAdmin()) &&
        request.auth.token.schoolId == schoolId;
    }
    
    // Party logos
    match /elections/{schoolId}/{electionId}/parties/{partyId}/logo {
      allow read: if isAuthenticated() && 
        request.auth.token.schoolId == schoolId;
      
      allow write: if isAuthenticated() && 
        (isAdmin() || isSuperAdmin()) &&
        request.auth.token.schoolId == schoolId &&
        isValidImageType() &&
        isUnderSizeLimit(2); // Max 2MB for logos
    }
    
    // Candidate photos
    match /elections/{schoolId}/{electionId}/candidates/{candidateId}/photo {
      allow read: if isAuthenticated() && 
        request.auth.token.schoolId == schoolId;
      
      allow write: if isAuthenticated() && 
        (isAdmin() || isSuperAdmin()) &&
        request.auth.token.schoolId == schoolId &&
        isValidImageType() &&
        isUnderSizeLimit(2); // Max 2MB for photos
    }
  }
}
```

## Firestore Indexes

Add these indexes to your `firestore.indexes.json` file:

```json
{
  "indexes": [
    {
      "collectionGroup": "elections",
      "queryScope": "COLLECTION",
      "fields": [
        {
          "fieldPath": "schoolId",
          "order": "ASCENDING"
        },
        {
          "fieldPath": "createdAt",
          "order": "DESCENDING"
        }
      ]
    },
    {
      "collectionGroup": "elections",
      "queryScope": "COLLECTION",
      "fields": [
        {
          "fieldPath": "schoolId",
          "order": "ASCENDING"
        },
        {
          "fieldPath": "status",
          "order": "ASCENDING"
        },
        {
          "fieldPath": "startDate",
          "order": "ASCENDING"
        }
      ]
    },
    {
      "collectionGroup": "elections",
      "queryScope": "COLLECTION",
      "fields": [
        {
          "fieldPath": "schoolId",
          "order": "ASCENDING"
        },
        {
          "fieldPath": "status",
          "order": "ASCENDING"
        },
        {
          "fieldPath": "endDate",
          "order": "DESCENDING"
        }
      ]
    },
    {
      "collectionGroup": "votes",
      "queryScope": "COLLECTION",
      "fields": [
        {
          "fieldPath": "electionId",
          "order": "ASCENDING"
        },
        {
          "fieldPath": "voterId",
          "order": "ASCENDING"
        }
      ]
    },
    {
      "collectionGroup": "voterRecords",
      "queryScope": "COLLECTION",
      "fields": [
        {
          "fieldPath": "electionId",
          "order": "ASCENDING"
        },
        {
          "fieldPath": "voterId",
          "order": "ASCENDING"
        }
      ]
    }
  ],
  "fieldOverrides": []
}
```

## Deploying Rules

### Using Firebase CLI

1. **Deploy Firestore Rules:**
```bash
firebase deploy --only firestore:rules
```

2. **Deploy Storage Rules:**
```bash
firebase deploy --only storage
```

3. **Deploy All Rules:**
```bash
firebase deploy --only firestore:rules,storage
```

### Using Firebase Console

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. For Firestore Rules:
   - Navigate to **Firestore Database** → **Rules**
   - Copy and paste the Firestore rules
   - Click **Publish**
4. For Storage Rules:
   - Navigate to **Storage** → **Rules**
   - Copy and paste the Storage rules
   - Click **Publish**
5. For Indexes:
   - Navigate to **Firestore Database** → **Indexes**
   - Click **Add Index** and configure each index manually
   - Or use Firebase CLI: `firebase deploy --only firestore:indexes`

## Security Considerations

### 1. **Data Validation**
- All writes should validate data structure
- Use Cloud Functions for complex validation
- Implement rate limiting for vote submissions

### 2. **Authentication**
- Always verify user authentication
- Check custom claims for role-based access
- Validate schoolId matches user's school

### 3. **Privacy**
- Votes should be anonymous (no direct voter-to-candidate link)
- Use separate `voterRecords` collection to track who voted
- Never expose vote details to students

### 4. **Integrity**
- Prevent double voting through atomic transactions
- Use timestamps to track when votes were cast
- Implement audit logging for admin actions

### 5. **Performance**
- Use appropriate indexes for common queries
- Implement pagination for large result sets
- Cache election data when appropriate

## Testing Rules

### Using Firebase Emulator

1. Start the emulator:
```bash
firebase emulators:start --only firestore,storage
```

2. Run tests:
```bash
firebase emulators:exec --only firestore "npm test"
```

### Manual Testing Checklist

- [ ] Admin can create elections in their school
- [ ] Admin cannot create elections in other schools
- [ ] Students can view active elections
- [ ] Students cannot view draft elections
- [ ] Students can vote only once
- [ ] Students cannot view other students' votes
- [ ] Students can view results only when enabled
- [ ] Admins can update elections in their school
- [ ] Admins cannot update elections in other schools
- [ ] Admins can delete elections in their school
- [ ] Super admins can manage elections across schools

## Common Issues

### Issue: Students can't see elections
**Solution:** Check that:
- Election status is `active`
- Student's schoolId matches election's schoolId
- Student is in the eligibleVoters array

### Issue: Permission denied on image upload
**Solution:** Verify:
- File size is under limit (5MB)
- File type is an image
- User has admin role
- Path includes correct schoolId

### Issue: Queries are slow
**Solution:**
- Deploy required indexes
- Check index status in Firebase Console
- Use pagination for large datasets

## Monitoring

### Enable Logging
1. Go to Firebase Console → Firestore → Rules
2. Check "Enable detailed logging"
3. Review logs in Cloud Logging

### Set up Alerts
1. Go to Firebase Console → Alerts
2. Create alerts for:
   - High read/write costs
   - Security rule violations
   - Failed write attempts

---

**Last Updated:** 2025-11-08  
**Version:** 1.0
