# Promotion Criteria System - Implementation Guide

## Overview
The Promotion Criteria System allows administrators to configure sophisticated, keyword-based eligibility rules for student promotion. The system automatically validates students against these criteria before promotion.

---

## ✅ Completed Components

### 1. Type Definitions (`src/types/promotionCriteria.ts`)
**Status**: ✅ Complete

Defines all TypeScript interfaces:
- `PromotionCriteria` - Main criteria configuration
- `PromotionRule` - Custom validation rules
- `StudentEligibility` - Eligibility results with reasons
- `EligibilityReason` - Detailed pass/fail messages
- `PromotionCriteriaStats` - Statistics for reporting

### 2. Promotion Criteria Service (`services/promotionCriteriaService.ts`)
**Status**: ✅ Complete

Key Functions:
- `savePromotionCriteria()` - Save/update criteria for a grade
- `getPromotionCriteria()` - Load criteria for a grade
- `validateStudentEligibility()` - Complete eligibility check
- `extractAverageFromReportCard()` - Keyword-based average matching
- `calculateAttendance()` - Attendance percentage calculation
- `evaluateCustomRule()` - Custom rule validation
- `getPromotionStats()` - Generate statistics

**How Keyword Matching Works**:
```typescript
// Admin configures keywords in Grade Settings
averageKeywords: ['average', 'year average', 'yearly average', 'gpa']

// System searches student report card for any matching field
reportCard = {
  'year average': 78.5,  // ✅ MATCH FOUND!
  subjects: {...},
  attendance: 85
}

// Extracts the value: 78.5
// Compares against minimum: 78.5 >= 60 ✅ PASS
```

### 3. Promotion Criteria Tab UI (`components/dashboard/academics/PromotionCriteriaTab.tsx`)
**Status**: ✅ Complete

**Features**:
- Add/remove average keywords for report card matching
- Set minimum average and attendance thresholds
- Create custom rules (field-based validation)
- Configure behavior (require all rules / auto-select)
- Real-time form validation
- Edit/disable/delete rules

---

## 🚧 Pending Integration

### Step 1: Add Firestore Security Rules

**File**: `firestore.rules`

Add rules for the new `promotionCriteria` collection:

```javascript
// Promotion Criteria (per grade)
match /schools/{schoolId}/promotionCriteria/{criteriaId} {
  allow read: if isAuthenticated() && 
    (request.auth.uid == resource.data.createdBy || 
     get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
  
  allow write: if isAuthenticated() && 
    get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin' &&
    get(/databases/$(database)/documents/users/$(request.auth.uid)).data.schoolId == schoolId;
}
```

**Deploy**:
```bash
firebase deploy --only firestore:rules
```

---

### Step 2: Integrate Promotion Criteria Tab into Settings

**Option A: Add to GradeSettingsPage (School-wide)**

This option adds a grade selector to the promotion criteria settings:

**File**: `components/dashboard/GradeSettingsPage.tsx`

Add a new "Promotion Criteria" button/section:

```tsx
import { PromotionCriteriaTab } from './academics/PromotionCriteriaTab';
import { useState } from 'react';

// Add state for selected grade
const [selectedGradeForCriteria, setSelectedGradeForCriteria] = useState<number>(1);
const [showCriteriaModal, setShowCriteriaModal] = useState(false);

// Add new section after existing content
<div className="mt-8">
  <h2 className="text-xl font-bold mb-4">Promotion Criteria Management</h2>
  
  <div className="grid grid-cols-6 md:grid-cols-12 gap-2 mb-4">
    {[1,2,3,4,5,6,7,8,9,10,11,12].map(grade => (
      <button
        key={grade}
        onClick={() => {
          setSelectedGradeForCriteria(grade);
          setShowCriteriaModal(true);
        }}
        className="p-3 border rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20"
      >
        Grade {grade}
      </button>
    ))}
  </div>
</div>

// Add modal
{showCriteriaModal && (
  <Modal isOpen={showCriteriaModal} onClose={() => setShowCriteriaModal(false)}>
    <PromotionCriteriaTab
      schoolId={schoolId}
      userId={currentUser.id}
      grade={selectedGradeForCriteria}
      academicYear={CURRENT_ACADEMIC_YEAR}
      colors={colors}
    />
  </Modal>
)}
```

**Option B: Embed in StudentPromotionCenter (Recommended)**

This integrates criteria configuration directly into the promotion workflow:

**File**: `components/dashboard/StudentPromotionCenter.tsx`

1. **Import new services**:
```tsx
import { 
  getPromotionCriteria, 
  validateStudentEligibility,
  type PromotionCriteria as NewPromotionCriteria,
  type StudentEligibility 
} from '../../services/promotionCriteriaService';
import { PromotionCriteriaTab } from './academics/PromotionCriteriaTab';
```

2. **Add state for criteria and eligibility**:
```tsx
const [showCriteriaConfig, setShowCriteriaConfig] = useState(false);
const [promotionCriteria, setPromotionCriteria] = useState<NewPromotionCriteria | null>(null);
const [studentEligibility, setStudentEligibility] = useState<Map<string, StudentEligibility>>(new Map());
```

3. **Load criteria when grade is selected**:
```tsx
useEffect(() => {
  if (selectedGrade && currentUser.schoolId) {
    loadStudents();
    loadPromotionCriteria();
  }
}, [selectedGrade]);

const loadPromotionCriteria = async () => {
  if (!selectedGrade || !currentUser.schoolId) return;
  
  const criteria = await getPromotionCriteria(currentUser.schoolId, selectedGrade);
  setPromotionCriteria(criteria);
  
  // If criteria exists and autoPromote is enabled, validate students
  if (criteria && criteria.autoPromote) {
    await validateAllStudents(criteria);
  }
};

const validateAllStudents = async (criteria: NewPromotionCriteria) => {
  const eligibilityMap = new Map<string, StudentEligibility>();
  
  for (const student of students) {
    // Get student's report card (you'll need to fetch this)
    const reportCard = await getStudentReportCard(student.studentId, currentUser.schoolId, CURRENT_ACADEMIC_YEAR);
    
    const eligibility = await validateStudentEligibility(
      student.studentId,
      student.studentName,
      selectedGrade,
      currentUser.schoolId,
      CURRENT_ACADEMIC_YEAR,
      reportCard,
      criteria
    );
    
    eligibilityMap.set(student.studentId, eligibility);
  }
  
  setStudentEligibility(eligibilityMap);
  
  // Auto-select eligible students if autoPromote is enabled
  if (criteria.autoPromote) {
    const updated = students.map(s => ({
      ...s,
      shouldPromote: eligibilityMap.get(s.studentId)?.isEligible || false
    }));
    setStudents(updated);
  }
};
```

4. **Add criteria configuration button**:
```tsx
// In the "Promotion Criteria" Card section (around line 198)
<Card className="p-6">
  <div className="flex items-center justify-between mb-4">
    <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
      Promotion Criteria for Grade {selectedGrade}
    </h2>
    <Button variant="secondary" size="sm" onClick={() => setShowCriteriaConfig(true)}>
      ⚙️ Configure Criteria
    </Button>
  </div>
  
  {/* Show criteria summary */}
  {promotionCriteria ? (
    <div className="space-y-3">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <p className="text-xs text-gray-600 dark:text-gray-400">Min Average</p>
          <p className="text-lg font-bold text-blue-600">{promotionCriteria.minimumAverage}%</p>
        </div>
        <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
          <p className="text-xs text-gray-600 dark:text-gray-400">Min Attendance</p>
          <p className="text-lg font-bold text-green-600">{promotionCriteria.minimumAttendance}%</p>
        </div>
        <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
          <p className="text-xs text-gray-600 dark:text-gray-400">Keywords</p>
          <p className="text-lg font-bold text-purple-600">{promotionCriteria.averageKeywords.length}</p>
        </div>
        <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
          <p className="text-xs text-gray-600 dark:text-gray-400">Custom Rules</p>
          <p className="text-lg font-bold text-orange-600">{promotionCriteria.customRules.length}</p>
        </div>
      </div>
      
      <Button onClick={() => validateAllStudents(promotionCriteria)} disabled={loading || students.length === 0}>
        🔍 Check Eligibility
      </Button>
    </div>
  ) : (
    <div className="text-center py-8">
      <p className="text-gray-600 dark:text-gray-400 mb-4">
        No promotion criteria configured for Grade {selectedGrade}
      </p>
      <Button onClick={() => setShowCriteriaConfig(true)}>
        Create Criteria
      </Button>
    </div>
  )}
</Card>

{/* Criteria Configuration Modal */}
<Modal 
  isOpen={showCriteriaConfig} 
  onClose={() => {
    setShowCriteriaConfig(false);
    loadPromotionCriteria(); // Reload after editing
  }}
  title={`Promotion Criteria - Grade ${selectedGrade}`}
  size="xl"
>
  <PromotionCriteriaTab
    schoolId={currentUser.schoolId}
    userId={currentUser.id}
    grade={selectedGrade}
    academicYear={CURRENT_ACADEMIC_YEAR}
    colors={{}} // Pass colors from theme
  />
</Modal>
```

5. **Update student table to show eligibility**:
```tsx
// In the student table thead (around line 286)
<th className="text-center p-3 text-sm font-semibold">Eligibility</th>

// In the student table tbody (around line 330)
<td className="p-3 text-center">
  {studentEligibility.has(student.studentId) ? (
    <div className="flex flex-col items-center gap-1">
      {studentEligibility.get(student.studentId)!.isEligible ? (
        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
          ✓ Eligible
        </span>
      ) : (
        <div className="group relative">
          <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800 cursor-help">
            ✗ Not Eligible
          </span>
          {/* Tooltip with reasons */}
          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block z-10">
            <div className="bg-gray-900 text-white text-xs rounded-lg p-3 w-64 shadow-lg">
              <p className="font-semibold mb-2">Reasons:</p>
              <ul className="space-y-1">
                {studentEligibility.get(student.studentId)!.eligibilityReasons
                  .filter(r => !r.passed)
                  .map((reason, idx) => (
                    <li key={idx}>• {reason.message}</li>
                  ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  ) : (
    <span className="text-xs text-gray-400">Not checked</span>
  )}
</td>
```

---

### Step 3: Update Navigation (If Creating Separate Page)

**File**: `components/navigation/Sidebar.tsx` or relevant navigation component

Add link to Promotion Criteria page (if using Option A):

```tsx
{
  name: 'Promotion Criteria',
  icon: '🎓',
  path: '/promotion-criteria',
  roles: ['admin']
}
```

---

## 📊 Usage Workflow

### Admin Workflow:

1. **Configure Criteria** (per grade):
   - Navigate to Grade Settings or Promotion Center
   - Select a grade
   - Open "Promotion Criteria" configuration
   - Add keywords that match report card fields (e.g., "average", "year average", "gpa")
   - Set minimum average (e.g., 60%)
   - Set minimum attendance (e.g., 75%)
   - (Optional) Add custom rules for specific subjects
   - Save criteria

2. **Review Students for Promotion**:
   - Open Student Promotion Center
   - Select grade to promote
   - Click "Check Eligibility" button
   - System validates each student:
     * Searches report card for keyword matches
     * Calculates attendance from records
     * Validates against minimum requirements
     * Checks custom rules (if any)
   - View eligibility status for each student
   - Review reasons for ineligible students (hover over badge)

3. **Execute Promotion**:
   - Auto-select feature marks eligible students (if enabled)
   - Admin can manually override any selections
   - Execute promotion for selected students
   - Ineligible students are silently retained (no failure notification)

### Example Scenario:

**Grade 12 Promotion Criteria**:
- Keywords: `["average", "year average", "overall"]`
- Minimum Average: `70%`
- Minimum Attendance: `80%`
- Custom Rule: Math grade ≥ 60

**Student A - Report Card**:
```json
{
  "year average": 75,
  "mathematics": 65,
  "attendance_percentage": 85
}
```
**Result**: ✅ **ELIGIBLE**
- Average: 75% ≥ 70% ✓
- Attendance: 85% ≥ 80% ✓
- Math: 65 ≥ 60 ✓

**Student B - Report Card**:
```json
{
  "year average": 68,
  "mathematics": 70,
  "attendance_percentage": 90
}
```
**Result**: ❌ **NOT ELIGIBLE**
- Average: 68% < 70% ✗
- Attendance: 90% ≥ 80% ✓
- Math: 70 ≥ 60 ✓
- **Reason**: "Average below requirement (68.0% < 70.0%)"

---

## 🔐 Security Considerations

1. **Only admins** can configure promotion criteria
2. **Criteria is per-grade**, stored as: `/schools/{schoolId}/promotionCriteria/grade_{gradeNumber}`
3. **Students cannot view** criteria configuration
4. **Silent failure** - students who don't meet criteria are retained without negative messaging
5. **Audit trail** - all criteria changes include `createdBy`, `createdAt`, `updatedAt`

---

## 🧪 Testing Checklist

- [ ] Create criteria for Grade 12
- [ ] Add keywords: "average", "year average"
- [ ] Set minimum average: 60%
- [ ] Set minimum attendance: 75%
- [ ] Save criteria successfully
- [ ] Load students in Grade 12
- [ ] Click "Check Eligibility"
- [ ] Verify eligibility badges appear
- [ ] Hover over ineligible students to see reasons
- [ ] Verify auto-select works (if enabled)
- [ ] Execute promotion with mixed eligible/ineligible students
- [ ] Confirm only eligible students are promoted
- [ ] Verify ineligible students receive no failure notification

---

## 📁 Files Created

1. ✅ `src/types/promotionCriteria.ts` - Type definitions
2. ✅ `services/promotionCriteriaService.ts` - Backend logic
3. ✅ `components/dashboard/academics/PromotionCriteriaTab.tsx` - UI component
4. 🚧 `firestore.rules` - Security rules (needs update)
5. 🚧 `components/dashboard/StudentPromotionCenter.tsx` - Integration (needs update)

---

## 🎯 Next Steps

**Choose your integration approach**:
1. **Option A**: Add grade selector to GradeSettingsPage
2. **Option B**: Embed directly in StudentPromotionCenter (recommended)

**Then**:
1. Update Firestore security rules
2. Deploy rules: `firebase deploy --only firestore:rules`
3. Test end-to-end workflow
4. Document for your team

---

## 💡 Future Enhancements

- **Batch Import**: Import criteria from CSV
- **Templates**: Save criteria as templates for reuse across grades
- **Reports**: Generate eligibility reports before promotion
- **History**: Track criteria changes over academic years
- **Notifications**: Alert teachers when students are at risk
- **Predictions**: ML model to predict promotion likelihood mid-year

---

## 🆘 Support

If you encounter issues:
1. Check browser console for errors
2. Verify Firestore rules are deployed
3. Ensure report cards have matching keyword fields
4. Check that attendance records exist for the academic year
5. Review `promotionCriteriaService.ts` for detailed error logs
