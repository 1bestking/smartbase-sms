# Custom Report Card Keywords - Quick Guide

## Overview

Admins can create unlimited custom keywords to auto-fill ANY student data in report card templates. This guide shows you how to create and manage your own keywords.

## Why Use Custom Keywords?

- **Flexibility**: Create keywords for ANY student data field you need
- **Time-Saving**: One template works for all students with automatic data filling
- **Professional**: Consistent, error-free personalization
- **Easy Updates**: Change a keyword once, updates everywhere it's used

## How to Create a Custom Keyword

### Step 1: Access Grade Settings

1. Navigate to **Academics** → **Grade Settings**
2. Click on the **📝 Report Card Keywords** tab
3. Scroll to the **"➕ Add Custom Keyword"** form

### Step 2: Fill in Keyword Details

**Example: Creating a Parent Name keyword**

| Field | What to Enter | Example |
|-------|---------------|---------|
| **Keyword*** | The placeholder name (with or without `{{}}`) | `parentName` or `{{parentName}}` |
| **Field Name*** | Internal database field name | `parentName` |
| **Description*** | User-friendly explanation | `Parent's Full Name` |
| **Example Value** | Sample data to show users | `Mary Johnson` |

*Required fields

### Step 3: Save the Keyword

- Click **"Add Keyword"** button
- The keyword appears in the list below
- It's automatically activated and ready to use

## Example: Creating Common Keywords

### 1. Parent/Guardian Name

```
Keyword:      {{parentName}}
Field Name:   parentName
Description:  Parent or Guardian's Full Name
Example:      Mary Johnson
```

### 2. School Name

```
Keyword:      {{schoolName}}
Field Name:   schoolName
Description:  Name of the School
Example:      Greenwood Elementary School
```

### 3. Academic Year

```
Keyword:      {{academicYear}}
Field Name:   academicYear
Description:  Current Academic Year
Example:      2024-2025
```

### 4. Student Date of Birth

```
Keyword:      {{dateOfBirth}}
Field Name:   dateOfBirth
Description:  Student's Birth Date
Example:      January 15, 2010
```

### 5. Student Address

```
Keyword:      {{address}}
Field Name:   studentAddress
Description:  Student's Home Address
Example:      123 Main Street, Springfield
```

## Using Your Keywords in Templates

Once created, use keywords anywhere in your report card template:

### Example Template:

```
ANNUAL REPORT CARD
Academic Year: {{academicYear}}

Student Information:
Name: {{studentName}}
ID: {{studentId}}
Class: {{class}}
Date of Birth: {{dateOfBirth}}

Parent/Guardian: {{parentName}}
Address: {{address}}

School: {{schoolName}}
```

### What Each Student Sees:

**Student: John Doe**
```
ANNUAL REPORT CARD
Academic Year: 2024-2025

Student Information:
Name: John Doe
ID: STU-001
Class: Grade 5 A
Date of Birth: January 15, 2010

Parent/Guardian: Mary Johnson
Address: 123 Main Street, Springfield

School: Greenwood Elementary School
```

**Student: Jane Smith**
```
ANNUAL REPORT CARD
Academic Year: 2024-2025

Student Information:
Name: Jane Smith
ID: STU-002
Class: Grade 5 A
Date of Birth: March 22, 2011

Parent/Guardian: Robert Smith
Address: 456 Oak Avenue, Springfield

School: Greenwood Elementary School
```

## Managing Keywords

### Edit a Keyword

1. Click the **"Edit"** button on any keyword
2. Modify the fields in the form
3. Click **"Update Keyword"**
4. Click **"Cancel"** to discard changes

### Delete a Keyword

1. Click the **"Delete"** button on any keyword
2. Confirm the deletion
3. The keyword is removed from the system

**⚠️ Warning**: Deleting a keyword won't remove it from existing templates, but it will stop auto-replacement. Update your templates before deleting keywords.

### Activate/Deactivate Keywords

- Click **"Deactivate"** to temporarily disable a keyword
- Click **"Activate"** to re-enable it
- Inactive keywords won't be replaced in templates

## Best Practices

### 1. Use Descriptive Names

✅ Good: `{{parentName}}`, `{{academicYear}}`, `{{teacherName}}`  
❌ Avoid: `{{p}}`, `{{yr}}`, `{{t1}}`

### 2. Match Field Names to Your Database

- Use exact field names from your student data
- This ensures automatic data mapping works correctly

### 3. Provide Clear Examples

- Help other admins and teachers understand what the keyword displays
- Use realistic sample data

### 4. Test Before Rolling Out

1. Create your custom keywords
2. Add them to a test template
3. Assign to a test class
4. View as a test student
5. Verify all keywords replace correctly

### 5. Document Your Keywords

Keep a list of your school's custom keywords:

```markdown
## Our Custom Keywords

- {{parentName}} - Parent/Guardian name
- {{parentPhone}} - Parent contact number
- {{academicYear}} - Current school year
- {{principal}} - Principal's name
- {{schoolMotto}} - School motto/tagline
```

## Common Use Cases

### Report Card Header
```
{{schoolName}}
Academic Year {{academicYear}}

STUDENT REPORT CARD
Name: {{studentName}}
ID: {{studentId}}
Class: {{class}}
```

### Parent Communication Section
```
Dear {{parentName}},

We are pleased to present the report card for {{studentName}} 
(ID: {{studentId}}) for the academic year {{academicYear}}.
```

### Contact Information
```
Student: {{studentName}}
Parent/Guardian: {{parentName}}
Phone: {{parentPhone}}
Email: {{parentEmail}}
Address: {{address}}
```

### School Information Footer
```
{{schoolName}}
{{schoolAddress}}
Principal: {{principal}}
Phone: {{schoolPhone}}
```

## Troubleshooting

### Keyword Not Replacing

**Problem**: Keyword appears as `{{keyword}}` instead of actual data

**Solutions**:
1. Check keyword is **Active** (not deactivated)
2. Verify keyword spelling matches exactly (case doesn't matter)
3. Ensure student data includes the field
4. Refresh the browser (Ctrl+F5)

### Duplicate Keyword Error

**Problem**: "This keyword already exists!"

**Solutions**:
1. Check existing keywords list
2. Choose a different keyword name
3. Edit existing keyword instead of creating new one

### Missing Data

**Problem**: Keyword replaced with empty value

**Solutions**:
1. Verify student record has the data field
2. Check field name matches database exactly
3. Populate missing student data

## Advanced Tips

### 1. Combining Keywords

Use multiple keywords together:
```
{{studentName}} ({{studentId}}) - Class {{class}}
Contact: {{parentName}} at {{parentPhone}}
```

### 2. Conditional Information

Create keywords for optional data:
```
{{middleName}} - Shows middle name if available
{{nickname}} - Shows preferred name if set
```

### 3. Formatting Keywords

Pre-format data in the keyword definition:
```
Field: dateOfBirth
Example: "January 15, 2010" (not "2010-01-15")
```

### 4. Grouping Related Keywords

Organize keywords by category:
- **Student**: `{{studentName}}`, `{{studentId}}`, `{{dateOfBirth}}`
- **Parent**: `{{parentName}}`, `{{parentPhone}}`, `{{parentEmail}}`
- **School**: `{{schoolName}}`, `{{principal}}`, `{{schoolAddress}}`
- **Academic**: `{{academicYear}}`, `{{semester}}`, `{{term}}`

## Summary

Custom keywords give you complete control over report card personalization:

✅ Create unlimited keywords for any data field  
✅ Simple form-based creation  
✅ Edit or delete anytime  
✅ Works instantly in templates  
✅ Automatic data replacement  
✅ Professional, error-free results  

**Ready to create your first custom keyword?** Head to **Academics → Grade Settings → Report Card Keywords** and start customizing!

---

**Questions?** Check the main [Report Card Keywords Documentation](./REPORT_CARD_KEYWORDS.md) for more details.
