# Subject Keywords UI Integration Guide

## Quick Start: Adding "Publish to Report Cards" Button

### Option 1: In Teacher Template List (Recommended)

**File:** `components/dashboard/TeacherTemplates.tsx` or similar

```typescript
import { publishPeriodGradesToReportCards } from '../../services/reportCardGradePublishingService';
import toast from 'react-hot-toast';

// Add to your component:
const handlePublishToReportCards = async (assignment: TeacherTemplateAssignment) => {
  // Validation
  if (assignment.status !== 'completed') {
    toast.error('Template must be completed before publishing');
    return;
  }
  
  if (!assignment.subject) {
    toast.error('Subject not specified for this template');
    return;
  }
  
  if (!assignment.period) {
    toast.error('Period not specified for this template');
    return;
  }
  
  // Show confirmation
  const confirmed = window.confirm(
    `Publish ${assignment.subject} grades for ${assignment.period} period to all student report cards in ${assignment.className}?`
  );
  
  if (!confirmed) return;
  
  // Show loading
  const loadingToast = toast.loading('Publishing grades to report cards...');
  
  try {
    // Get the elements (either edited or original)
    const elements = assignment.editedElements || assignment.elements;
    
    // Publish
    const result = await publishPeriodGradesToReportCards(
      assignment.schoolId,
      assignment.id,
      assignment.subject,
      assignment.period,
      assignment.classId,
      elements
    );
    
    // Dismiss loading toast
    toast.dismiss(loadingToast);
    
    // Show results
    if (result.success) {
      toast.success(
        `✅ Successfully updated ${result.studentsUpdated} student report cards!`,
        { duration: 5000 }
      );
      
      // Show warnings if any
      if (result.warnings.length > 0) {
        console.warn('Publishing warnings:', result.warnings);
        toast.warning(
          `${result.warnings.length} warnings. Check console for details.`,
          { duration: 4000 }
        );
      }
    } else {
      toast.error('Failed to publish grades. See errors below.');
      result.errors.forEach(error => {
        toast.error(error, { duration: 6000 });
      });
    }
    
  } catch (error) {
    toast.dismiss(loadingToast);
    console.error('Error publishing grades:', error);
    toast.error('An error occurred while publishing grades');
  }
};

// In your JSX:
<button
  onClick={() => handlePublishToReportCards(assignment)}
  disabled={assignment.status !== 'completed'}
  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
>
  📊 Publish to Report Cards
</button>
```

### Option 2: In Published Grades Sheet Page

**File:** `components/dashboard/academics/PublishedGradeSheets.tsx`

Add button next to existing "Publish" button with similar logic.

---

## Adding Period Selector When Assigning Templates

**File:** Where you call `assignTemplateToClass()`

```typescript
import { getDoc, doc } from 'firebase/firestore';
import { db } from '../src/config/firebase';

// Add state for period selection
const [selectedPeriod, setSelectedPeriod] = useState<string>('');
const [availablePeriods, setAvailablePeriods] = useState<string[]>([]);

// Load available periods from grade settings
useEffect(() => {
  const loadPeriods = async () => {
    const settingsRef = doc(db, 'schools', schoolId, 'gradeSettings', 'default');
    const settingsSnap = await getDoc(settingsRef);
    
    if (settingsSnap.exists()) {
      const data = settingsSnap.data();
      const subjectKeywords = data.subjectKeywords || [];
      
      // Find the subject and get its periods
      const subjectData = subjectKeywords.find(
        (sk: any) => sk.subjectName === selectedSubject && sk.isActive
      );
      
      if (subjectData) {
        setAvailablePeriods(subjectData.periods);
      }
    }
  };
  
  if (selectedSubject) {
    loadPeriods();
  }
}, [schoolId, selectedSubject]);

// In your JSX (Assignment Dialog/Modal):
<div className="space-y-4">
  {/* Existing fields: teacher, class, subject */}
  
  {/* NEW: Period Selector */}
  <div>
    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
      Period / Term
    </label>
    <select
      value={selectedPeriod}
      onChange={(e) => setSelectedPeriod(e.target.value)}
      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg"
      required
    >
      <option value="">Select Period</option>
      {availablePeriods.map(period => (
        <option key={period} value={period}>{period}</option>
      ))}
    </select>
    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
      This determines which report card column will be updated when grades are published
    </p>
  </div>
  
  {/* Assign Button */}
  <button
    onClick={() => assignTemplateToClass(
      schoolId,
      templateId,
      templateName,
      teacherId,
      teacherName,
      classId,
      className,
      grade,
      selectedSubject,
      selectedPeriod, // <-- Pass period here
      elements
    )}
    disabled={!selectedPeriod}
  >
    Assign Template
  </button>
</div>
```

---

## Displaying Template Period Information

**In Template Cards/Lists:**

```tsx
<div className="flex items-center gap-2">
  <span className="text-sm text-gray-600 dark:text-gray-400">
    {assignment.subject}
  </span>
  
  {assignment.period && (
    <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs rounded-full">
      {assignment.period}
    </span>
  )}
</div>
```

---

## Enhanced Publishing UI with Results Dialog

```typescript
const [publishResult, setPublishResult] = useState<PublishResult | null>(null);
const [showResultsDialog, setShowResultsDialog] = useState(false);

const handlePublish = async () => {
  // ... existing publish logic
  
  const result = await publishPeriodGradesToReportCards(...);
  setPublishResult(result);
  setShowResultsDialog(true);
};

// Results Dialog Component:
{showResultsDialog && publishResult && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-2xl w-full mx-4">
      <h3 className="text-xl font-bold mb-4">
        {publishResult.success ? '✅ Publishing Complete' : '❌ Publishing Failed'}
      </h3>
      
      {/* Summary */}
      <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
        <p className="text-lg font-semibold">
          {publishResult.studentsUpdated} student report cards updated
        </p>
      </div>
      
      {/* Warnings */}
      {publishResult.warnings.length > 0 && (
        <div className="mb-4">
          <h4 className="font-semibold text-yellow-600 dark:text-yellow-400 mb-2">
            ⚠️ Warnings ({publishResult.warnings.length})
          </h4>
          <ul className="text-sm space-y-1 max-h-40 overflow-y-auto">
            {publishResult.warnings.map((warning, idx) => (
              <li key={idx} className="text-gray-600 dark:text-gray-400">
                • {warning}
              </li>
            ))}
          </ul>
        </div>
      )}
      
      {/* Errors */}
      {publishResult.errors.length > 0 && (
        <div className="mb-4">
          <h4 className="font-semibold text-red-600 dark:text-red-400 mb-2">
            ❌ Errors ({publishResult.errors.length})
          </h4>
          <ul className="text-sm space-y-1 max-h-40 overflow-y-auto">
            {publishResult.errors.map((error, idx) => (
              <li key={idx} className="text-gray-600 dark:text-gray-400">
                • {error}
              </li>
            ))}
          </ul>
        </div>
      )}
      
      {/* Close Button */}
      <button
        onClick={() => setShowResultsDialog(false)}
        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
      >
        Close
      </button>
    </div>
  </div>
)}
```

---

## Grade Settings Access

Ensure admins can access Grade Settings → Subject Keywords tab:

```typescript
// In your navigation/menu:
{currentUser?.role === 'admin' && (
  <Link to="/dashboard/grade-settings">
    📚 Grade Settings
  </Link>
)}
```

The `GradeSettingsModal` component already has the Subject Keywords tab implemented!

---

## Testing the Flow

### End-to-End Test:

1. **Admin Setup**
   - Navigate to Grade Settings → Subject Keywords
   - Add subject: "Mathematics" with periods "1st, 2nd, 3rd"
   - Save settings

2. **Create Report Card Template**
   - Design template with table
   - Add keyword `{{mathematics_1st}}` in appropriate cell
   - Save and assign to class

3. **Assign Teacher Template**
   - Select Mathematics, Class 5A, Period "1st"
   - System shows teacher a template with:
     - Student columns
     - Grade columns (Quiz, Assignment, etc.)
     - Calculated "First Period" column

4. **Teacher Fills Grades**
   - Enter assessment grades
   - Verify "First Period" calculates correctly
   - Mark as Complete

5. **Publish**
   - Click "Publish to Report Cards"
   - System shows success message with count
   - Check student report cards - `{{mathematics_1st}}` replaced with grades

---

## Common Issues & Solutions

### Issue: "Period not specified"
**Solution:** Ensure `period` is passed when calling `assignTemplateToClass()`

### Issue: "Keyword not found in report card"
**Solution:** 
- Verify subject keyword is active in Grade Settings
- Check report card template contains the generated keyword
- Ensure keyword format matches: `{{subjectname_period}}`

### Issue: "Student not found"
**Solution:**
- Check student ID numbers in teacher template match database
- Verify students are assigned to the class
- Review warnings in publish result

---

## Next Steps

1. **Add UI for period selection** when assigning templates
2. **Add "Publish to Report Cards" button** on completed templates
3. **Test with sample data** following the testing checklist
4. **Implement formula calculations** (auto-calculate averages after publishing)
5. **Add bulk publishing** for multiple subjects/periods at once

---

## Need Help?

Refer to:
- `docs/SUBJECT_KEYWORDS_IMPLEMENTATION.md` - Full technical documentation
- `services/reportCardGradePublishingService.ts` - Publishing logic
- `services/gradeExtractionService.ts` - Grade extraction logic
- `types/academics.ts` - Type definitions
