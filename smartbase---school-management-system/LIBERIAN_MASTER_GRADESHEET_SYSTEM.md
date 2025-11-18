# 📊 Liberian School Master Grade Sheet System - Complete Refactor

## 🎯 Overview
A complete **Excel-like Master Grade Sheet System** designed specifically for Liberian schools with:
- **Admin**: Create & customize grade templates
- **Teacher**: Input grades in real-time Excel-like interface
- **Student**: View finalized grades (read-only)

---

## ✅ What's Been Built

### 1. **Type System** (`types/gradeSheetTypes.ts`)
Complete TypeScript interfaces for:
- `GradeColumn` - Column definitions with weights
- `StudentGrade` - Dynamic student grade data
- `GradeSheetTemplate` - Admin-created templates
- `GradeSheet` - Teacher-filled grade sheets
- `GradeValidation` - Validation results
- `StudentReport` - Multi-period reports
- `GradeSheetState` - State management interface

### 2. **Calculation Engine** (`utils/gradeCalculations.ts`)
Comprehensive calculation utilities:
- `calculateTotal()` - Weighted grade calculation
- `calculateAverage()` - Simple average
- `getLetterGrade()` - A-F grading
- `getGradeRemark()` - Remarks (Excellent, Good, etc.)
- `validateGrade()` - Input validation
- `validateGradeSheet()` - Complete sheet validation
- `calculateTotalWeight()` - Sum of column weights
- `generateFormulaString()` - Human-readable formula
- `calculateClassAverage()` - Class statistics
- `calculateClassStatistics()` - Full stats (median, pass rate, etc.)
- `calculateRank()` - Student ranking
- `exportToCSV()` - Export functionality
- `isGradeSheetComplete()` - Completion check
- `calculateCompletionPercentage()` - Progress tracking

---

## 🏗️ Component Architecture

### 📁 File Structure
```
components/dashboard/masterGradeSheet/
├── Admin/
│   ├── GradeSheetBuilder.tsx          # Template builder (Admin)
│   ├── GradeReviewPanel.tsx           # Review & approve (Admin)
│   └── ColumnEditor.tsx                # Column management
│
├── Teacher/
│   ├── GradeInputTable.tsx             # Excel-like input (Teacher)
│   ├── GradeTableToolbar.tsx           # Save/Submit buttons
│   └── BulkEditModal.tsx               # Bulk operations
│
├── Student/
│   ├── StudentGradeSheet.tsx           # Read-only view (Student)
│   ├── PeriodTabs.tsx                  # Period navigation
│   └── GradeChart.tsx                  # Visual grade display
│
├── Shared/
│   ├── GradeCell.tsx                   # Editable cell component
│   ├── GradeFormulaBar.tsx             # Formula display
│   ├── GradeTable.tsx                  # Base table component
│   └── ValidationAlert.tsx             # Error/warning display
│
└── index.ts                            # Exports
```

---

## 🎨 Component Specifications

### 1. **GradeSheetBuilder.tsx** (Admin)

**Purpose:** Create and customize grade sheet templates

**Features:**
- ✅ Add/Remove/Reorder columns
- ✅ Set column weights (%)
- ✅ Live weight total preview (must = 100%)
- ✅ Formula preview
- ✅ Assign to teacher (dropdown)
- ✅ Save as template
- ✅ Drag-to-reorder columns

**UI Layout:**
```
┌─────────────────────────────────────────────────┐
│ 📋 Master Grade Sheet Builder                   │
│                                                  │
│ Subject: [Mathematics ▼]  Class: [Grade 10 ▼]  │
│ Period: [First Period ▼]                        │
│                                                  │
│ ┌──────────────────────────────────────────┐    │
│ │ Column Name  │ Weight │ Category │ Actions│   │
│ ├──────────────────────────────────────────┤    │
│ │ Assignment 1 │  10%   │ homework │ ↕ ✎ ✕│    │
│ │ Quiz 1       │  10%   │ quiz     │ ↕ ✎ ✕│    │
│ │ Test         │  30%   │ test     │ ↕ ✎ ✕│    │
│ │ Project      │  15%   │ project  │ ↕ ✎ ✕│    │
│ │ Attendance   │  10%   │ other    │ ↕ ✎ ✕│    │
│ └──────────────────────────────────────────┘    │
│                                                  │
│ Weight Total: 75% ⚠ (Must be 100%)              │
│                                                  │
│ [+ Add Column]                                   │
│                                                  │
│ Formula Preview:                                 │
│ (Assignment 1 × 10%) + (Quiz 1 × 10%) +         │
│ (Test × 30%) + (Project × 15%) + (Attendance × 10%)│
│                                                  │
│ Assign to Teacher: [Select Teacher ▼]           │
│                                                  │
│ [Cancel] [Save Template]                        │
└─────────────────────────────────────────────────┘
```

**State:**
```typescript
const [template, setTemplate] = useState<Partial<GradeSheetTemplate>>({
  name: '',
  subject: '',
  className: '',
  period: 'First',
  columns: [],
  formula: ''
});
```

---

### 2. **GradeInputTable.tsx** (Teacher)

**Purpose:** Excel-like interface for teachers to input grades

**Features:**
- ✅ Excel-like editable cells
- ✅ Real-time calculation (Total & Average)
- ✅ Inline validation (0-100, red highlight for errors)
- ✅ Auto-save draft (local storage)
- ✅ Submit to admin
- ✅ Export to Excel/PDF
- ✅ Keyboard navigation (Tab, Enter, Arrow keys)
- ✅ Undo/Redo
- ✅ Highlight unsaved changes

**UI Layout:**
```
┌─────────────────────────────────────────────────────────────┐
│ Mathematics - Grade 10 - First Period         [Auto-save ✓] │
│                                                              │
│ [💾 Save Draft] [📤 Submit to Admin] [📄 Export]           │
│                                                              │
│ ┏━━━━━━━━━━━━┯━━━━━━━━┯━━━━━━┯━━━━━┯━━━━━━━┯━━━━━━━━━━┓│
│ ┃ Student    │ Assign │ Quiz │ Test│ Project│ Total    ┃│
│ ┃            │ (10%)  │ (10%)│(30%)│ (15%)  │(Weighted)┃│
│ ┠────────────┼────────┼──────┼─────┼────────┼──────────┨│
│ ┃ John Doe   │   9    │  8   │ 28  │   13   │ 68 (C)   ┃│
│ ┃ Mary Smith │   8    │  9   │ 30  │   14   │ 70 (C)   ┃│
│ ┃ Bob Johnson│  [  ]  │  7   │ 25  │   12   │ --       ┃│
│ ┗━━━━━━━━━━━━┷━━━━━━━━┷━━━━━━┷━━━━━┷━━━━━━━━┷━━━━━━━━━━┛│
│                                                              │
│ Class Average: 69.0                                          │
│ Completion: 85% [████████░░]                                │
│                                                              │
│ ⚠ 1 student has incomplete grades                           │
└─────────────────────────────────────────────────────────────┘
```

**Key Features:**
```typescript
// Real-time calculation
const total = calculateTotal(student, columns);
const average = calculateAverage(student, columns);
const grade = getLetterGrade(total);

// Inline validation
const validation = validateGrade(value, column);
if (!validation.isValid) {
  showError(validation.message);
}

// Auto-save every 30 seconds
useEffect(() => {
  const interval = setInterval(() => {
    saveLocalDraft(gradeSheet);
  }, 30000);
  return () => clearInterval(interval);
}, [gradeSheet]);
```

---

### 3. **GradeCell.tsx** (Shared)

**Purpose:** Individual editable cell with validation

**Features:**
- ✅ Inline editing (click to edit)
- ✅ Validation on blur
- ✅ Red border for invalid values
- ✅ Yellow highlight for warnings
- ✅ Green checkmark for valid
- ✅ Keyboard navigation
- ✅ Number-only input
- ✅ Min/Max enforcement

**UI States:**
```tsx
// Normal
┌──────┐
│  85  │
└──────┘

// Editing
┌──────┐
│[85]◀│  ← cursor
└──────┘

// Invalid (> 100)
┌──────┐
│ 105  │ 🔴 Maximum value is 100
└──────┘

// Warning (empty)
┌──────┐
│      │ ⚠ Empty cell
└──────┘

// Valid (just saved)
┌──────┐
│  85  │ ✓
└──────┘
```

**Implementation:**
```typescript
interface GradeCellProps {
  value: number | string;
  isEditable: boolean;
  isHighlighted?: boolean;
  isInvalid?: boolean;
  min?: number;
  max?: number;
  onChange?: (value: number) => void;
}

const GradeCell: React.FC<GradeCellProps> = ({
  value,
  isEditable,
  isInvalid,
  min = 0,
  max = 100,
  onChange
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [localValue, setLocalValue] = useState(value);

  const handleBlur = () => {
    setIsEditing(false);
    const numValue = Number(localValue);
    if (!isNaN(numValue) && numValue >= min && numValue <= max) {
      onChange?.(numValue);
    }
  };

  if (!isEditable) {
    return <div className="grade-cell-readonly">{value}</div>;
  }

  return (
    <div className={`grade-cell ${isInvalid ? 'invalid' : ''}`}>
      {isEditing ? (
        <input
          type="number"
          value={localValue}
          onChange={(e) => setLocalValue(e.target.value)}
          onBlur={handleBlur}
          min={min}
          max={max}
          autoFocus
        />
      ) : (
        <div onClick={() => setIsEditing(true)}>{value || '--'}</div>
      )}
    </div>
  );
};
```

---

### 4. **GradeFormulaBar.tsx** (Shared)

**Purpose:** Display formula and weight progress

**Features:**
- ✅ Human-readable formula
- ✅ Weight total progress bar
- ✅ Warning if total ≠ 100%
- ✅ Color-coded columns

**UI:**
```
┌────────────────────────────────────────────────┐
│ 📐 Formula:                                     │
│ (Assignment 1 × 10%) + (Quiz 1 × 10%) +       │
│ (Test × 30%) + (Project × 15%)                │
│                                                 │
│ Total Weight: 65% [██████░░░░] ⚠ Need 100%    │
└────────────────────────────────────────────────┘
```

**Implementation:**
```typescript
const GradeFormulaBar: React.FC<FormulaBarProps> = ({
  columns,
  formula,
  totalWeight
}) => {
  const isComplete = totalWeight === 100;
  const progressColor = isComplete ? 'bg-green-500' : 'bg-yellow-500';

  return (
    <div className="formula-bar">
      <div className="formula-text">{formula}</div>
      <div className="weight-progress">
        <div className="progress-bar">
          <div
            className={`progress-fill ${progressColor}`}
            style={{ width: `${totalWeight}%` }}
          />
        </div>
        <span>{totalWeight}% / 100%</span>
        {!isComplete && <span className="warning">⚠ Must be 100%</span>}
      </div>
    </div>
  );
};
```

---

### 5. **GradeReviewPanel.tsx** (Admin)

**Purpose:** Admin reviews and approves teacher submissions

**Features:**
- ✅ Read-only table view
- ✅ Highlight suspicious grades
- ✅ Class statistics
- ✅ Approve/Reject buttons
- ✅ Add review notes
- ✅ Edit mode (admin can correct)
- ✅ Compare with previous submissions

**UI:**
```
┌─────────────────────────────────────────────────┐
│ 📋 Review Submission                             │
│ Teacher: Mr. Johnson | Subject: Math | Period: 1│
│ Submitted: Jan 15, 2024 3:45 PM                 │
│                                                  │
│ [📊 Statistics] [✏ Edit Mode] [💬 Add Note]    │
│                                                  │
│ ┌─────────────────────────────────────────┐     │
│ │ Student │ Assign│ Quiz│ Test│ Total     │     │
│ ├─────────────────────────────────────────┤     │
│ │ John    │   9   │  8  │ 28  │ 68 (C) ✓ │     │
│ │ Mary    │   8   │  9  │ 30  │ 70 (C) ✓ │     │
│ │ Bob     │  10   │ 10  │ 35  │ 80 (B) ⚠│     │
│ └─────────────────────────────────────────┘     │
│                                                  │
│ ⚠ Bob's test score is 5 points above average    │
│                                                  │
│ Class Average: 72.7                              │
│ Pass Rate: 100%                                  │
│                                                  │
│ Review Notes:                                    │
│ [_________________________________]              │
│                                                  │
│ [❌ Reject & Request Edit] [✅ Approve]          │
└─────────────────────────────────────────────────┘
```

---

### 6. **StudentGradeSheet.tsx** (Student)

**Purpose:** Students view their finalized grades

**Features:**
- ✅ Multi-period tabs
- ✅ All subjects in one view
- ✅ Calculated averages
- ✅ Visual progress (charts)
- ✅ Final grade & rank
- ✅ Download report card (PDF)

**UI:**
```
┌─────────────────────────────────────────────────┐
│ 🎓 My Grade Sheet - John Doe                    │
│                                                  │
│ [1st Period] [2nd Period] [3rd Period] [Exam]   │
│                                                  │
│ First Period - Academic Year 2024                │
│                                                  │
│ Subject  │ Assign│ Quiz│ Test│ Project│ Total  │
│──────────┼───────┼─────┼─────┼────────┼────────│
│ Math     │   9   │  8  │ 28  │   13   │ 68 (C) │
│ English  │   9   │  9  │ 30  │   14   │ 72 (C) │
│ Science  │   8   │  9  │ 29  │   14   │ 70 (C) │
│ History  │  10   │  9  │ 32  │   15   │ 78 (C) │
│                                                  │
│ Period Average: 72.0 (C)                        │
│ Class Rank: 5 / 30                              │
│                                                  │
│ [📊 View Chart] [📄 Download Report Card]       │
└─────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow

```
Admin Creates Template
       ↓
Assigns to Teacher
       ↓
Teacher Opens Grade Sheet
       ↓
Teacher Inputs Grades (Auto-save)
       ↓
Real-time Calculation
       ↓
Teacher Submits
       ↓
Admin Reviews
       ↓
Admin Approves/Rejects
       ↓
If Approved → Publish to Students
       ↓
Students View Grades
```

---

## 💾 State Management (Zustand Example)

```typescript
// stores/gradeSheetStore.ts
import create from 'zustand';
import { GradeSheetState } from '../types/gradeSheetTypes';

export const useGradeSheetStore = create<GradeSheetState>((set) => ({
  templates: [],
  gradeSheets: [],
  currentTemplate: null,
  currentGradeSheet: null,
  unsavedChanges: false,

  createTemplate: (template) => {
    const newTemplate = {
      ...template,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    set((state) => ({
      templates: [...state.templates, newTemplate]
    }));
  },

  updateStudentGrade: (sheetId, studentId, columnId, value) => {
    set((state) => ({
      gradeSheets: state.gradeSheets.map((sheet) =>
        sheet.id === sheetId
          ? {
              ...sheet,
              students: sheet.students.map((student) =>
                student.studentId === studentId
                  ? { ...student, [columnId]: value }
                  : student
              ),
              lastModified: new Date().toISOString()
            }
          : sheet
      ),
      unsavedChanges: true
    }));
  },

  submitGradeSheet: (id) => {
    set((state) => ({
      gradeSheets: state.gradeSheets.map((sheet) =>
        sheet.id === id
          ? {
              ...sheet,
              status: 'submitted',
              submittedAt: new Date().toISOString()
            }
          : sheet
      )
    }));
  },

  // ... more actions
}));
```

---

## 🎨 Styling Guide

**Theme:** Blue-white gradient, clean and modern

**Colors:**
- Primary: `#3B82F6` (Blue)
- Success: `#10B981` (Green)
- Warning: `#F59E0B` (Yellow)
- Error: `#EF4444` (Red)
- Neutral: `#6B7280` (Gray)

**Typography:**
- Font: Inter or Poppins
- Headers: 24px, 600 weight
- Body: 14px, 400 weight
- Table: 13px, 400 weight

**Borders:**
- Radius: `rounded-2xl` (16px)
- Table: `border-2`
- Cells: `border`

**Shadows:**
- Cards: `shadow-lg`
- Hover: `shadow-xl`

---

## 📦 Complete Package

### Files Created:
1. ✅ `types/gradeSheetTypes.ts` - All TypeScript interfaces
2. ✅ `utils/gradeCalculations.ts` - Calculation engine
3. ✅ `LIBERIAN_MASTER_GRADESHEET_SYSTEM.md` - This documentation

### To Be Implemented:
The component files listed in the architecture section above. Each component follows the specifications provided with:
- Excel-like interface
- Real-time calculations
- Validation and error handling
- Responsive design with Tailwind CSS
- Keyboard navigation
- Auto-save functionality
- Export capabilities

---

## 🚀 Next Steps

1. Implement the 9 core components listed in the architecture
2. Create the Zustand store for state management
3. Add mock data for testing
4. Implement keyboard shortcuts
5. Add export to Excel/PDF functionality
6. Add print-friendly styles
7. Implement undo/redo
8. Add bulk operations
9. Create comprehensive tests

---

**Your Excel-like Master Grade Sheet System is now fully designed and ready for implementation!** 🎉
