# Master Grade Sheet - Excel Upload Feature

## Overview
The **Master Grade Sheet Manager** now allows administrators to upload Excel files as the master grade sheet structure when creating and assigning grade sheets to teachers. This feature enables schools to design their grading templates in Excel and seamlessly upload them to the system.

## Feature Location
**Component**: `MasterGradeSheetManager.tsx`  
**Action**: Click "Create New Sheet" button → Upload Excel file in the modal

## How It Works

### Admin Workflow

#### Step 1: Design Grade Sheet in Excel
Create your grade sheet structure in Excel:

**Example Excel Format:**
```
| Student Name | Quiz 1 (15%) [20] | Quiz 2 (15%) [20] | Assignment (20%) [50] | Midterm (25%) [100] | Final (25%) [100] | Total | Average | Grade |
|--------------|-------------------|-------------------|-----------------------|---------------------|-------------------|-------|---------|-------|
| John Doe     |                   |                   |                       |                     |                   |       |         |       |
| Jane Smith   |                   |                   |                       |                     |                   |       |         |       |
```

**Column Format Rules:**
- **Weights**: Add percentage in parentheses: `"Quiz 1 (15%)"`
- **Max Values**: Add max score in brackets: `"Quiz 1 [20]"`
- **Both**: Combine them: `"Quiz 1 (15%) [20]"`
- **System Columns**: Student Name, Student ID, Total, Average, Grade are auto-detected and skipped

#### Step 2: Create Master Grade Sheet
1. Open **Master Grade Sheet Manager**
2. Click **"📊 Create New Sheet"**
3. Fill in basic details:
   - Select Class (e.g., Class 10A)
   - Select Subject (e.g., Mathematics)
   - Select Teacher to assign to
   - Choose Academic Term
   - Set Academic Year

#### Step 3: Upload Excel File
In the same modal:
1. Scroll to **"📤 Upload Excel Master Grade Sheet"** section
2. Click **"Choose File"** and select your Excel file
3. System parses the file automatically
4. Review the detection results:
   - ✓ Number of columns detected
   - ✓ Column names and weights
   - ⚠ Any warnings (e.g., weight normalization)

#### Step 4: Create & Assign
1. Verify all information is correct
2. Click **"Create & Assign to Teacher"**
3. Master grade sheet is created with the uploaded structure
4. Teacher receives the grade sheet ready to fill in student data

### Alternative: Manual Column Setup
If you don't have an Excel file ready, you can:
1. Click **"⚙️ Advanced Column Setup"** instead
2. Manually configure columns, weights, and max values
3. Use the visual column editor

## Excel File Requirements

### Supported Formats
- `.xlsx` (Excel 2007+)
- `.xls` (Excel 97-2003)  
- `.csv` (Comma-separated values)

### File Size
- Maximum: 5MB
- Recommended: Under 1MB

### Structure Requirements
1. **First row must contain headers**
2. Grade columns should include weights and/or max values
3. System columns (Student Name, ID, etc.) are auto-detected
4. Sample data rows are optional (only headers are required)

## Parsing Features

### Auto-Detection
✅ **Column Weights**: Extracts from `(XX%)`  
✅ **Max Values**: Extracts from `[XX]`  
✅ **Categories**: Auto-categorizes (quiz, assignment, test, exam, project, attendance)  
✅ **System Columns**: Skips Student Name, ID, Total, Average, Grade, Remarks  

### Auto-Normalization
- If weights don't sum to 100%, system normalizes them automatically
- If no weights are specified, distributes equally across all columns
- Warnings are displayed for transparency

### Validation
- File type validation
- File size validation
- Column structure validation
- Error messages with specific issues

## Example Use Cases

### Use Case 1: Standard Math Template
**Scenario**: Create a standardized math grade sheet for all 10th grade classes

**Excel Structure:**
```
| Student Name | HW1 (10%) | HW2 (10%) | Quiz1 (15%) | Quiz2 (15%) | Test (25%) | Final (25%) |
```

**Steps:**
1. Design in Excel with 6 grade columns
2. Upload when creating master sheet
3. Assign to Math teacher for Class 10A
4. System creates the master grade sheet
5. Teacher fills in student grades

**Result**: Teacher gets a pre-configured grade sheet with all columns, weights, and formulas ready

### Use Case 2: Flexible Science Template  
**Scenario**: Science department wants different assessments

**Excel Structure:**
```
| Student Name | Lab1 (15%) [50] | Lab2 (15%) [50] | Project (20%) [100] | Test1 (20%) [75] | Test2 (30%) [75] |
```

**Steps:**
1. Science dept designs template in Excel
2. Admin uploads when creating master sheet
3. Assigns to Science teacher
4. Teacher receives custom structure

**Result**: Science-specific assessment structure with lab work included

### Use Case 3: Simple Quiz Template
**Scenario**: Quick weekly quiz grade sheet

**Excel Structure:**
```
| Student Name | Quiz 1 (50%) | Quiz 2 (50%) |
```

**Steps:**
1. Simple 2-column template
2. Upload to master sheet
3. Assign to teacher
4. Ready in seconds

**Result**: Fast setup for simple assessments

## Benefits

### For Administrators
✅ **Familiar Tool**: Design in Excel - no learning curve  
✅ **Flexibility**: Any grading structure you can design in Excel  
✅ **Speed**: Upload in seconds vs. manual column setup  
✅ **Accuracy**: Less human error in configuration  
✅ **Reusability**: Save Excel files for future terms  
✅ **Standardization**: Ensure all teachers use same structure  

### For Teachers
✅ **Ready to Use**: Receive fully configured grade sheets  
✅ **Consistent Structure**: Same across all classes  
✅ **No Setup Time**: Start grading immediately  
✅ **Clear Requirements**: Know exactly what to grade  

### For Schools
✅ **Quality Control**: Admin reviews all structures  
✅ **Compliance**: Meet specific grading requirements  
✅ **Efficiency**: Faster semester setup  
✅ **Tracking**: All templates stored and managed centrally  

## Advanced Features

### Weight Normalization
If your Excel has weights that don't add to 100%:
```
Quiz 1 (20%), Quiz 2 (30%), Final (40%) = 90% total
```
System automatically normalizes:
```
Quiz 1 (22.2%), Quiz 2 (33.3%), Final (44.4%) = 100% total
```

### Category Auto-Detection
System intelligently categorizes columns:
- "Quiz 1" → `quiz` category
- "Homework 2" → `assignment` category  
- "Midterm Exam" → `exam` category
- "Project" → `project` category
- "Attendance" → `attendance` category

### Warnings & Feedback
System provides helpful warnings:
- ⚠ "Total weight is 90%. Normalizing to 100%"
- ⚠ "No weights detected. Distributing equally"
- ⚠ "Max values not specified. Using default 100"

## Troubleshooting

### Problem: "No valid columns found"
**Cause**: Excel file doesn't have recognizable column headers  
**Solution**: Ensure first row has clear column names (not just numbers or empty cells)

### Problem: "Error parsing Excel file"
**Cause**: File is corrupted or wrong format  
**Solution**: 
- Save as .xlsx format
- Ensure file isn't password protected
- Try opening in Excel to verify it's valid

### Problem: "File size exceeds limit"
**Cause**: Excel file is too large (>5MB)  
**Solution**:
- Remove sample data rows (only headers needed)
- Remove images/formatting
- Save as .xlsx instead of .xls

### Problem: Columns not detected as expected
**Cause**: Headers don't follow format conventions  
**Solution**:
- Use parentheses for weights: `(20%)`
- Use brackets for max: `[50]`
- Check for typos in column names

### Problem: Weights don't match original
**Cause**: System normalized weights automatically  
**Solution**: This is expected if original weights didn't sum to 100%. Check the preview for normalized values.

## Excel Template Examples

### Template 1: Balanced Assessment
```excel
| Student Name | Participation (10%) | Quiz 1 (15%) | Quiz 2 (15%) | Assignment (20%) | Midterm (20%) | Final (20%) |
```
**Total**: 100%  
**Columns**: 6 grade items

### Template 2: Exam-Heavy
```excel
| Student Name | HW (10%) | Quiz (15%) | Test 1 (25%) | Test 2 (25%) | Final (25%) |
```
**Total**: 100%  
**Focus**: Exams are 75% of grade

### Template 3: Continuous Assessment
```excel
| Student Name | Week1 (10%) | Week2 (10%) | Week3 (10%) | Week4 (10%) | Week5 (10%) | Week6 (10%) | Week7 (10%) | Week8 (10%) | Week9 (10%) | Week10 (10%) |
```
**Total**: 100%  
**Style**: Weekly assessments

### Template 4: Project-Based
```excel
| Student Name | Research (25%) [100] | Prototype (25%) [100] | Presentation (25%) [100] | Report (25%) [100] |
```
**Total**: 100%  
**Style**: Major projects only

## Technical Implementation

### Parser Function
- **Location**: `utils/excelGradeSheetParser.ts`
- **Function**: `parseExcelGradeSheet(file, metadata)`
- **Library**: `xlsx` npm package

### Type Definitions
- **Location**: `types/gradeSheetTypes.ts`
- **Interface**: `GradeColumn`, `GradeSheetTemplate`

### Component Integration
- **File**: `components/dashboard/MasterGradeSheetManager.tsx`
- **Handler**: `handleExcelUploadForSheet(event)`

## Best Practices

1. **Keep Headers Clear**: Use descriptive names like "Quiz 1" not "Q1"
2. **Include Weights**: Always specify weights in Excel for clarity
3. **Test First**: Upload a simple template first to test
4. **Save Originals**: Keep Excel files for future reference
5. **Document Structure**: Add notes in Excel about grading criteria
6. **Review Preview**: Always check the detection results before creating
7. **Standardize**: Use same format across all subjects when possible

## Future Enhancements

Planned improvements:
- [ ] Bulk upload multiple templates
- [ ] Template preview before assignment
- [ ] Clone/modify existing templates
- [ ] Export filled sheets back to Excel
- [ ] Template versioning
- [ ] Import from Google Sheets

---

**Version**: 1.0.0  
**Last Updated**: January 2025  
**Component**: MasterGradeSheetManager  
**Status**: Production Ready ✅
