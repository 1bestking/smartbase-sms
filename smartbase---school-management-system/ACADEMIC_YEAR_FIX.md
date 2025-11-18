# 🔧 Academic Year Slash Fix

## Issue Identified

Firestore was rejecting document IDs because they contained slashes (`/`) from the academic year format `2024/2025`.

### Error Message
```
FirebaseError: Invalid document reference. Document references must have an even number of segments, 
but schools/u6YqWsGCL9FVYPNFiXQX/paymentHistory/BdixpOke0Cgw1zBqI3a2cpEy8wu2_2024/2025 has 5.
```

### Root Cause
Firestore interprets slashes as path separators, so a document ID like `studentId_2024/2025` becomes an invalid path with 5 segments instead of 4.

---

## Solution Applied

**Replace all slashes (`/`) in academic year with hyphens (`-`) for document IDs and file names.**

### Changes Made in `services/studentPromotionService.ts`:

#### 1. Storage File Name (Line 103-108)
```typescript
// Before:
const fileName = `${studentId}_${academicYear}_grade${grade}.pdf`;

// After:
const sanitizedYear = academicYear.replace(/\//g, '-');
const fileName = `${studentId}_${sanitizedYear}_grade${grade}.pdf`;
```

#### 2. Archived Report Cards Document ID (Line 111-120)
```typescript
// Before:
const archiveRef = doc(db, 'schools', schoolId, 'archivedReportCards', `${studentId}_${academicYear}`);

// After:
const sanitizedYear = academicYear.replace(/\//g, '-');
const archiveRef = doc(db, 'schools', schoolId, 'archivedReportCards', `${studentId}_${sanitizedYear}`);
```

#### 3. Payment History Document ID (Line 179-190)
```typescript
// Before:
const historyRef = doc(db, 'schools', schoolId, 'paymentHistory', `${studentId}_${academicYear}`);

// After:
const sanitizedYear = academicYear.replace(/\//g, '-');
const historyRef = doc(db, 'schools', schoolId, 'paymentHistory', `${studentId}_${sanitizedYear}`);
```

#### 4. Report Card Snapshots Document ID (Line 315-328)
```typescript
// Before:
const archiveRef = doc(db, 'schools', schoolId, 'reportCardSnapshots', `${studentId}_${academicYear}`);

// After:
const sanitizedYear = academicYear.replace(/\//g, '-');
const archiveRef = doc(db, 'schools', schoolId, 'reportCardSnapshots', `${studentId}_${sanitizedYear}`);
```

---

## Result

### Before Fix:
- ❌ Document ID: `studentId_2024/2025` → **Invalid** (5 segments)
- ❌ File name: `studentId_2024/2025_grade12.pdf` → **Invalid**

### After Fix:
- ✅ Document ID: `studentId_2024-2025` → **Valid** (4 segments)
- ✅ File name: `studentId_2024-2025_grade12.pdf` → **Valid**

---

## Testing

### Expected Results:
1. **No more "Invalid document reference" errors**
2. **Successful promotion execution**: Success: 3, Failed: 0
3. **Documents created with sanitized IDs**:
   - `schools/u6YqWsGCL9FVYPNFiXQX/archivedReportCards/studentId_2024-2025`
   - `schools/u6YqWsGCL9FVYPNFiXQX/paymentHistory/studentId_2024-2025`
   - `schools/u6YqWsGCL9FVYPNFiXQX/reportCardSnapshots/studentId_2024-2025`

### How to Test:
1. **Refresh browser**: `Ctrl + Shift + R`
2. **Navigate to Student Promotion**
3. **Select Grade 12 students**
4. **Click "Execute Promotion"**
5. **Verify console output**:
   ```
   ✅ Archived payments for student [studentId]
   ✅ Archived report card data for student [studentId]
   ✅ Updated student [studentId] to grade 13
   ✅ Sent promotion notification to student [studentId]
   📈 Success: 3, Failed: 0
   ```

---

## Important Notes

### Data Consistency
- The `academicYear` **field value** in the documents still stores `2024/2025` (with slash)
- Only the **document ID** uses `2024-2025` (with hyphen)
- This allows for proper display while maintaining valid Firestore paths

### Storage Files
- PDF files will also use the sanitized format: `studentId_2024-2025_grade12.pdf`
- This ensures consistency between Firestore metadata and actual file names

### Querying
When querying for archived records by academic year:
```typescript
// Query by the field value (with slash)
where('academicYear', '==', '2024/2025')

// But construct document ID with hyphen
const docId = `${studentId}_${academicYear.replace(/\//g, '-')}`;
```

---

## Summary

✅ **Fixed**: Academic year slashes replaced with hyphens in all document IDs and file names  
✅ **Maintains**: Original academic year format (`2024/2025`) in document data fields  
✅ **Ensures**: Valid Firestore paths and Firebase Storage file names  
✅ **Result**: Promotion system now works without path-related errors  

**Test the promotion again - it should work perfectly now!** 🚀
