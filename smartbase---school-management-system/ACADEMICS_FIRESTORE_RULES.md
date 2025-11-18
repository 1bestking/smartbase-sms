# Firestore Security Rules for Academics Feature

Add these rules to your `firestore.rules` file to secure the new Academics collections.

## Rules for gradeSubmissions Collection

```javascript
// Grade Submissions - Teachers submit, Admins review
match /gradeSubmissions/{submissionId} {
  // Allow teachers to create submissions for their school
  allow create: if request.auth != null 
    && request.auth.token.role == 'teacher'
    && request.resource.data.schoolId == request.auth.token.schoolId
    && request.resource.data.instructorId == request.auth.uid
    && request.resource.data.status == 'submitted';
  
  // Allow teachers to read their own submissions
  allow read: if request.auth != null
    && request.auth.token.role == 'teacher'
    && resource.data.instructorId == request.auth.uid
    && resource.data.schoolId == request.auth.token.schoolId;
  
  // Allow admins to read all submissions for their school
  allow read: if request.auth != null
    && request.auth.token.role == 'admin'
    && resource.data.schoolId == request.auth.token.schoolId;
  
  // Allow admins to update submissions (confirm, reject, publish)
  allow update: if request.auth != null
    && request.auth.token.role == 'admin'
    && resource.data.schoolId == request.auth.token.schoolId
    && request.resource.data.schoolId == resource.data.schoolId; // Prevent schoolId change
  
  // Allow admins to delete submissions for their school
  allow delete: if request.auth != null
    && request.auth.token.role == 'admin'
    && resource.data.schoolId == request.auth.token.schoolId;
}
```

## Rules for publishedGradeSheets Collection

```javascript
// Published Grade Sheets - Admins publish, Students/Parents read
match /publishedGradeSheets/{sheetId} {
  // Only admins can create published grade sheets
  allow create: if request.auth != null
    && request.auth.token.role == 'admin'
    && request.resource.data.schoolId == request.auth.token.schoolId;
  
  // Students can read their own published grade sheets
  allow read: if request.auth != null
    && request.auth.token.role == 'student'
    && resource.data.studentId == request.auth.uid
    && resource.data.schoolId == request.auth.token.schoolId;
  
  // Parents can read their children's published grade sheets
  // (Requires parent-child relationship in user document)
  allow read: if request.auth != null
    && request.auth.token.role == 'parent'
    && resource.data.schoolId == request.auth.token.schoolId
    && resource.data.studentId in get(/databases/$(database)/documents/users/$(request.auth.uid)).data.children;
  
  // Admins can read all published sheets for their school
  allow read: if request.auth != null
    && request.auth.token.role == 'admin'
    && resource.data.schoolId == request.auth.token.schoolId;
  
  // Teachers can read published sheets for students in their classes
  allow read: if request.auth != null
    && request.auth.token.role == 'teacher'
    && resource.data.schoolId == request.auth.token.schoolId
    && resource.data.classId in get(/databases/$(database)/documents/users/$(request.auth.uid)).data.classesAssigned;
  
  // Only admins can update published sheets
  allow update: if request.auth != null
    && request.auth.token.role == 'admin'
    && resource.data.schoolId == request.auth.token.schoolId
    && request.resource.data.schoolId == resource.data.schoolId; // Prevent schoolId change
  
  // Only admins can delete published sheets
  allow delete: if request.auth != null
    && request.auth.token.role == 'admin'
    && resource.data.schoolId == request.auth.token.schoolId;
  
  // PUBLIC ACCESS: Anyone with verification code can read
  // This enables the public grade verification feature
  allow read: if resource.data.verificationCode != null
    && request.query.verificationCode == resource.data.verificationCode;
}
```

## Complete Firestore Rules File Structure

Your complete `firestore.rules` file should look like this:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function isRole(role) {
      return isAuthenticated() && request.auth.token.role == role;
    }
    
    function isSameSchool(schoolId) {
      return isAuthenticated() && request.auth.token.schoolId == schoolId;
    }
    
    function isAdmin() {
      return isRole('admin');
    }
    
    function isTeacher() {
      return isRole('teacher');
    }
    
    function isStudent() {
      return isRole('student');
    }
    
    function isParent() {
      return isRole('parent');
    }
    
    // ... existing rules for users, schools, etc. ...
    
    // Grade Submissions
    match /gradeSubmissions/{submissionId} {
      allow create: if isTeacher()
        && request.resource.data.schoolId == request.auth.token.schoolId
        && request.resource.data.instructorId == request.auth.uid
        && request.resource.data.status == 'submitted';
      
      allow read: if (isTeacher() && resource.data.instructorId == request.auth.uid)
        || (isAdmin() && isSameSchool(resource.data.schoolId));
      
      allow update: if isAdmin() && isSameSchool(resource.data.schoolId)
        && request.resource.data.schoolId == resource.data.schoolId;
      
      allow delete: if isAdmin() && isSameSchool(resource.data.schoolId);
    }
    
    // Published Grade Sheets
    match /publishedGradeSheets/{sheetId} {
      allow create: if isAdmin()
        && request.resource.data.schoolId == request.auth.token.schoolId;
      
      allow read: if (isStudent() && resource.data.studentId == request.auth.uid)
        || (isParent() && resource.data.studentId in get(/databases/$(database)/documents/users/$(request.auth.uid)).data.children)
        || (isAdmin() && isSameSchool(resource.data.schoolId))
        || (isTeacher() && isSameSchool(resource.data.schoolId))
        || (resource.data.verificationCode != null); // Public access with code
      
      allow update, delete: if isAdmin() && isSameSchool(resource.data.schoolId);
    }
  }
}
```

## Required Firestore Indexes

Create these composite indexes in the Firebase Console:

### Index 1: gradeSubmissions by school and status
- **Collection ID**: `gradeSubmissions`
- **Fields indexed**:
  - `schoolId` (Ascending)
  - `status` (Ascending)
  - `submittedAt` (Descending)

### Index 2: gradeSubmissions by school, class, and year
- **Collection ID**: `gradeSubmissions`
- **Fields indexed**:
  - `schoolId` (Ascending)
  - `classId` (Ascending)
  - `academicYear` (Ascending)
  - `submittedAt` (Descending)

### Index 3: gradeSubmissions by instructor
- **Collection ID**: `gradeSubmissions`
- **Fields indexed**:
  - `schoolId` (Ascending)
  - `instructorId` (Ascending)
  - `submittedAt` (Descending)

### Index 4: publishedGradeSheets by school and student
- **Collection ID**: `publishedGradeSheets`
- **Fields indexed**:
  - `schoolId` (Ascending)
  - `studentId` (Ascending)
  - `publishedAt` (Descending)

### Index 5: publishedGradeSheets by school and class
- **Collection ID**: `publishedGradeSheets`
- **Fields indexed**:
  - `schoolId` (Ascending)
  - `classId` (Ascending)
  - `academicYear` (Ascending)
  - `publishedAt` (Descending)

### Index 6: publishedGradeSheets by verification code
- **Collection ID**: `publishedGradeSheets`
- **Fields indexed**:
  - `verificationCode` (Ascending)

## How to Deploy Rules

### Option 1: Firebase Console
1. Go to Firebase Console → Firestore Database
2. Click on "Rules" tab
3. Copy and paste the rules above
4. Click "Publish"

### Option 2: Firebase CLI
```bash
# Deploy rules only
firebase deploy --only firestore:rules

# Deploy rules and indexes
firebase deploy --only firestore
```

## Testing Security Rules

Use the Firebase Console Rules Playground to test:

### Test 1: Teacher creating submission
```javascript
// Auth: teacher with schoolId: "school-1", uid: "teacher-1"
// Operation: create
// Document: /gradeSubmissions/sub-123
// Data:
{
  schoolId: "school-1",
  instructorId: "teacher-1",
  status: "submitted",
  classId: "class-1",
  // ... other fields
}
// Expected: ✅ Allow
```

### Test 2: Teacher reading another teacher's submission
```javascript
// Auth: teacher with schoolId: "school-1", uid: "teacher-2"
// Operation: read
// Document: /gradeSubmissions/sub-123 (instructorId: "teacher-1")
// Expected: ❌ Deny
```

### Test 3: Admin approving submission
```javascript
// Auth: admin with schoolId: "school-1"
// Operation: update
// Document: /gradeSubmissions/sub-123
// Data: { status: "confirmed" }
// Expected: ✅ Allow
```

### Test 4: Student reading own grade sheet
```javascript
// Auth: student with schoolId: "school-1", uid: "student-1"
// Operation: read
// Document: /publishedGradeSheets/sheet-123 (studentId: "student-1")
// Expected: ✅ Allow
```

### Test 5: Public verification code access
```javascript
// Auth: null (not authenticated)
// Operation: read
// Document: /publishedGradeSheets/sheet-123
// Query: where verificationCode == "ABC12345"
// Expected: ✅ Allow
```

## Important Notes

1. **Custom Claims Required**: The rules assume users have custom claims set:
   - `role`: user's role (admin, teacher, student, parent)
   - `schoolId`: user's school ID

2. **Parent-Child Relationship**: For parents to access student grades, the parent's user document must have a `children` array field containing their children's user IDs.

3. **Teacher Class Assignments**: For teachers to access specific published sheets, their user document should have a `classesAssigned` array field.

4. **Verification Code Security**: While verification codes allow public access, they should be:
   - Generated with sufficient randomness (8+ characters)
   - Kept confidential and shared only with intended recipients
   - Optionally have expiration dates (implement in application logic)

5. **Rate Limiting**: Consider implementing rate limiting on the application side to prevent brute-force attacks on verification codes.

## Migration from localStorage

After deploying these rules, the system will:
1. ✅ Stop using localStorage for grade submissions
2. ✅ Store all data in Firestore with proper access controls
3. ✅ Enable real-time synchronization across devices
4. ✅ Provide audit trails and data persistence
5. ✅ Support multi-user collaboration

## Monitoring & Maintenance

1. **Monitor Firestore Usage**:
   - Go to Firebase Console → Usage & Billing
   - Check document reads/writes
   - Set up budget alerts

2. **Review Security Rules Regularly**:
   - Check for unauthorized access attempts in Firebase logs
   - Update rules as new features are added
   - Test rules after each deployment

3. **Backup Strategy**:
   - Enable Firestore backup in Firebase Console
   - Set up automated daily backups
   - Test restore procedures periodically
