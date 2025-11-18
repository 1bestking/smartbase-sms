# Grade Import Feature - User Guide

## Overview
Teachers can now import student grades from CSV or Excel files instead of manually entering each grade. This saves time and reduces errors.

## How It Works

### For Teachers:

1. **Open the Master Grade Sheet** for your assigned subject/class
2. **Download the CSV Template** 
   - Click the green "Download CSV Template" button
   - This creates a file with all your students already listed
3. **Fill Out the Template**
   - Open the CSV file in Excel, Google Sheets, or any spreadsheet app
   - Enter grades in the appropriate columns:
     - `1st Period (20%)`
     - `2nd Period (20%)`
     - `3rd Period (20%)`
     - `Final Exam (40%)`
     - `Comments`
4. **Save Your File**
   - Save as CSV (.csv) or Excel (.xlsx/.xls)
5. **Import Back**
   - Click the blue "Import CSV/Excel" button
   - Select your file
   - Grades will automatically populate the grade sheet
6. **Review and Save**
   - Check that all grades imported correctly
   - Click "Save Grades" to submit

## Template Structure

Your downloaded template will look like this:

```csv
Student ID,Student Name,1st Period (20%),2nd Period (20%),3rd Period (20%),Final Exam (40%),Comments
STU001,John Doe,,,,,
STU002,Jane Smith,,,,,
```

## Features

✅ **Supports Multiple File Formats**
   - CSV files (.csv)
   - Excel files (.xlsx, .xls)

✅ **Smart Student Matching**
   - Matches by Student ID (primary)
   - Falls back to exact name matching
   
✅ **Merge Mode**
   - Importing won't erase existing grades
   - Only updates/adds new grades
   - Existing grades are preserved

✅ **Error Handling**
   - Shows how many students were matched
   - Warns if some students couldn't be found
   - Validates file format

## Template Display

The teacher view now shows:
1. **Exact Template Design** - All admin-created headers, logos, and formatting are preserved
2. **Quick Import Toolbar** - Easy access to download template and import grades
3. **Manual Entry Fallback** - You can still enter grades manually if preferred
4. **Student List Integration** - If the admin added a student list table to the template, it appears directly in the template

## Troubleshooting

**Problem**: "Student not matched" warnings
- **Solution**: Check that Student IDs in your file exactly match the system IDs

**Problem**: File won't import
- **Solution**: Make sure the file has "Student ID" or "Student Number" as the first column header

**Problem**: Some grades didn't import
- **Solution**: Check for typos in column headers. They should contain keywords like "1st", "2nd", "3rd", "final", "exam"

## For Administrators

The template rendering system (`TemplateRenderer.tsx`) now:
- Displays all canvas elements exactly as designed
- Integrates student lists when a `table` element has `isStudentList: true`
- Supports text placeholders that auto-fill with context (teacher name, subject, class, etc.)
- Preserves all styling (colors, fonts, borders, backgrounds)

## Technical Details

**Import Function**: `handleImportCSV`
- Accepts CSV and Excel files
- Uses `xlsx` library for Excel parsing
- Flexible header matching (case-insensitive, keyword-based)
- Merges imported data with existing grades

**Export Function**: `handleDownloadTemplate`
- Generates CSV with current student roster
- Pre-populates Student ID and Name columns
- Includes proper headers for grade columns
