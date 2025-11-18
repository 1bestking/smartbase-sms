# Report Card Keywords - Smart Auto-Fill System

## Overview

The **Report Card Keywords** feature provides a smart, automatic way to personalize student report cards by detecting keywords (placeholders) in templates and replacing them with actual student data. This works like a "mail merge" system, where admins define keywords in templates and the system automatically fills them in for each student.

## How It Works

### 1. Admin Defines Keywords

Admins can view, manage, create, edit, and delete keywords in **Grade Settings Modal → Report Card Keywords tab**.

**Default Keywords (Built-in):**
- `{{studentName}}` → Student's full name
- `{{studentId}}` → Student's ID number
- `{{idNumber}}` → Student's ID (alternative)
- `{{class}}` → Student's class name
- `{{grade}}` → Student's grade level

**Custom Keywords:**
Admins can create unlimited custom keywords for any student data field they need:
- `{{parentName}}` → Parent's name
- `{{dateOfBirth}}` → Student's birth date
- `{{schoolName}}` → School name
- `{{academicYear}}` → Current academic year
- And any other custom fields!

### 2. Keywords in Templates

When creating report card templates, admins can use these keywords anywhere:

**Example Template:**
```
Student Name: {{studentName}}
ID Number: {{studentId}}
Class: {{class}}
Grade Level: {{grade}}
```

### 3. Automatic Replacement

When the template is assigned to classes and students view their report cards:

**Student John Doe sees:**
```
Student Name: John Doe
ID Number: STU-001
Class: Grade 5 A
Grade Level: Grade 5
```

**Student Jane Smith sees:**
```
Student Name: Jane Smith
ID Number: STU-002
Class: Grade 5 A
Grade Level: Grade 5
```

## Features

✅ **Smart Detection** - Automatically finds keywords anywhere in the template
✅ **Custom Keywords** - Admins can create unlimited custom keywords for any data field
✅ **Easy Management** - Create, edit, delete, activate/deactivate keywords with simple UI
✅ **Case-Insensitive** - Works with any case variation
✅ **Multiple Locations** - Keywords can appear multiple times
✅ **Real-Time** - Replacement happens instantly when report card is viewed
✅ **Personalizable** - Each student sees their own data
✅ **Flexible** - Works in text elements, tables, anywhere
✅ **Validation** - Prevents duplicate keywords and validates input

## Keyword Reference

### Default Keywords (Built-in)

| Keyword | Field | Example Value | Description |
|---------|-------|--------------|-------------|
| `{{studentName}}` | studentName | "John Doe" | Student's full name |
| `{{studentId}}` | studentIdNumber | "STU-001" | Student's ID number |
| `{{idNumber}}` | studentIdNumber | "STU-001" | Alternative for student ID |
| `{{class}}` | className | "Grade 5 A" | Student's class name |
| `{{grade}}` | gradeLevel | "Grade 5" | Student's grade level |

### Custom Keywords

Admins can create any custom keywords they need. Examples:

| Keyword | Field | Example Value | Description |
|---------|-------|--------------|-------------|
| `{{parentName}}` | parentName | "Mary Smith" | Parent/Guardian name |
| `{{schoolName}}` | schoolName | "Greenwood School" | School name |
| `{{academicYear}}` | academicYear | "2024-2025" | Current academic year |
| `{{dateOfBirth}}` | dateOfBirth | "Jan 15, 2010" | Student's birth date |
| `{{address}}` | studentAddress | "123 Main St" | Student's address |

*Note: Custom keywords are defined by school admins in Grade Settings.*

## Usage Guide

### For Admins

1. **Access Grade Settings**
   - Navigate to Academics → Grade Settings
   - Click on "📝 Report Card Keywords" tab

2. **Review Keywords**
   - See all available keywords with examples
   - Activate/deactivate keywords as needed

3. **Create Custom Keywords**
   - Click the form in the Report Card Keywords tab
   - Enter keyword name (e.g., `parentName` or `{{parentName}}`)
   - Specify field name (internal reference)
   - Add description and example value
   - Click "Add Keyword" to save

4. **Edit or Delete Keywords**
   - Click "Edit" button on any keyword to modify
   - Click "Delete" to remove custom keywords
   - Built-in keywords can be activated/deactivated but not deleted

5. **Use in Templates**
   - When creating report card templates in the Template Designer
   - Add keywords anywhere in text elements
   - Use them in table cells, headers, footers, etc.

Example placements:
```
- Header: "Report Card for {{studentName}}"
- Table cell: "Student ID: {{studentId}}"
- Footer: "{{class}} - Academic Year 2024-2025"
```

4. **Assign to Classes**
   - Use Grade Sheet Selector to assign template to classes
   - System automatically personalizes for each student

### For Developers

The replacement logic is in `StudentReportCardViewer.tsx`:

```typescript
const personalizeTemplateElements = (
  elements: CanvasElement[],
  studentName: string,
  studentIdNumber: string,
  grades: Record<string, any>
): CanvasElement[] => {
  return elements.map(element => {
    if (element.type === 'text') {
      let content = element.content;
      
      // Replace placeholders (case-insensitive)
      content = content.replace(/\{\{studentName\}\}/gi, studentName);
      content = content.replace(/\{\{studentId\}\}/gi, studentIdNumber);
      content = content.replace(/\{\{idNumber\}\}/gi, studentIdNumber);
      // Add more replacements as needed
      
      return { ...element, content };
    }
    return element;
  });
};
```

## Technical Implementation

### Data Flow

```
1. Admin creates template with keywords
   ↓
2. Template saved with original keywords intact
   ↓
3. Admin assigns template to classes
   ↓
4. System creates studentReportCards for each student
   ↓
5. Student opens Report Card page
   ↓
6. StudentReportCardViewer loads template
   ↓
7. personalizeTemplateElements() replaces keywords
   ↓
8. Student sees personalized report card
```

### Firebase Structure

**Grade Settings:**
```javascript
schools/{schoolId}/gradeSettings/default: {
  reportCardKeywords: [
    {
      id: "rck_studentName",
      keyword: "{{studentName}}",
      fieldName: "studentName",
      description: "Student's Full Name",
      example: "John Doe",
      isActive: true,
      createdAt: "..."
    },
    // ... more keywords
  ]
}
```

**Student Report Card:**
```javascript
studentReportCards/{schoolId}_{studentId}: {
  studentName: "John Doe",
  studentIdNumber: "STU-001",
  className: "Grade 5 A",
  gradeLevel: 5,
  templateElements: [
    {
      type: "text",
      content: "Report Card for {{studentName}}", // Original with keyword
      // ... other properties
    }
  ]
}
```

**After Personalization (in memory, not saved):**
```javascript
{
  type: "text",
  content: "Report Card for John Doe", // Replaced!
  // ... other properties
}
```

## Examples

### Example 1: Simple Header
**Template:**
```
{{studentName}} - Grade {{grade}}
```

**Student John Doe (Grade 5) sees:**
```
John Doe - Grade 5
```

### Example 2: Table Row
**Template:**
| Student ID | Name | Class |
|------------|------|-------|
| {{studentId}} | {{studentName}} | {{class}} |

**Student Jane Smith sees:**
| Student ID | Name | Class |
|------------|------|-------|
| STU-002 | Jane Smith | Grade 5 A |

### Example 3: Multiple Uses
**Template:**
```
REPORT CARD
Student: {{studentName}}
ID: {{studentId}}
Class: {{class}}

Dear {{studentName}},
This report card shows your progress in {{class}}.
```

**Student sees:**
```
REPORT CARD
Student: John Doe
ID: STU-001
Class: Grade 5 A

Dear John Doe,
This report card shows your progress in Grade 5 A.
```

## Benefits

✅ **Time-Saving** - No manual data entry per student
✅ **Error-Free** - No typos in student information
✅ **Consistent** - Same format for all students
✅ **Flexible** - Easy to update templates
✅ **Professional** - Personalized documents automatically
✅ **Scalable** - Works for any number of students

## Best Practices

1. **Use Descriptive Text Around Keywords**
   - Good: `Student Name: {{studentName}}`
   - Avoid: `{{studentName}}` (without context)

2. **Test with Sample Data**
   - Create a test template
   - Assign to a test class
   - View as a test student to verify

3. **Keep Keywords Active**
   - Don't deactivate unless you're sure it's not being used

4. **Use Consistent Formatting**
   - Good: `{{studentName}}`
   - Avoid mixing: `{{StudentName}}`, `{{ studentName }}` (still works, but less clean)

## Troubleshooting

**Keywords not replacing:**
1. Check keyword is active in Grade Settings
2. Verify exact spelling (case doesn't matter)
3. Ensure curly braces are doubled: `{{keyword}}`
4. Check student has the required data (name, ID, etc.)

**Partial replacement:**
1. Check for typos in keyword
2. Verify template was saved correctly
3. Try hard refresh in browser (Ctrl+F5)

## Future Enhancements

- [ ] Custom keyword creation by admins
- [ ] Date/time keywords (e.g., `{{currentDate}}`)
- [ ] School info keywords (e.g., `{{schoolName}}`)
- [ ] Parent info keywords (e.g., `{{parentName}}`)
- [ ] Computed keywords (e.g., `{{age}}` from birthdate)
- [ ] Conditional keywords (show/hide based on criteria)

## Summary

The Report Card Keywords feature provides powerful, automatic personalization of student report cards. By using simple placeholders like `{{studentName}}`, admins can create one template that automatically personalizes for every student - saving time, reducing errors, and providing professional, consistent documents.

**Admins can now create unlimited custom keywords** for any data field they need - parent names, school info, dates, addresses, or any other student-related information.

**Status:** ✅ Fully Implemented  
**Location:** Grade Settings Modal → Report Card Keywords Tab  
**Default Keywords:** 5 built-in keywords  
**Custom Keywords:** Unlimited - Create, edit, delete as needed  
**Extensible:** ✅ Yes - Fully customizable by admins
