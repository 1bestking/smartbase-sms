# 📊 Template-Based Grade Entry System

## Overview

The Gradebook now displays the **exact SVG template** created by the admin, allowing teachers to enter grades in a structured, visual format that preserves the template's design.

---

## How It Works

### 1. **Template Assignment (Templates Tab)**

**Teacher Actions:**
1. Go to **Templates** tab
2. Click **"Assign"** on a template
3. Select **Class** and **Subject**
4. Click **"Assign Template"**

**What Happens:**
- Template assignment saved to `teacherTemplateAssignments` collection
- Teacher instructed to go to Gradebook

---

### 2. **Grade Entry (Gradebook Tab)**

**Teacher Actions:**
1. Go to **Gradebook** tab
2. Select **Class** from dropdown
3. Select **Subject** from dropdown
4. **Template automatically loads!** 🎉

**What's Displayed:**

#### A. Template Preview Section
- **Exact SVG rendering** of the admin's template
- Scaled to 50% for preview
- Shows all template elements (text, shapes, tables, images)
- **Read-only** - can't be edited

#### B. Student Grade Entry Section
- **One card per student**
- Student name and roll number
- Input fields for each grade component
- Fields match template's input elements
- Max score displayed for each field
- Running total calculated automatically

#### C. Summary Card
- Total students
- Total grade fields
- Students with complete grades
- Overall progress percentage

---

## Technical Architecture

### Components

#### **1. `TemplateGradeView.tsx`**
Main component that renders the grade entry interface.

**Props:**
```typescript
{
  template: {
    id: string;
    name: string;
    elements: CanvasElement[];  // SVG elements from template
  };
  students: Student[];
  gradeData: Record<string, Record<string, any>>;
  onGradeChange: (studentId, field, value) => void;
  readOnly?: boolean;
}
```

**Features:**
- Extracts input fields from template elements
- Renders template preview using `DraggableElement`
- Creates input forms for each student
- Calculates totals and progress
- Shows helpful error states

---

### Data Flow

```
1. Teacher assigns template → teacherTemplateAssignments
                                 ↓
2. Teacher selects class+subject in Gradebook
                                 ↓
3. Query teacherTemplateAssignments
                                 ↓
4. Fetch template from spreadsheetTemplates/{templateId}
                                 ↓
5. Load template.elements (CanvasElement[])
                                 ↓
6. TemplateGradeView renders:
   - SVG preview (DraggableElement for each element)
   - Input fields (extracted from elements)
   - Student cards with grade inputs
                                 ↓
7. Teacher enters grades → gradeData state
                                 ↓
8. Teacher clicks "Submit for Approval"
                                 ↓
9. Grades saved via gradeSubmissionService
```

---

## Template Structure

### Spreadsheet Template Document
```javascript
{
  id: "template_123",
  name: "Term 1 Assessment",
  schoolId: "school_001",
  elements: [  // SVG Canvas Elements
    {
      id: "text-1",
      type: "text",
      x: 100,
      y: 50,
      width: 200,
      height: 30,
      text: "Mathematics Assessment",
      fontSize: 18,
      fontWeight: "bold"
    },
    {
      id: "input-1",
      type: "input",  // ← Grade input field
      name: "test_score",
      text: "Test Score",
      maxScore: 100,
      x: 100,
      y: 150,
      width: 150,
      height: 40
    },
    {
      id: "input-2",
      type: "input",
      name: "homework",
      text: "Homework",
      maxScore: 20,
      x: 100,
      y: 200,
      width: 150,
      height: 40
    },
    // ... more elements
  ],
  createdBy: "admin_id",
  createdAt: timestamp,
  isActive: true,
  visibility: "visible"
}
```

### Template Assignment Document
```javascript
{
  teacherId: "teacher_id",
  schoolId: "school_001",
  templateId: "template_123",
  templateName: "Term 1 Assessment",
  classId: "class_10a",
  className: "Class 10-A",
  grade: 10,
  subject: "Mathematics",
  assignedAt: timestamp,
  isActive: true,
  assignedBy: "teacher_id"
}
```

### Grade Data Structure
```javascript
gradeData = {
  "student_1": {
    "test_score": "85",
    "homework": "18"
  },
  "student_2": {
    "test_score": "92",
    "homework": "20"
  }
}
```

---

## Input Field Detection

The system identifies grade input fields from template elements:

```typescript
const inputFields = template.elements.filter(
  el => el.type === 'input' || 
        (el.type === 'text' && el.name?.startsWith('input_'))
);
```

**Input Field Properties:**
- `type: 'input'` - Explicitly marked as input
- `name` - Field identifier (e.g., "test_score")
- `text` - Display label (e.g., "Test Score")
- `maxScore` - Maximum allowed value
- All standard SVG element properties (x, y, width, height, etc.)

---

## UI Features

### Template Preview
```tsx
<div style={{ transform: 'scale(0.5)' }}>
  {template.elements.map(el => (
    <DraggableElement
      element={el}
      readOnly={true}  // No interaction
    />
  ))}
</div>
```

### Student Grade Card
```tsx
<div className="student-card">
  <div className="student-header">
    <div className="avatar">{index}</div>
    <div>
      <h5>{student.firstName} {student.lastName}</h5>
      <p>Roll: {student.rollNumber}</p>
    </div>
  </div>
  
  <div className="grade-inputs">
    {inputFields.map(field => (
      <div>
        <label>
          {field.text}
          <span>(Max: {field.maxScore})</span>
        </label>
        <input
          type="number"
          min="0"
          max={field.maxScore}
          value={gradeData[student.id]?.[field.name]}
          onChange={(e) => onGradeChange(student.id, field.name, e.target.value)}
        />
      </div>
    ))}
  </div>
  
  <div className="total">
    Total: {calculateTotal(gradeData[student.id])}
  </div>
</div>
```

---

## Error States

### No Template Assigned
```
⚠️ No template assigned for Class 10-A - Mathematics.
Go to Templates tab to assign one.
```

### Template Not Found
```
❌ Assigned template not found
(Template may have been deleted by admin)
```

### No Input Fields
```
⚠️ This template doesn't have input fields for grades.
Ask your admin to add input fields to the template.
```

### No Students
```
📋 No students found in this class
```

---

## Benefits

### ✅ **Visual Consistency**
- Teachers see the exact template admin created
- No confusion about grade structure
- Brand consistency across school

### ✅ **Flexible Design**
- Admin controls template layout
- Can include school logo, headers, tables
- Multiple input fields per template
- Custom scoring schemes

### ✅ **User-Friendly**
- Preview shows what it will look like
- Clear labels from template
- Max scores displayed
- Running totals calculated

### ✅ **Type-Safe**
- TypeScript interfaces for all data
- Validated input fields
- Proper error handling

---

## Admin Template Creation

### Required Elements for Grade Entry

**For a template to support grade entry, it must have:**

1. **Input Elements**
   ```javascript
   {
     type: 'input',
     name: 'unique_field_name',  // Required
     text: 'Display Label',       // Shown to teacher
     maxScore: 100                // Optional, defaults to 100
   }
   ```

2. **OR Text Elements with Special Naming**
   ```javascript
   {
     type: 'text',
     name: 'input_field_name',  // Must start with 'input_'
     text: 'Field Label',
     maxScore: 50
   }
   ```

### Example: Creating a Math Template

```javascript
// Admin creates template with:
1. Header: "Mathematics - Term 1 Exam"
2. Student info placeholders
3. Input fields:
   - Test Score (max: 80)
   - Quiz Average (max: 10)
   - Homework (max: 10)
4. Total calculation area
5. Teacher signature box
6. School logo
```

---

## Submission Flow

```
Teacher enters grades
       ↓
Click "Submit for Approval"
       ↓
Validate: at least some grades entered
       ↓
gradeSubmissionService.submitGrades({
  teacherId,
  schoolId,
  classId,
  subject,
  templateId,
  templateName,
  studentGrades: [
    { studentId, studentName, grades: {...} }
  ]
})
       ↓
Saved to: gradeSubmissions collection
       ↓
Status: "Pending approval"
       ↓
Toast: "Grades submitted for admin approval!"
```

---

## Testing Checklist

### ✅ Template Assignment
- [ ] Assign template from Templates tab
- [ ] See success message
- [ ] Verify saved to `teacherTemplateAssignments`

### ✅ Template Loading
- [ ] Select class in Gradebook
- [ ] Select subject
- [ ] Template loads automatically
- [ ] SVG preview renders correctly
- [ ] All elements visible

### ✅ Grade Entry
- [ ] See all students in class
- [ ] Input fields match template
- [ ] Can enter grades
- [ ] Max score validation works
- [ ] Totals calculate correctly

### ✅ Progress Tracking
- [ ] Summary shows correct counts
- [ ] Progress percentage updates
- [ ] Completed students tracked

### ✅ Submission
- [ ] Click "Submit for Approval"
- [ ] Success toast appears
- [ ] Status updates to "Pending approval"
- [ ] Grades saved to Firestore

---

## File Structure

```
components/
  dashboard/
    TemplateGradeView.tsx          ← New component
    EnhancedGradebook.tsx          ← Updated to use TemplateGradeView
    SimpleTemplateAssignModal.tsx  ← Assignment modal
    academics/
      DraggableElement.tsx         ← Renders SVG elements
      Canvas.tsx                   ← SVG canvas
```

---

## Summary

🎨 **Templates are displayed exactly as designed**  
📝 **Teachers enter grades in structured format**  
🔄 **Two-step workflow: Assign → Enter Grades**  
✅ **Visual preview + input forms**  
📊 **Progress tracking and validation**  
🚀 **Ready for production!**

**Result:** Teachers can now see and use the exact templates created by admins, with grade entry that matches the template's structure! 🎉
