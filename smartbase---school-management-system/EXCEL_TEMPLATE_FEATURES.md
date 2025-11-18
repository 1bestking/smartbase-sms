# Excel Template Upload & Management Features

## Overview
The admin master green sheet system now supports Excel file uploads, multiple template management, and flexible teacher assignments. This allows schools to design grade sheets in Excel and seamlessly integrate them into the application.

## Features Implemented

### 1. Excel File Upload & Parsing
- **Location**: `AdminMasterGradeSheetDesigner.tsx` and `MasterGradeSheetManager.tsx`
- **Utility**: `utils/excelGradeSheetParser.ts`

#### Supported Excel Format
The system can parse Excel files with the following structure:

```
| #  | Student Name    | Student ID | Quiz 1 (20%) [50] | Assignment (15%) [30] | Midterm (30%) [100] | Final Exam (35%) [100] | Total | Average | Grade |
|----|-----------------|------------|-------------------|-----------------------|---------------------|------------------------|-------|---------|-------|
| 1  | John Doe        | STU001     | 45                | 28                    | 85                  | 90                     |       |         |       |
| 2  | Jane Smith      | STU002     | 48                | 25                    | 88                  | 92                     |       |         |       |
```

**Header Format Options**:
- **Weight only**: `"Quiz 1 (20%)"` - 20% weight
- **Max value only**: `"Midterm [100]"` - max score of 100
- **Both**: `"Assignment (15%) [30]"` - 15% weight, max score of 30

**Auto-Detected System Columns** (skipped during parsing):
- Student Name
- Student ID
- ID, Name, No, #
- Total, Average, Grade, Remarks

#### Parsing Features
- ✅ Automatic weight detection from parentheses `(20%)`
- ✅ Automatic max value detection from brackets `[50]`
- ✅ Auto-normalization if weights don't sum to 100%
- ✅ Equal weight distribution if no weights specified
- ✅ Category detection (quiz, assignment, test, exam, project, attendance)
- ✅ File validation (type, size limits)
- ✅ Detailed preview before applying

### 2. Template Library System
- **Location**: `MasterGradeSheetManager.tsx` → "📚 Template Library" button

#### Features
- View all uploaded grade sheet templates
- Display template metadata:
  - Name, subject, period
  - Number of columns
  - Creation date
  - Source Excel file info
  - Currently assigned teachers
- Delete templates
- Quick assign to teachers

### 3. Multi-Teacher Template Assignment
- **Location**: `MasterGradeSheetManager.tsx` → "👥 Assign Template" button

#### Assignment Capabilities
- **One template → Multiple teachers**: Assign the same grade sheet structure to different teachers
- **Per subject**: Each teacher can use the template for different subjects
- **Per class**: Optional class-specific assignments
- **Multiple assignments**: One teacher can have multiple templates for different subjects/classes

#### Example Use Cases
1. **Standardized Math Template**: Upload once, assign to 5 math teachers
2. **Subject-Specific Templates**: Different templates for Math, Science, English
3. **Class-Level Customization**: Same template, different classes per teacher

### 4. Updated Type Definitions
- **File**: `types/gradeSheetTypes.ts`

#### New Fields in `GradeSheetTemplate`
```typescript
interface GradeSheetTemplate {
  // ... existing fields
  sourceFile?: {
    fileName: string;
    uploadedAt: string;
    fileSize: number;
  };
  assignments?: TemplateAssignment[];
}

interface TemplateAssignment {
  id: string;
  templateId: string;
  teacherId: string;
  teacherName: string;
  subject: string;
  classId?: string;
  className?: string;
  assignedAt: string;
  assignedBy: string;
  isActive: boolean;
}
```

## Usage Workflow

### For Administrators

#### 1. Design in Excel
1. Create grade sheet in Excel with desired columns
2. Add weights in parentheses: `(20%)`
3. Add max values in brackets: `[50]`
4. Save as .xlsx or .xls

#### 2. Upload Template
1. Navigate to **MasterGradeSheetManager**
2. Click "📤 Upload Template"
3. Select Excel file
4. System parses and displays preview
5. Review detected columns, weights, and categories
6. Confirm upload

#### 3. Manage Templates
1. Click "📚 Template Library"
2. View all templates with metadata
3. See which teachers are assigned
4. Edit or delete templates as needed

#### 4. Assign to Teachers
1. Click "👥 Assign Template"
2. Select template from dropdown
3. Choose teacher
4. Select subject
5. (Optional) Select specific class
6. Confirm assignment

**Multiple Assignments**: Repeat step 4 to assign same template to different teachers or same teacher for different subjects/classes.

### For Teachers
- Receive assigned templates automatically
- Use templates in `TeacherMasterGradeSheet` component
- Fill in grades according to template structure
- Submit for admin review

## Excel Parser API

### Main Functions

#### `parseExcelGradeSheet(file, metadata?)`
Parses an Excel file and extracts grade sheet structure.

**Parameters**:
- `file: File` - Excel file to parse
- `metadata?: ExcelTemplateMetadata` - Optional metadata (name, subject, class, period)

**Returns**: `ExcelParseResult`
```typescript
{
  success: boolean;
  template?: GradeSheetTemplate;
  columns?: GradeColumn[];
  errors?: string[];
  warnings?: string[];
  preview?: {
    headers: string[];
    sampleData: any[][];
    metadata: {
      totalColumns: number;
      detectedWeights: boolean;
      detectedMaxValues: boolean;
    };
  };
}
```

#### `validateExcelFile(file)`
Validates file type and size before parsing.

**Returns**: `{ valid: boolean; error?: string }`

#### `exportTemplateToExcel(template, students)`
Exports template structure to Excel format for teachers to fill.

**Parameters**:
- `template: GradeSheetTemplate` - Template to export
- `students: string[]` - List of student names

**Returns**: `Blob` - Excel file ready for download

## Benefits

### For Schools
- ✅ **Familiar Tool**: Design in Excel, a tool everyone knows
- ✅ **Flexibility**: Easy to modify templates offline
- ✅ **Standardization**: Ensure consistency across teachers
- ✅ **Efficiency**: Upload once, use many times
- ✅ **Scalability**: Manage multiple subjects/periods easily

### For Administrators
- ✅ **Centralized Management**: All templates in one library
- ✅ **Visual Previews**: See exactly what will be created
- ✅ **Bulk Assignment**: Quickly assign to multiple teachers
- ✅ **Version Control**: Track template metadata and history
- ✅ **Error Prevention**: Auto-validation and normalization

### For Teachers
- ✅ **Ready-to-Use**: Templates arrive pre-configured
- ✅ **Consistency**: Same structure as colleagues
- ✅ **Focus on Teaching**: Less time on setup, more on grading

## Technical Details

### Dependencies
- **xlsx**: Excel file parsing library (v0.18.5+)
- Installed via: `npm install xlsx`

### File Size Limits
- Maximum: 5MB per Excel file
- Recommended: Under 1MB for optimal performance

### Supported Formats
- `.xlsx` (Excel 2007+)
- `.xls` (Excel 97-2003)
- `.csv` (Comma-separated values)

### Browser Compatibility
- Chrome 90+
- Firefox 88+
- Edge 90+
- Safari 14+

## Example Excel Templates

### Basic Template
```
| Student Name | Quiz 1 (25%) | Quiz 2 (25%) | Midterm (20%) | Final (30%) |
|--------------|--------------|--------------|---------------|-------------|
| John Doe     | 18           | 20           | 85            | 92          |
| Jane Smith   | 22           | 19           | 88            | 95          |
```

### Advanced Template with Max Values
```
| Student Name | Quiz 1 (15%) [20] | Assignment (10%) [50] | Test (25%) [100] | Project (20%) [80] | Final (30%) [100] |
|--------------|-------------------|-----------------------|------------------|--------------------|--------------------|
| John Doe     | 18                | 45                    | 85               | 70                 | 92                 |
| Jane Smith   | 19                | 48                    | 88               | 75                 | 95                 |
```

### Multiple Categories
```
| Student Name | HW1 (5%) | HW2 (5%) | Quiz1 (10%) | Quiz2 (10%) | Test1 (20%) | Test2 (20%) | Final (30%) |
|--------------|----------|----------|-------------|-------------|-------------|-------------|-------------|
| John Doe     | 9        | 10       | 8           | 9           | 85          | 88          | 92          |
| Jane Smith   | 10       | 10       | 9           | 10          | 90          | 92          | 95          |
```

## Future Enhancements

### Planned Features
- [ ] Excel template gallery with pre-made templates
- [ ] Drag-and-drop upload interface
- [ ] Batch template uploads (multiple files)
- [ ] Template versioning and history
- [ ] Template cloning/duplication
- [ ] Export filled templates back to Excel
- [ ] Template sharing between schools
- [ ] Advanced validation rules in templates
- [ ] Custom formula support in Excel

### Potential Integrations
- Google Sheets import
- Microsoft OneDrive sync
- Template marketplace
- AI-powered template suggestions

## Support & Documentation

For questions or issues:
1. Check `utils/excelGradeSheetParser.ts` for parsing logic
2. Review `components/dashboard/MasterGradeSheetManager.tsx` for UI implementation
3. See `types/gradeSheetTypes.ts` for data structures
4. Test with sample Excel files in `docs/examples/` (if available)

---

**Version**: 1.0.0  
**Last Updated**: January 2025  
**Compatibility**: React 18+, TypeScript 4.5+
