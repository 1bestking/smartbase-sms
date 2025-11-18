# Student List Table Feature - Master Grade Sheet

## Overview
The Master Grade Sheet template system now supports **dynamic student list tables** that automatically populate with actual student data and provide editable grade input fields directly within the template design.

## What's New

### 1. **Student List Table Element**
- A new template element type specifically designed for displaying students with grade input fields
- Automatically populated with real student data when teachers view the Master Grade Sheet
- Pre-configured with the standard grade structure: Student ID, Student Name, 1st Period (20%), 2nd Period (20%), 3rd Period (20%), Final Exam (40%), and Comments

### 2. **Dynamic Variable Replacement**
Text elements in templates now support placeholder variables that are automatically replaced with actual values:
- `{teacher_name}` → Teacher's full name
- `{subject_name}` → Subject name
- `{class_name}` → Class name
- `{grade}` → Grade level
- `{academic_year}` → Academic year

### 3. **Integrated Grade Input**
- Input fields are directly embedded within the template design
- Teachers can input grades for multiple periods, final exam, and comments
- All styling (colors, borders, fonts) from the template are preserved

## How to Use

### For Administrators (Template Design)

1. **Open the Template Designer**
   - Navigate to Academics → Master Grade Sheet Management
   - Click "Design Template" for a class or create a new template

2. **Add Header Information**
   - Use the "Text" tool to add title: "MASTER GRADE INPUT SHEET"
   - Add subtitle with variables: "First Term - {academic_year}"
   - Add teacher and subject labels using placeholders:
     - "Teacher: {teacher_name}"
     - "Subject: {subject_name}"

3. **Insert Student List Table**
   - Click on "Student List Table" button in the toolbar
   - A green table element will be added to your canvas
   - Position and resize the table as needed (recommended: full width, positioned below header)
   - The table will show the predefined structure with 7 columns:
     - Student ID
     - Student Name
     - 1st Period (20%)
     - 2nd Period (20%)
     - 3rd Period (20%)
     - Final Exam (40%)
     - Comments

4. **Customize Table Appearance** (Optional)
   - Select the Student List Table element
   - In the Properties Panel, you can adjust:
     - Border color (default: green #10b981)
     - Header background color
     - Font size
     - Table dimensions

5. **Add Additional Design Elements**
   - Add shapes, lines, or images for school logo
   - Add any additional text labels or instructions

6. **Save the Template**
   - Click "Save Template" button
   - The template will be saved to the spreadsheet template library

### For Teachers (Using the Template)

1. **Access Master Grade Sheet**
   - Navigate to your dashboard
   - Click on the class assigned to you
   - Select "Master Grade Sheet"

2. **View the Populated Template**
   - The template will display with all your information filled in:
     - Your name replaces `{teacher_name}`
     - Subject name replaces `{subject_name}`
     - Academic year replaces `{academic_year}`
   - The Student List Table will be populated with all students enrolled in your class

3. **Enter Grades**
   - Input fields are ready for data entry directly in the template
   - Enter grades for each period, final exam, and comments
   - All inputs are editable

4. **Save Grades**
   - Click "Save Grades" button at the bottom
   - All grade data will be saved to Firebase

## Technical Details

### Template Element Structure
```typescript
// Student List Table Element
{
  id: string,
  type: 'table',
  x: number,
  y: number,
  width: number,
  height: number,
  stroke: '#10b981',           // Green border
  strokeWidth: 2,
  headerBackground: '#10b981', // Green header
  fill: '#ffffff',             // White background
  color: '#000000',            // Text color
  fontSize: 12,
  data: [],                    // Empty - populated at runtime
  isStudentList: true          // Special flag
}
```

### Rendering Process
1. Template elements are loaded from Firebase
2. Text placeholders are replaced with actual values
3. When `TemplateRenderer` encounters a table element with `isStudentList: true`:
   - It receives `studentData` prop containing students array and grade inputs
   - Renders actual student rows with input fields
   - Maintains all styling from the template design

### Grade Data Structure
```typescript
gradeInputs[studentId] = {
  period1: string,
  period2: string,
  period3: string,
  finalExam: string,
  comments: string
}
```

## Benefits

1. **Consistency**: All Master Grade Sheets follow the same design across the school
2. **Flexibility**: Admins can customize the look and feel of templates
3. **Efficiency**: Teachers see a complete, branded grade sheet with all students ready for input
4. **Integration**: Grade data integrates seamlessly with the rest of the system

## Troubleshooting

### Student List Table Not Showing Students
- **Cause**: No students enrolled in the class
- **Solution**: Ensure students are added to the class in the Student Management section

### Variables Not Replaced
- **Cause**: Incorrect syntax in text elements
- **Solution**: Ensure variables use exact syntax: `{teacher_name}`, `{subject_name}`, etc.

### Table Not Editable
- **Cause**: Table doesn't have `isStudentList: true` flag
- **Solution**: Use the "Student List Table" button in toolbar, not the regular "Table" button

## Future Enhancements
- Configurable column structure (allow admins to define custom grade columns)
- Grade calculation formulas within the template
- Export to PDF with complete template design
- Multiple grading periods support
