# Table Student Import from Classes Feature

## Overview
The grade sheet table now supports importing registered students directly from classes. This feature automatically populates the Name and Student ID columns with students assigned to a specific grade/class, saving significant time for admins designing grade sheets.

## Feature Summary

### What's New
- **Two Import Options**: Local Storage (CSV) and Classes (Registered Students)
- **Class Selection**: Browse all available classes in the school
- **Student Preview**: See all students before importing
- **Auto-Population**: Names and Student IDs fill automatically
- **Alphabetical Sorting**: Students are arranged alphabetically by name

## User Workflow

### Step 1: Click Import Button
When you add a table element to the canvas, hover over it and click the **Import** button in the top-right corner.

### Step 2: Choose Import Source
A modal appears with two options:

#### Option 1: Local Storage
- Import data from CSV files
- Paste from Excel spreadsheet
- Traditional file-based import

#### Option 2: Classes
- Import students from registered classes
- Automatically fetches from admin's school database
- Click this option to proceed with student import

### Step 3: Select a Class
Once you click "Classes", a new modal shows all available classes:

```
Grade 7    12 students
Grade 8    15 students
Grade 9    10 students
Grade 10   14 students
```

Features:
- Classes sorted by grade level (lowest to highest)
- Student count displayed for each class
- Click any class to view its students

### Step 4: Preview Students
After selecting a class, you'll see a preview table showing:

| # | Name | Student ID | Grade |
|---|------|-----------|-------|
| 1 | Alice Johnson | STU-001 | Grade 7 |
| 2 | Bob Smith | STU-002 | Grade 7 |
| 3 | Charlie Brown | STU-003 | Grade 7 |

Features:
- Students sorted alphabetically by name
- Student IDs displayed (from database or auto-generated)
- Grade level confirmation
- Scrollable preview for large classes

### Step 5: Import Students
Click the **Import Students** button to automatically:
1. Create table header row (Name, Student ID, Grade 1, Grade 2, etc.)
2. Add one row per student
3. Fill Name column with student names
4. Fill Student ID column with their IDs
5. Leave grade columns empty for teacher input

## Technical Implementation

### Component Architecture

```
TableRenderer.tsx
├── TableImportModal.tsx (Source Selection)
│   ├── Local Storage View (CSV/Excel import)
│   └── Triggers ClassSelectionModal
│
└── ClassSelectionModal.tsx (New Component)
    ├── Fetches classes via getSchoolClasses()
    ├── Displays class grid
    ├── Fetches students via getClassStudents()
    ├── Shows student preview table
    └── Imports students into table
```

### Data Flow

```
1. User clicks "Import" → TableImportModal opens
2. User clicks "Classes" → ClassSelectionModal opens
3. Modal fetches classes → getSchoolClasses(schoolId)
4. User selects class → getClassStudents(classId, schoolId)
5. Students sorted alphabetically → displayed in preview
6. User clicks "Import" → handleStudentImport(students)
7. Table data updated → Name & ID columns filled
```

### Key Files Modified

#### 1. `TableRenderer.tsx`
**Changes:**
- Added `schoolId` prop
- Added `showClassModal` state
- Added `handleStudentImport()` function
- Integrated `ClassSelectionModal`

**New Function:**
```typescript
const handleStudentImport = (students: Array<{ name: string; studentId: string }>) => {
  // Creates header row
  // Maps each student to a table row
  // Fills Name and Student ID columns
  // Creates empty cells for grade columns
  // Updates table with new data
};
```

#### 2. `TableImportModal.tsx`
**Changes:**
- Added `importSource` state ('select' | 'local' | 'classes')
- Added source selection UI
- Added `onShowClassSelection` callback prop
- Added `schoolId` prop
- Shows two import options initially

**New Props:**
```typescript
interface TableImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (data: TableCell[][], hasHeader: boolean) => void;
  onShowClassSelection?: () => void; // NEW
  schoolId?: string; // NEW
}
```

#### 3. `ClassSelectionModal.tsx` (New File)
**Features:**
- Fetches all classes for the school
- Displays classes in a responsive grid
- Shows student count for each class
- Fetches students when class selected
- Sorts students alphabetically
- Displays scrollable student preview
- Imports students with one click

**Props:**
```typescript
interface ClassSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportStudents: (students: Array<{ name: string; studentId: string }>) => void;
  schoolId: string;
}
```

#### 4. `DraggableElement.tsx`
**Changes:**
- Added `schoolId` prop to component
- Passes `schoolId` to `renderElement()`
- Passes `schoolId` to `TableRenderer`

#### 5. `Canvas.tsx`
**Changes:**
- Added `schoolId` prop
- Passes `schoolId` to `DraggableElement`

#### 6. `TemplateDesigner.tsx`
**Changes:**
- Added `schoolId` prop to component
- Passes `schoolId` to `Canvas`

### Services Used

#### `classManagement.ts`

**`getSchoolClasses(schoolId: string)`**
- Fetches all classes for the current academic year
- Returns array of `ClassGrade` objects
- Each contains: id, name, gradeLevel, studentIds, etc.

**`getClassStudents(classId: string, schoolId: string)`**
- Fetches all students in a specific class
- Returns array of `User` objects (students)
- Each contains: id, name, grade, email, etc.

### Data Structures

#### Student Data Format
```typescript
{
  name: string;        // "John Doe"
  studentId: string;   // "STU-001" or Firebase UID
}
```

#### Table Cell Format
```typescript
interface TableCell {
  content: string;     // Cell content
  rowspan?: number;    // For merged cells
  colspan?: number;    // For merged cells
  isMerged?: boolean;  // If part of merged group
}
```

#### Table Data Structure
```typescript
[
  // Header row
  [
    { content: 'Name' },
    { content: 'Student ID' },
    { content: 'Grade 1' },
    { content: 'Grade 2' }
  ],
  // Student rows (auto-generated)
  [
    { content: 'Alice Johnson' },
    { content: 'STU-001' },
    { content: '' },
    { content: '' }
  ],
  [
    { content: 'Bob Smith' },
    { content: 'STU-002' },
    { content: '' },
    { content: '' }
  ]
]
```

## UI/UX Details

### Source Selection Modal
- **Background**: Semi-transparent black overlay
- **Container**: White card with rounded corners
- **Header**: Blue gradient background
- **Options**: Two large clickable cards
  - Local Storage: Blue accent
  - Classes: Green accent
- **Icons**: File icon for Local, Users icon for Classes

### Class Selection Modal
- **Background**: Semi-transparent black overlay
- **Container**: Large white card (max-w-4xl)
- **Header**: Green gradient background
- **Class Grid**: 2-3 columns (responsive)
  - Selected class: Green border + background
  - Unselected: Gray border, hover green
- **Student Preview**: Scrollable table (max-height: 256px)
  - Sticky header
  - Zebra striping on hover
  - Monospace font for IDs

### Loading States
- **Fetching Classes**: Spinner + "Loading classes..."
- **Fetching Students**: Spinner + "Loading students..."
- **Empty States**: Icon + helpful message

### Error Handling
- **No Classes Found**: "Create classes first to import students"
- **No Students Found**: "No students found in this class"
- **Import Error**: Red alert banner with error message

## Benefits

### For Admins/Designers
✅ **Time Savings**: No manual typing of student names and IDs
✅ **Accuracy**: Direct database sync prevents typos
✅ **Consistency**: All grade sheets use same student data
✅ **Flexibility**: Still supports CSV import for external data
✅ **Scalability**: Works with any class size

### For Teachers
✅ **Up-to-Date**: Always reflects current class roster
✅ **Alphabetical Order**: Easy to find students
✅ **Complete Data**: Names and IDs pre-filled
✅ **Focus on Grading**: Just enter scores, not student info

### For Students/Parents
✅ **Data Integrity**: Consistent student records across system
✅ **Reduced Errors**: Less chance of misidentification
✅ **Professional**: Proper formatting and organization

## Usage Examples

### Example 1: Creating Grade 7 Math Grade Sheet
1. Add table to canvas
2. Click "Import" → "Classes"
3. Select "Grade 7"
4. Preview shows 12 students alphabetically
5. Click "Import Students"
6. Result: Table with 13 rows (1 header + 12 students)
7. All names and IDs filled automatically
8. Ready to add grade columns and scores

### Example 2: Multiple Sections
If you have Grade 7 Section A and Grade 7 Section B:
1. Import from "Grade 7 Section A" for first sheet
2. Create second table on canvas
3. Import from "Grade 7 Section B" for second sheet
4. Both tables now have their respective students

### Example 3: Mid-Year Student Additions
When new students join a class:
1. Admin adds student to class via user management
2. Student auto-assigned to Grade 7 class
3. Designer creates new grade sheet
4. Import from "Grade 7" includes the new student
5. No manual updates needed

## Protected Columns

The Name and Student ID columns are **protected** by default:
- Read-only in teacher view
- Cannot be edited accidentally
- Prevents data corruption
- Defined via `protectedColumns={[0, 1]}` prop

To modify:
```typescript
<TableRenderer
  ...
  protectedColumns={[0, 1]} // Protect first two columns
/>
```

## Integration with Existing Features

### Compatible With:
✅ **CSV Import**: Use Classes for students, CSV for other data
✅ **Cell Formatting**: Format Name/ID columns after import
✅ **Column Resizing**: Adjust Name column width as needed
✅ **Row Addition**: Add more rows manually if needed
✅ **Context Menu**: Right-click menus still work
✅ **Undo/Redo**: Student import is undoable

### Works Seamlessly With:
- Table Context Menu (merge, split, format)
- Cell Formatting Toolbar (bold, colors, alignment)
- Auto-calculated Final Grade column
- Print and PDF export
- Template saving and loading

## Future Enhancements

### Potential Features
- **Filter by Section**: Show only Section A, B, etc.
- **Search Students**: Find specific student quickly
- **Import Subset**: Select individual students to import
- **Update Existing**: Refresh table with new class roster
- **Import Grades**: Pull previous grades from database
- **Multi-Class Import**: Combine multiple classes

### Advanced Options
- **Custom Column Mapping**: Choose which student fields to import (email, parent, etc.)
- **Import History**: Track when and which classes were imported
- **Bulk Operations**: Import students into multiple tables at once

## Troubleshooting

### Issue: "No classes found"
**Solution**: Create classes first in the admin panel. Students must be assigned to classes.

### Issue: "No students found in this class"
**Solution**: Ensure students are registered and assigned to the selected class.

### Issue: Student IDs show as "STU-001"
**Solution**: This is a fallback. Ensure students have proper Firebase UIDs or assign custom IDs in user management.

### Issue: Import button not visible
**Solution**: Make sure you're not in read-only mode and schoolId is passed to TemplateDesigner.

### Issue: Students not sorted correctly
**Solution**: The system sorts by `.name` property. Ensure student names are formatted consistently.

## Security & Permissions

### Access Control
- Only admins can access the designer
- schoolId must match authenticated user's school
- Firebase security rules enforce school boundaries
- Students can only be fetched from user's school

### Data Privacy
- Student data never leaves the school's Firestore
- No external API calls
- All data fetched via secure Firebase SDK
- Follows FERPA compliance for student records

## Testing Checklist

### Manual Testing
- [ ] Import modal shows two options correctly
- [ ] Classes modal fetches and displays all classes
- [ ] Selecting a class shows student preview
- [ ] Students are sorted alphabetically
- [ ] Import button populates table correctly
- [ ] Name column width is appropriate (150px)
- [ ] Student ID column is readable (120px)
- [ ] Empty grade columns are created
- [ ] No console errors during import
- [ ] Works with various class sizes (0, 1, 10, 50+ students)

### Edge Cases
- [ ] Empty class (0 students)
- [ ] Single student class
- [ ] Very large class (100+ students)
- [ ] Students with special characters in names
- [ ] Students without IDs (fallback IDs work)
- [ ] Importing twice (replaces existing data)
- [ ] Switching between import sources
- [ ] Canceling import process

## Code Examples

### Adding schoolId When Using TemplateDesigner

```typescript
import { TemplateDesigner } from './components/dashboard/academics/TemplateDesigner';
import { useAuth } from './hooks/useAuth';

function MyGradeSheetPage() {
  const { user } = useAuth();
  const [elements, setElements] = useState([]);

  return (
    <TemplateDesigner
      initialElements={elements}
      onSave={setElements}
      schoolId={user?.schoolId} // IMPORTANT: Pass schoolId
      templateName="Q1 Math Grade Sheet"
    />
  );
}
```

### Programmatically Importing Students

```typescript
import { getSchoolClasses, getClassStudents } from './services/classManagement';

async function importGrade7Students(schoolId: string) {
  // Get all classes
  const classes = await getSchoolClasses(schoolId);
  
  // Find Grade 7
  const grade7 = classes.find(c => c.gradeLevel === 7);
  
  if (grade7) {
    // Get students
    const students = await getClassStudents(grade7.id, schoolId);
    
    // Sort alphabetically
    students.sort((a, b) => a.name.localeCompare(b.name));
    
    // Format for table
    const studentData = students.map(s => ({
      name: s.name,
      studentId: s.id
    }));
    
    return studentData;
  }
}
```

## Conclusion

The student import feature transforms the grade sheet creation process from a tedious manual task into a quick, automated workflow. By leveraging the existing class management system, it ensures data consistency, saves time, and reduces errors.

**Key Takeaway**: Click → Select Class → Import → Done!
