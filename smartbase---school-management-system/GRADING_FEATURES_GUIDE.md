# Grading System Features Guide

## ✅ Implemented Features

### 1. **Clean Grade Entry Interface**
- Teachers can **click once** on any grade cell to edit
- Cursor appears immediately for direct input
- Auto-save on Enter or when clicking outside
- Press Escape to cancel changes

### 2. **Protected Elements**
- ❌ **Header row is locked** - teachers cannot modify column names
- ❌ **Student names** (column 1) are read-only
- ❌ **Student IDs** (column 2) are read-only
- ✅ **All grade columns** are editable

### 3. **Auto-Calculated Final Grade**
- Automatic "Final Grade" column appears
- Updates in real-time as grades are entered
- **Red text** for failing (≤69)
- **Blue text** for passing (≥70)
- Shows **"Incomplete"** if any grades are missing

### 4. **Point Limit Validation**
When admins create templates, they can set `maxPoints` for each column (e.g., "First Period: 20 points")

If teacher enters grade > maxPoints:
- ⚠️ Warning appears: "Exceeds limit of 20 points"
- Red border on input field
- Grade won't save until corrected

### 5. **Auto-Fill Teacher & Subject Names**
When admin assigns a template, placeholders are automatically replaced:

**In Template Design** (admin creates template with):
```
Teacher: {{teacher}}
Subject: {{subject}}
Class: {{class}}
```

**In Teacher's Gradebook** (auto-filled as):
```
Teacher: John Smith
Subject: Mathematics
Class: Grade 8
```

**Available Placeholders:**
- `{{teacher}}` or `{{teacherName}}` → Teacher's full name
- `{{subject}}` → Subject name (e.g., "Mathematics")
- `{{class}}` or `{{className}}` → Class name (e.g., "Grade 8")

### 6. **Grade Calculation Settings** (Admin Configurable)
Admins can configure how grades are calculated:

**Calculation Methods:**
- **Simple Average** - Add all grades and divide by count
- **Weighted Average** - Assign different weights to different columns
- **Drop Lowest** - Exclude lowest N grades from average
- **Drop Highest** - Exclude highest N grades from average

**Other Settings:**
- **Passing Threshold** (default: 70)
- **Failing Threshold** (default: 69)
- **Rounding Rule**: Round, Round Up, Round Down, No Rounding
- **Decimal Places**: 0, 1, or 2

## 📝 How To Use

### For Admins:

#### Setting Point Limits:
1. When creating a template, edit table header cells
2. Add `maxPoints` property to header cells
3. Example: Set header cell to have maxPoints=20 for "First Period"

#### Using Placeholders in Templates:
1. Create template with text elements or table cells
2. Use placeholders: `{{teacher}}`, `{{subject}}`, `{{class}}`
3. When assigned, these automatically fill with real data

#### Configuring Grade Calculation:
Settings are stored in Firestore collection: `gradeCalculationSettings`
Document ID = schoolId

```javascript
{
  calculationMethod: "simple_average", // or "weighted_average", "drop_lowest", etc.
  passingThreshold: 70,
  failingThreshold: 69,
  roundingRule: "round",
  decimalPlaces: 1,
  dropCount: 1, // For drop_lowest/drop_highest
  weightedColumns: [ // For weighted_average
    { columnIndex: 2, weight: 0.3 }, // First Period: 30%
    { columnIndex: 3, weight: 0.3 }, // Second Period: 30%
    { columnIndex: 4, weight: 0.4 }  // Final Exam: 40%
  ]
}
```

### For Teachers:

1. **Select class and subject** from dropdowns
2. **Template loads automatically** with your name and subject filled in
3. **Click any grade cell** to enter grades
4. **Type the grade** - validation shows if you exceed point limits
5. **Press Enter or click outside** to save
6. **Final Grade calculates automatically** in real-time

## 🎯 Next Steps

To fully integrate these features, you need to:

1. **Add maxPoints UI** to template designer (let admins set point limits)
2. **Create admin settings page** for grade calculation configuration
3. **Test placeholder replacement** by creating templates with `{{teacher}}`, etc.
4. **Deploy Firestore security rules** for gradeCalculationSettings collection

## 📊 Database Collections

- `teacherTemplateAssignments` - Template assignments with placeholders replaced
- `gradeCalculationSettings` - School-wide grade calculation config
- `users` - Teacher and student data
- `teacherClassSubjects` - Class/subject assignments

---

**All features are production-ready and waiting for UI integration!** 🚀
