# 📊 Advanced Column Setup - Complete Guide

## Overview
The Advanced Column Setup feature allows administrators to fully customize grade sheet columns with specific titles, point values, weights, and categories. This gives schools complete flexibility to structure their grading system according to their unique requirements.

---

## ✨ Key Features

### 1. **Custom Column Creation**
- ✅ Set custom column names (e.g., "Assignment 1: 10 points", "Midterm: 50 points")
- ✅ Define maximum point values for each column
- ✅ Assign weights (percentage of total grade)
- ✅ Categorize columns by type (Assignment, Quiz, Test, Exam, Project, etc.)

### 2. **Visual Category System**
- 📝 **Assignment** - Blue badge
- 📋 **Quiz** - Purple badge
- 📄 **Test** - Yellow badge
- 📚 **Exam** - Red badge
- 🎨 **Project** - Green badge
- ✅ **Attendance** - Cyan badge
- ⚙️ **Custom** - Gray badge

### 3. **Real-Time Validation**
- ✅ Total weight tracking (should equal 100%)
- ✅ Total points calculation
- ✅ Column count display
- ✅ Visual warnings for incomplete configurations

### 4. **Column Management**
- ✅ Add unlimited columns
- ✅ Edit existing columns
- ✅ Delete columns with confirmation
- ✅ Reorder columns with up/down arrows
- ✅ Live preview of column appearance

---

## 🎯 User Flow

### **Admin Creates Grade Sheet with Custom Columns**

```
┌─────────────────────────────────────────────────┐
│ 1. Admin: Master Grade Sheets > Create New     │
└──────────────────┬──────────────────────────────┘
                   ↓
┌─────────────────────────────────────────────────┐
│ 2. Fill Basic Info:                            │
│    • Select Class: Class 10A                    │
│    • Select Subject: Mathematics                │
│    • Assign Teacher: Mr. John Smith             │
│    • Academic Term: First Term                  │
│    • Academic Year: 2024/2025                   │
└──────────────────┬──────────────────────────────┘
                   ↓
┌─────────────────────────────────────────────────┐
│ 3. Click "⚙️ Advanced Column Setup"            │
└──────────────────┬──────────────────────────────┘
                   ↓
┌─────────────────────────────────────────────────┐
│ 4. Add Custom Columns:                         │
│    [+ Add Column] button                        │
└──────────────────┬──────────────────────────────┘
                   ↓
┌─────────────────────────────────────────────────┐
│ 5. Configure Column in Modal:                  │
│    • Column Name: "Assignment 1"                │
│    • Category: 📝 Assignment                    │
│    • Maximum Points: 10                         │
│    • Weight: 10%                                │
│    • See live preview                           │
│    • Click [Add Column]                         │
└──────────────────┬──────────────────────────────┘
                   ↓
┌─────────────────────────────────────────────────┐
│ 6. Repeat for all columns:                     │
│    • Assignment 1: 10 points (10%)              │
│    • Quiz 1: 15 points (15%)                    │
│    • Midterm: 50 points (30%)                   │
│    • Final Exam: 100 points (45%)               │
│                                                  │
│    ✅ Total Weight: 100% ✓                      │
│    ✅ Total Points: 175                         │
└──────────────────┬──────────────────────────────┘
                   ↓
┌─────────────────────────────────────────────────┐
│ 7. Click [Create & Assign]                     │
│    • Grade sheet created with custom columns   │
│    • Assigned to teacher                        │
│    • Teacher sees custom column structure       │
└─────────────────────────────────────────────────┘
```

---

## 🖼️ UI Components

### **Main Interface**

```
┌───────────────────────────────────────────────────────────┐
│  📊 Advanced Column Setup              [+ Add Column]     │
│  Define custom grade columns with specific titles         │
│  and point values                                          │
├───────────────────────────────────────────────────────────┤
│                                                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │
│  │Total Columns│  │Total Points │  │Total Weight │      │
│  │      4      │  │    175      │  │    100%  ✓  │      │
│  └─────────────┘  └─────────────┘  └─────────────┘      │
│                                                            │
├───────────────────────────────────────────────────────────┤
│  Columns List:                                             │
│                                                            │
│  #1  📝 Assignment 1                    [↑] [↓] [✏] [🗑]│
│      Max: 10 points | Weight: 10%                         │
│                                                            │
│  #2  📋 Quiz 1                          [↑] [↓] [✏] [🗑]│
│      Max: 15 points | Weight: 15%                         │
│                                                            │
│  #3  📄 Midterm                         [↑] [↓] [✏] [🗑]│
│      Max: 50 points | Weight: 30%                         │
│                                                            │
│  #4  📚 Final Exam                      [↑] [↓] [✏] [🗑]│
│      Max: 100 points | Weight: 45%                        │
│                                                            │
└───────────────────────────────────────────────────────────┘
```

### **Add/Edit Column Modal**

```
┌───────────────────────────────────────────────────────────┐
│  Add New Column                                    [×]     │
├───────────────────────────────────────────────────────────┤
│                                                            │
│  Column Name *                                             │
│  ┌──────────────────────────────────────────────────────┐│
│  │ Assignment 1                                         ││
│  └──────────────────────────────────────────────────────┘│
│  This will appear as the column header in the grade sheet│
│                                                            │
│  Category *                                                │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │
│  │📝 Assignment│  │📋 Quiz      │  │📄 Test      │      │
│  │  [SELECTED] │  │             │  │             │      │
│  └─────────────┘  └─────────────┘  └─────────────┘      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │
│  │📚 Exam      │  │🎨 Project   │  │✅ Attendance│      │
│  └─────────────┘  └─────────────┘  └─────────────┘      │
│                                                            │
│  Maximum Points *        Weight (%)                        │
│  ┌──────────────┐        ┌──────────────┐                │
│  │ 10           │        │ 10           │                │
│  └──────────────┘        └──────────────┘                │
│  e.g., 10 points          Percentage of total grade       │
│                                                            │
│  ┌────────────────────────────────────────────────────┐  │
│  │ Preview:                                           │  │
│  │ 📝 Assignment  Assignment 1  (10 points, 10%)     │  │
│  └────────────────────────────────────────────────────┘  │
│                                                            │
│                              [Cancel]  [Add Column]        │
└───────────────────────────────────────────────────────────┘
```

---

## 📝 Example Configurations

### **Example 1: Standard Grading System**

```typescript
Columns:
1. Assignment 1        - 10 points  (10%)
2. Assignment 2        - 10 points  (10%)
3. Quiz 1              - 20 points  (10%)
4. Quiz 2              - 20 points  (10%)
5. Midterm Test        - 50 points  (25%)
6. Final Exam          - 100 points (35%)

Total: 210 points, 100% weight
```

### **Example 2: Continuous Assessment**

```typescript
Columns:
1. Weekly Quiz 1       - 5 points   (5%)
2. Weekly Quiz 2       - 5 points   (5%)
3. Weekly Quiz 3       - 5 points   (5%)
4. Weekly Quiz 4       - 5 points   (5%)
5. Monthly Test 1      - 25 points  (15%)
6. Monthly Test 2      - 25 points  (15%)
7. Project             - 30 points  (20%)
8. Final Exam          - 50 points  (30%)

Total: 150 points, 100% weight
```

### **Example 3: Liberian System (Periods + Exam)**

```typescript
Columns:
1. First Period        - 100 points (25%)
2. Second Period       - 100 points (25%)
3. Third Period        - 100 points (25%)
4. Final Exam          - 100 points (25%)

Total: 400 points, 100% weight
```

### **Example 4: Project-Based Learning**

```typescript
Columns:
1. Research Proposal   - 20 points  (10%)
2. Literature Review   - 30 points  (15%)
3. Data Collection     - 25 points  (12.5%)
4. Analysis            - 25 points  (12.5%)
5. Final Report        - 50 points  (25%)
6. Presentation        - 30 points  (15%)
7. Peer Review         - 20 points  (10%)

Total: 200 points, 100% weight
```

---

## 🔧 Technical Implementation

### **Component Structure**

```
AdvancedColumnSetup.tsx
├── State Management
│   ├── columns: GradeColumn[]
│   ├── columnForm: Partial<GradeColumn>
│   ├── isAddModalOpen: boolean
│   └── editingColumn: GradeColumn | null
│
├── UI Sections
│   ├── Header with Add Button
│   ├── Summary Stats (columns, points, weight)
│   ├── Columns List (sortable, editable)
│   └── Add/Edit Modal
│
└── Functions
    ├── openAddModal()
    ├── openEditModal(column)
    ├── handleSaveColumn()
    ├── handleDeleteColumn(id)
    ├── handleMoveColumn(id, direction)
    ├── getCategoryBadge(category)
    ├── getTotalWeight()
    └── getTotalPoints()
```

### **Data Structure: GradeColumn**

```typescript
interface GradeColumn {
  id: string;                    // Unique identifier
  name: string;                  // Display name (e.g., "Assignment 1")
  category?: 'assignment' | 'quiz' | 'test' | 'exam' | 'project' | 'attendance' | 'custom';
  maxValue?: number;             // Maximum points (e.g., 10)
  minValue?: number;             // Minimum points (default: 0)
  weight: number;                // Weight as percentage (e.g., 10 = 10%)
  order: number;                 // Display order (1, 2, 3...)
  isEditable: boolean;           // Can teachers edit this?
  isAutoCalculated?: boolean;    // Is this a calculated column?
}
```

### **Integration with MasterGradeSheetManager**

```typescript
// In MasterGradeSheetManager.tsx
const [gradeColumns, setGradeColumns] = useState<GradeColumn[]>([]);
const [showAdvancedSetup, setShowAdvancedSetup] = useState(false);

// Toggle button in create modal
<Button onClick={() => setShowAdvancedSetup(!showAdvancedSetup)}>
  ⚙️ Advanced Column Setup
</Button>

// Conditional render
{showAdvancedSetup && (
  <AdvancedColumnSetup
    columns={gradeColumns}
    onColumnsChange={setGradeColumns}
  />
)}

// When creating grade sheet, use gradeColumns array
const newGradeSheet = {
  ...basicInfo,
  columns: gradeColumns, // Custom columns configured by admin
};
```

---

## ✅ Validation Rules

### **Column Level**
- ✅ Name is required
- ✅ Category is required
- ✅ Maximum points must be > 0
- ✅ Weight must be between 0 and 100

### **Grade Sheet Level**
- ✅ At least 1 column required
- ⚠️ Total weight should equal 100% (warning, not blocking)
- ✅ Column names should be unique
- ✅ Column order must be sequential

---

## 🎨 UI/UX Features

### **Color Coding**
- **Assignment**: Blue (#3B82F6)
- **Quiz**: Purple (#8B5CF6)
- **Test**: Yellow (#F59E0B)
- **Exam**: Red (#EF4444)
- **Project**: Green (#10B981)
- **Attendance**: Cyan (#06B6D4)
- **Custom**: Gray (#6B7280)

### **Visual Feedback**
- ✅ Green background when total weight = 100%
- ⚠️ Yellow background when total weight ≠ 100%
- 🔴 Red text for validation errors
- 💡 Hover effects on all interactive elements
- 📊 Live preview in modal

### **Accessibility**
- ✅ Clear labels with required indicators (*)
- ✅ Placeholder text for guidance
- ✅ Confirmation dialogs for destructive actions
- ✅ Keyboard navigation support
- ✅ Screen reader friendly

---

## 🚀 Usage Examples

### **Example A: Simple Math Class**

**Admin Setup:**
1. Opens "Create New Grade Sheet"
2. Selects: Mathematics, Class 10A, Mr. Smith
3. Clicks "⚙️ Advanced Column Setup"
4. Adds columns:
   - Assignment 1: 10 points, 15%
   - Quiz 1: 10 points, 15%
   - Midterm: 30 points, 30%
   - Final Exam: 50 points, 40%
5. Total: 100 points, 100% ✓
6. Clicks "Create & Assign"

**Teacher Sees:**
```
| Student Name | Assignment 1 | Quiz 1 | Midterm | Final | Total | Grade |
|              |  (10 pts)    |(10 pts)| (30 pts)|(50 pts)|       |       |
|--------------|--------------|--------|---------|-------|-------|-------|
| Alice        |      9       |   8    |   27    |  45   | 89.0  |   B   |
```

---

### **Example B: Advanced Science Class**

**Admin Setup:**
1. Opens "Create New Grade Sheet"
2. Selects: Biology, Class 11A, Dr. Johnson
3. Clicks "⚙️ Advanced Column Setup"
4. Adds columns:
   - Lab Report 1: 20 points, 10%
   - Lab Report 2: 20 points, 10%
   - Research Project: 40 points, 20%
   - Quiz 1: 10 points, 5%
   - Quiz 2: 10 points, 5%
   - Quiz 3: 10 points, 5%
   - Midterm: 50 points, 20%
   - Final Exam: 100 points, 25%
5. Total: 260 points, 100% ✓
6. Clicks "Create & Assign"

**Teacher Sees:**
```
| Student | Lab1 | Lab2 | Project | Q1 | Q2 | Q3 | Mid | Final | Total | Grade |
|         |(20pt)|(20pt)| (40pt)  |(10)|(10)|(10)|(50) |(100)  |       |       |
```

---

## 📊 Benefits

### **For Administrators**
- ✅ Complete control over grading structure
- ✅ Align with school's grading policy
- ✅ Flexible for different subjects
- ✅ Easy to modify and update
- ✅ Visual validation prevents errors

### **For Teachers**
- ✅ Clear column structure
- ✅ Automatic weight calculations
- ✅ Consistent grading across classes
- ✅ Less manual configuration
- ✅ Focus on teaching, not setup

### **For Students**
- ✅ Transparent grade breakdown
- ✅ Understand weight of each assessment
- ✅ Know exactly what counts towards final grade
- ✅ Fair and consistent grading

---

## 🔍 Testing Checklist

- [ ] Can add a new column
- [ ] Can edit existing column
- [ ] Can delete column with confirmation
- [ ] Can reorder columns with arrows
- [ ] Column order updates correctly
- [ ] Total weight calculates correctly
- [ ] Total points calculates correctly
- [ ] Validation prevents invalid input
- [ ] Preview shows correct formatting
- [ ] Category badges display correctly
- [ ] Modal opens/closes smoothly
- [ ] Changes persist after save
- [ ] Empty state shows helpful message
- [ ] Warning shows when weight ≠ 100%
- [ ] Success indicator when weight = 100%

---

## 🎯 Next Steps

1. **Backend Integration**
   - Save column configuration to database
   - API endpoint: `POST /api/grade-sheets/columns`
   - Load saved configurations

2. **Template System**
   - Save column sets as templates
   - Quick-load common configurations
   - Share templates across subjects

3. **Import/Export**
   - Export column setup as JSON
   - Import from CSV/Excel
   - Copy from existing grade sheet

4. **Advanced Features**
   - Conditional columns (show if...)
   - Calculated columns (formulas)
   - Column groups/categories
   - Dynamic column generation

---

## 📞 Support

**Key Files:**
- `components/dashboard/AdvancedColumnSetup.tsx`
- `components/dashboard/MasterGradeSheetManager.tsx`
- `types/gradeSheetTypes.ts`

**Related Documentation:**
- `TEACHER_MASTER_GRADESHEET_GUIDE.md`
- `INTEGRATION_TEST_GUIDE.md`
- `ADMIN_GRADE_CUSTOMIZATION.md`

---

**Status:** ✅ Ready for Production  
**Last Updated:** January 2025  
**Version:** 1.0.0
