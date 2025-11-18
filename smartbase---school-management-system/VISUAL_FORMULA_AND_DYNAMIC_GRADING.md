# 🧮 Visual Formula Builder & Dynamic Grade Sheet System

## Overview
A powerful system that gives administrators **complete control** over how grades are calculated and how Master Grade Sheets are structured. Build complex formulas visually without writing code, and create custom grade sheet columns tailored to your school's needs.

---

## 🎯 What's New

### 1. **Visual Formula Builder**
Build complex grading formulas step-by-step with a visual interface. No coding required!

**Your Example:** `((P1+P2+P3)/2 + Exam)/2`
- **Step 1:** Add Period 1 + Period 2 + Period 3
- **Step 2:** Divide result by 2
- **Step 3:** Add Exam
- **Step 4:** Divide result by 2

### 2. **Dynamic Master Grade Sheet Structure**
Create custom column layouts with full control over:
- Column names (Quiz 1, Assignment 1, Midterm, etc.)
- Column types (quiz, assignment, test, exam, project, participation)
- Max scores (different for each column)
- Column order (drag to rearrange)
- Categories (group related columns)

---

## 📁 New Files

```
components/dashboard/
├── VisualFormulaBuilder.tsx               # Visual formula constructor
└── MasterGradeSheetStructureBuilder.tsx   # Dynamic column builder

types.ts                                    # Updated with new types
```

---

## 🔧 New Types

### `VisualFormula`
```typescript
interface VisualFormula {
  steps: FormulaStep[];
  description: string;
}
```

### `FormulaStep`
```typescript
interface FormulaStep {
  id: string;
  type: 'group' | 'operation' | 'component';
  operation?: 'add' | 'subtract' | 'multiply' | 'divide' | 'average';
  components?: string[]; // Column IDs to group
  value?: number; // For operations (e.g., divide by 2)
  description?: string;
}
```

### `MasterGradeSheetStructure`
```typescript
interface MasterGradeSheetStructure {
  id: string;
  name: string;
  description: string;
  columns: GradeColumn[];
  calculationFormula: VisualFormula;
  createdBy: string;
  createdAt: string;
  isActive: boolean;
}
```

### `GradeColumn`
```typescript
interface GradeColumn {
  id: string;
  name: string; // "Quiz 1", "Assignment 1", etc.
  type: 'quiz' | 'assignment' | 'test' | 'exam' | 'project' | 'participation' | 'custom';
  maxScore: number;
  weight?: number;
  order: number;
  isRequired: boolean;
  category?: string; // Group columns
}
```

---

## 🚀 How to Use

### Part 1: Create Master Grade Sheet Structure

#### Step 1: Access the Builder
```
Admin Dashboard → Master Grade Sheet Structure Builder
```

#### Step 2: Choose a Template (or start from scratch)
- **Standard**: 6 columns (2 quizzes, 2 assignments, 1 test, 1 exam)
- **Simple**: 4 columns (3 periods + 1 exam)
- **Continuous Assessment**: 8 columns (4 quizzes, 2 assignments, 1 project, 1 participation)

#### Step 3: Add/Edit Columns
For each column, specify:
- **Name**: Quiz 1, Assignment 1, Midterm Exam, etc.
- **Type**: Quiz, Assignment, Test, Exam, Project, Participation, Custom
- **Max Score**: Can be different per column (Quiz=20, Exam=100)
- **Category**: Optional grouping (e.g., "Quizzes", "Exams")
- **Required**: Must teachers fill this before submitting?

**Example Columns:**
```
1. Quiz 1 (Quiz, Max: 20, Required)
2. Quiz 2 (Quiz, Max: 20, Required)
3. Assignment 1 (Assignment, Max: 30, Required)
4. Assignment 2 (Assignment, Max: 30, Required)
5. Midterm Test (Test, Max: 50, Required)
6. Final Exam (Exam, Max: 100, Required)
```

#### Step 4: Reorder Columns
Use the ↑↓ buttons to arrange columns as they should appear on the grade sheet.

---

### Part 2: Build the Calculation Formula

#### Step 5: Click "Configure Formula"
Opens the Visual Formula Builder with your columns loaded.

#### Step 6: Add Formula Steps

**Example 1: Your Formula - `((P1+P2+P3)/2 + Exam)/2`**

1. **Add Step:**
   - Type: Group Columns
   - Operation: Add
   - Select: Period 1, Period 2, Period 3
   - Description: "Add all period scores"

2. **Add Step:**
   - Type: Apply Operation
   - Operation: Divide
   - Value: 2
   - Description: "Divide by 2"

3. **Add Step:**
   - Type: Group Columns
   - Operation: Add
   - Select: Final Exam
   - Description: "Add exam score"

4. **Add Step:**
   - Type: Apply Operation
   - Operation: Divide
   - Value: 2
   - Description: "Divide by 2 for final average"

**Preview Shows:** `(((Period 1 + Period 2 + Period 3) ÷ 2) + Final Exam) ÷ 2`

#### Step 7: Save Formula
Click "Save Formula" to apply it to your structure.

#### Step 8: Save Structure
Back in the structure builder, click "Save Structure" to finalize.

---

## 📊 Formula Examples

### Example 1: Simple Average
**Formula:** Average all columns equally

**Steps:**
1. Type: Group Columns
2. Operation: Average
3. Select: All columns

**Result:** `(Q1 + Q2 + A1 + A2 + Test + Exam) ÷ 6`

---

### Example 2: Your School's Method
**Formula:** `((P1+P2+P3)/2 + Exam)/2`

**Steps:**
1. Add P1, P2, P3
2. Divide by 2
3. Add Exam
4. Divide by 2

**Result:** `(((80+85+90) ÷ 2) + 95) ÷ 2 = (127.5 + 95) ÷ 2 = 111.25 ÷ 2 = 55.625`

---

### Example 3: Weighted Categories
**Formula:** Quizzes 20%, Assignments 30%, Exam 50%

**Steps:**
1. Add all quizzes → Divide by quiz count
2. Multiply by 0.2
3. Add all assignments → Divide by assignment count
4. Multiply by 0.3
5. Add exam
6. Multiply by 0.5
7. Add all results together

---

### Example 4: Drop Lowest Quiz
**Note:** Currently not supported. Coming in future version.

---

## 🎨 Master Grade Sheet Preview

With your structure defined, the grade sheet will look like:

| Student Name | Student ID | Quiz 1 (20) | Quiz 2 (20) | Assignment 1 (30) | Assignment 2 (30) | Midterm (50) | Final Exam (100) | **Final Grade** | Remarks |
|--------------|------------|-------------|-------------|-------------------|-------------------|--------------|------------------|-----------------|---------|
| Alice Johnson | STU-001 | 18 | 19 | 28 | 27 | 45 | 92 | **85.3** | Excellent |
| Bob Smith | STU-002 | 15 | 16 | 25 | 24 | 40 | 78 | **72.1** | Good |

**Formula Applied:** Based on your visual formula configuration

---

## 💡 Use Cases

### Use Case 1: Traditional School
**Needs:**
- 3 periods + 1 exam
- Periods averaged, then combined with exam

**Structure:**
```
Columns:
- Period 1 (Test, Max: 100)
- Period 2 (Test, Max: 100)
- Period 3 (Test, Max: 100)
- Final Exam (Exam, Max: 100)

Formula:
Step 1: Add P1, P2, P3
Step 2: Divide by 2
Step 3: Add Exam
Step 4: Divide by 2

Result: ((P1+P2+P3)/2 + Exam)/2
```

---

### Use Case 2: Continuous Assessment School
**Needs:**
- Multiple quizzes (10 points each)
- Assignments (20 points each)
- One project (40 points)

**Structure:**
```
Columns:
- Quiz 1-4 (Quiz, Max: 10 each)
- Assignment 1-2 (Assignment, Max: 20 each)
- Project (Project, Max: 40)

Formula:
Step 1: Average all quizzes
Step 2: Multiply by 0.2 (20% weight)
Step 3: Average all assignments
Step 4: Multiply by 0.4 (40% weight)
Step 5: Take project score
Step 6: Multiply by 0.4 (40% weight)
Step 7: Add all results

Result: (Quiz Avg × 0.2) + (Assignment Avg × 0.4) + (Project × 0.4)
```

---

### Use Case 3: IB-Style School
**Needs:**
- Internal Assessment (30%)
- External Exam (70%)

**Structure:**
```
Columns:
- IA Component 1 (Custom, Max: 25)
- IA Component 2 (Custom, Max: 25)
- IA Component 3 (Custom, Max: 50)
- External Exam (Exam, Max: 100)

Formula:
Step 1: Add IA components
Step 2: Multiply by 0.3
Step 3: Take exam score
Step 4: Multiply by 0.7
Step 5: Add results

Result: (IA Total × 0.3) + (Exam × 0.7)
```

---

## 🔐 Features

### Visual Formula Builder
✅ **Step-by-step construction** - Build formulas visually  
✅ **Real-time preview** - See formula as you build  
✅ **Quick presets** - Start with common formulas  
✅ **Drag to reorder** - Change step order easily  
✅ **Auto-validation** - Ensures formula is valid  
✅ **Human-readable** - Shows formula in plain language  

### Master Grade Sheet Structure
✅ **Unlimited columns** - Add as many as you need  
✅ **Custom column types** - 7 types + custom  
✅ **Flexible max scores** - Different per column  
✅ **Category grouping** - Organize related columns  
✅ **Required/Optional** - Mark columns as required  
✅ **Drag to reorder** - Arrange columns visually  
✅ **Preview mode** - See grade sheet before saving  
✅ **Template library** - Quick start presets  

---

## 📝 Integration with Existing System

### When Teachers Fill Grades
1. Admin creates structure with VisualFormulaBuilder
2. Teachers see dynamic columns in Master Grade Sheet
3. Teachers enter scores for each column
4. System auto-calculates final grade using visual formula
5. Teachers submit for admin approval

### When Publishing to Students
1. Admin approves master grade sheet
2. System applies visual formula to calculate final grades
3. Grade sheet PDF generated with custom columns
4. Published to students and parents

---

## 🎯 Quick Reference

### Formula Step Types
| Type | Description | Example |
|------|-------------|---------|
| **Group Columns** | Combine multiple columns | Add Quiz 1 + Quiz 2 + Quiz 3 |
| **Apply Operation** | Math operation on result | Divide result by 2 |

### Operations
| Operation | Symbol | Description |
|-----------|--------|-------------|
| Add | + | Add to previous result |
| Subtract | - | Subtract from previous result |
| Multiply | × | Multiply previous result |
| Divide | ÷ | Divide previous result |
| Average | Avg | Average selected columns |

### Column Types
| Type | Description | Typical Use |
|------|-------------|-------------|
| **Quiz** | Short assessments | Weekly quizzes |
| **Assignment** | Homework/projects | Assignments |
| **Test** | Major assessments | Midterms, unit tests |
| **Exam** | Final exams | End-of-term exams |
| **Project** | Long-term work | Research projects |
| **Participation** | Class participation | Engagement scores |
| **Custom** | Anything else | Lab work, presentations |

---

## ✅ Best Practices

### For Formulas
1. **Test with sample data** - Preview before saving
2. **Use clear descriptions** - Help others understand
3. **Start with presets** - Modify rather than build from scratch
4. **Validate logic** - Ensure weights add to 100% if using percentages
5. **Document complex formulas** - Add notes for future reference

### For Structures
1. **Logical ordering** - Arrange columns chronologically
2. **Consistent naming** - Use clear, descriptive names
3. **Appropriate max scores** - Match assessment importance
4. **Use categories** - Group similar columns
5. **Mark required columns** - Ensure data completeness
6. **Preview before saving** - Check layout

---

## 🆘 Troubleshooting

### Issue: Formula preview shows unexpected result
**Solution:** Check step order. Steps execute sequentially. Use ↑↓ to reorder.

### Issue: Can't add column to formula
**Solution:** Save structure first, then open formula builder. Columns must exist before using in formula.

### Issue: Final grade doesn't match expected
**Solution:** Verify each step in formula. Test with known values to debug.

### Issue: Too many columns don't fit on grade sheet
**Solution:** Consider using landscape orientation or reducing column count.

### Issue: Teachers confused about column order
**Solution:** Use categories and descriptive names. Consider adding a legend.

---

## 🔮 Future Enhancements

- [ ] **Conditional formulas** - Different calculations based on conditions
- [ ] **Drop lowest/highest** - Automatic outlier removal
- [ ] **Bonus points** - Extra credit handling
- [ ] **Grade curves** - Statistical adjustments
- [ ] **Import/Export** - Share structures between schools
- [ ] **Version control** - Track structure changes
- [ ] **What-if calculator** - Test scores before final submission

---

## 📞 Support

Need help?
1. Check this documentation
2. Use quick start templates
3. Test in preview mode
4. Contact IT administrator

---

## 🏆 Summary

### What You Can Now Do:

✅ **Visual Formula Building**
- Construct complex formulas without code
- Example: `((P1+P2+P3)/2 + Exam)/2` - just 4 visual steps!
- Real-time preview
- Step reordering

✅ **Dynamic Grade Sheets**
- Custom columns (quizzes, assignments, tests, exams, projects)
- Flexible max scores
- Category grouping
- Column reordering
- Required/optional flags

✅ **Complete Control**
- Your grading system, your way
- No limitations on complexity
- Adapt to any school's needs

**Your formula example is now easily achievable!** 🎉

---

**Built for:** School Management System  
**Version:** 1.0  
**Last Updated:** 2024
