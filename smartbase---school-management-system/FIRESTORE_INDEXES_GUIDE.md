# Firestore Composite Indexes Guide

## Why Indexes Matter

Firestore queries that filter on multiple fields require **composite indexes**. Without them:
- ❌ Queries fail with "requires an index" errors
- ❌ Performance is extremely slow
- ❌ Firestore costs increase dramatically

## How to Create Indexes

### Method 1: Automatic (Recommended)

1. **Enable Development Mode**
   - Open your browser's developer console (F12)
   - Navigate through your admin dashboard features

2. **Watch for Index URLs**
   - When Firestore needs an index, it will log a URL like:
   ```
   The query requires an index. You can create it here:
   https://console.firebase.google.com/v1/r/project/{project}/firestore/indexes?create_composite=...
   ```

3. **Click the Link**
   - Click the URL
   - Firebase Console opens with the index pre-configured
   - Click "Create Index"
   - Wait 2-5 minutes for the index to build

### Method 2: Manual Configuration

Create a `firestore.indexes.json` file:

```json
{
  "indexes": [
    // Add indexes here
  ],
  "fieldOverrides": []
}
```

## Required Indexes for This Application

### 1. Student Report Cards

**Query**: Get report cards by school and class
```
Collection: studentReportCards
Fields: schoolId (ASC), classId (ASC)
```

**Query**: Get report cards by school, class, and status
```
Collection: studentReportCards
Fields: schoolId (ASC), classId (ASC), status (ASC)
```

### 2. Grade Submissions

**Query**: Get submissions by school, class, and academic year
```
Collection: gradeSubmissions
Fields: schoolId (ASC), classId (ASC), academicYear (ASC)
```

**Query**: Get approved submissions
```
Collection: gradeSubmissions
Fields: schoolId (ASC), classId (ASC), status (==), submittedAt (DESC)
```

**Query**: Get teacher's submissions
```
Collection: gradeSubmissions
Fields: schoolId (ASC), instructorId (ASC), academicYear (ASC), submittedAt (DESC)
```

### 3. Template Assignments

**Query**: Get assignments by school and class
```
Collection: templateAssignments
Fields: schoolId (ASC), classId (ASC), createdAt (DESC)
```

**Query**: Get teacher's assignments
```
Collection: templateAssignments
Fields: schoolId (ASC), teacherId (ASC), classId (ASC)
```

### 4. Students

**Query**: Get students by school and class
```
Collection: students
Fields: schoolId (ASC), classId (ASC), createdAt (DESC)
```

**Query**: Get active students by class
```
Collection: students
Fields: schoolId (ASC), classId (ASC), status (==)
```

### 5. Attendance Records

**Query**: Get attendance by date range
```
Collection: attendance
Fields: schoolId (ASC), classId (ASC), date (ASC)
```

**Query**: Get student attendance
```
Collection: attendance
Fields: schoolId (ASC), studentId (ASC), date (DESC)
```

## Complete firestore.indexes.json

```json
{
  "indexes": [
    {
      "collectionGroup": "studentReportCards",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "classId", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "studentReportCards",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "classId", "order": "ASCENDING" },
        { "fieldPath": "lastPublishedAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "gradeSubmissions",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "classId", "order": "ASCENDING" },
        { "fieldPath": "academicYear", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "gradeSubmissions",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "classId", "order": "ASCENDING" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "submittedAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "gradeSubmissions",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "instructorId", "order": "ASCENDING" },
        { "fieldPath": "academicYear", "order": "ASCENDING" },
        { "fieldPath": "submittedAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "templateAssignments",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "classId", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "templateAssignments",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "teacherId", "order": "ASCENDING" },
        { "fieldPath": "classId", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "students",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "classId", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "students",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "classId", "order": "ASCENDING" },
        { "fieldPath": "status", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "attendance",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "classId", "order": "ASCENDING" },
        { "fieldPath": "date", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "attendance",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "schoolId", "order": "ASCENDING" },
        { "fieldPath": "studentId", "order": "ASCENDING" },
        { "fieldPath": "date", "order": "DESCENDING" }
      ]
    }
  ],
  "fieldOverrides": []
}
```

## Deployment

### Using Firebase CLI

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Deploy indexes
firebase deploy --only firestore:indexes
```

### Monitoring Index Status

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Navigate to **Firestore Database** → **Indexes** tab
4. Check index status:
   - 🟢 **Building**: Index is being created (wait 2-5 minutes)
   - ✅ **Enabled**: Index is ready
   - 🔴 **Error**: Check configuration and try again

## Performance Tips

1. **Single-Field Indexes (Automatic)**
   - Firestore automatically creates single-field indexes
   - No action needed for queries filtering on one field

2. **Composite Indexes (Manual)**
   - Required for queries with multiple `where()` clauses
   - Required for queries combining `where()` and `orderBy()` on different fields

3. **Index Size Limits**
   - Maximum 200 composite indexes per database
   - Maximum 200 exemptions per database

4. **Cost Optimization**
   - Indexes consume storage (minimal cost)
   - Indexes speed up reads (reduces overall costs)
   - **Always create indexes** - the performance gain far outweighs the minimal storage cost

## Troubleshooting

### Error: "The query requires an index"

**Solution**: Click the provided URL to create the index

### Error: "Index already exists"

**Solution**: Check Firebase Console → Firestore → Indexes tab. The index might still be building.

### Query is Slow Despite Having an Index

**Causes**:
1. Index is still building (wait 5-10 minutes)
2. Dataset is very large (use pagination with `limit()`)
3. Document structure needs optimization (denormalize data)

## Best Practices

✅ **DO**:
- Create indexes as soon as Firestore requests them
- Use the automatic URL method during development
- Deploy `firestore.indexes.json` for production
- Monitor query performance with Firestore console

❌ **DON'T**:
- Ignore index warning messages
- Try to query without indexes in production
- Create too many unnecessary indexes
- Forget to deploy index changes

## Next Steps

1. ✅ Create `firestore.indexes.json` in your project root
2. ✅ Copy the indexes configuration above
3. ✅ Deploy with `firebase deploy --only firestore:indexes`
4. ✅ Test all dashboard features
5. ✅ Click any index URLs that appear in console
6. ✅ Wait for indexes to build
7. ✅ Enjoy blazing fast queries! 🚀
