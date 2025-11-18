# PDF to SCG Converter - Complete Guide

## 🎯 Overview

The **PDF to SCG Converter** is a powerful new feature that transforms PDF documents into **SCG (Structured Canvas Graphics)** format - making every element fully editable on your canvas.

### What is SCG?

**SCG (Structured Canvas Graphics)** is a proprietary format that represents documents as individual, editable canvas elements including:
- ✏️ **Text elements** - Each text block is separately editable
- 📊 **Tables** - Automatically detected and converted to editable table components
- 🖼️ **Images** - Background images preserved with transparency
- 🎨 **Formatting** - Fonts, sizes, colors, and positioning maintained

## 🚀 Features

### 1. PDF Import
- Upload any PDF file (up to 10MB)
- Automatic text extraction with OCR
- Smart table detection
- Image extraction and positioning

### 2. Intelligent Conversion
- **Text Recognition**: Extracts all text with accurate positioning
- **Table Detection**: Automatically identifies and structures tabular data
- **Layout Preservation**: Maintains original document layout
- **Background Rendering**: Adds faint background image for reference

### 3. Editable Output
All converted elements are **fully editable**:
- Move, resize, and reposition any element
- Edit text content directly on canvas
- Modify table cells individually
- Adjust fonts, colors, and styling
- Delete or duplicate elements

### 4. SCG File Management
- **Export**: Save your work as `.scg` files
- **Import**: Load previously saved SCG files
- **Share**: SCG files are portable and reusable
- **Version Control**: Keep multiple versions of your templates

## 📋 How to Use

### Converting PDF to SCG

1. **Open AI Designer**
   - Click the "AI Designer" button in the template designer header
   - The button has a purple gradient and lightbulb icon

2. **Upload PDF**
   - Click "Choose Image" or drag-and-drop
   - Select your PDF file
   - Preview will appear automatically

3. **Convert**
   - Click "Convert PDF to SCG"
   - Wait for the conversion process (usually 5-10 seconds)
   - Progress bar shows extraction status

4. **Edit Elements**
   - All extracted elements appear on canvas
   - Click any element to select and edit
   - Use toolbar for formatting options
   - Drag to reposition elements

### Saving as SCG

1. **Export Current Work**
   - Click "SCG Files" button in header (blue button)
   - Select "Export as SCG"
   - File downloads automatically as `.scg` format

2. **File Information**
   - JSON-based format
   - Contains all element data
   - Preserves formatting and positioning
   - Lightweight and portable

### Loading SCG Files

1. **Import SCG**
   - Click "SCG Files" button
   - Select "Import SCG File"
   - Choose your `.scg` file

2. **Elements Restored**
   - All elements loaded to canvas
   - Original positioning maintained
   - Formatting preserved
   - Continue editing where you left off

## 🎨 Use Cases

### 1. Grade Sheet Templates
- Convert existing grade sheets from PDF
- Make them fully editable
- Customize for different classes
- Save multiple variations

### 2. Report Cards
- Import standard report card formats
- Edit student information fields
- Modify grading scales
- Create school-specific versions

### 3. Certificates
- Convert certificate templates
- Edit text fields for personalization
- Modify logos and images
- Generate multiple variations

### 4. Forms and Documents
- Import any PDF form
- Make fields editable
- Create reusable templates
- Share with team members

## 🔧 Technical Details

### Conversion Process

```
PDF Upload → Text Extraction → Table Detection → Image Rendering → Canvas Elements
```

1. **Text Extraction**
   - Uses PDF.js library
   - Extracts text with coordinates
   - Groups into logical blocks
   - Preserves font information

2. **Table Detection**
   - Analyzes text alignment
   - Identifies grid patterns
   - Groups cells into rows/columns
   - Creates editable table components

3. **Image Processing**
   - Renders PDF page as image
   - Adds as locked background layer
   - Low opacity for reference
   - Can be removed if not needed

### SCG File Format

```json
{
  "version": "1.0",
  "format": "SCG",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "elements": [
    {
      "id": "scg-text-1234567890-0",
      "type": "text",
      "x": 100,
      "y": 150,
      "width": 200,
      "height": 30,
      "content": "Sample Text",
      "fontSize": 16,
      "fontWeight": 400,
      "color": "#000000",
      "textAlign": "left",
      "fontFamily": "Arial, sans-serif"
    },
    {
      "id": "scg-table-1234567890",
      "type": "table",
      "x": 100,
      "y": 200,
      "width": 500,
      "height": 300,
      "data": [[...]],
      "colWidths": [100, 100, 100],
      "rowHeights": [30, 30, 30],
      "headerColor": "#3B82F6",
      "headerTextColor": "#FFFFFF",
      "borderColor": "#E2E8F0",
      "fontSize": 12
    }
  ]
}
```

## 🎯 Best Practices

### For Best Conversion Results

1. **PDF Quality**
   - Use high-resolution PDFs when possible
   - Avoid scanned images (OCR may struggle)
   - Text-based PDFs work best

2. **Table Detection**
   - PDFs with clear grid layouts work best
   - Merged cells may need manual adjustment
   - Complex nested tables may require editing

3. **File Size**
   - Keep PDFs under 10MB
   - Compress large files before upload
   - Split multi-page documents if needed

### Working with SCG Files

1. **Organization**
   - Use descriptive filenames
   - Date your versions: `gradesheet-2024-01-15.scg`
   - Keep backups of important templates

2. **Collaboration**
   - Share `.scg` files with team members
   - Version control with git
   - Document changes in commit messages

3. **Reusability**
   - Create base templates
   - Save variations for different subjects
   - Build template library

## 🛠️ Integration

### In Template Designer

The PDF to SCG converter is integrated into the **AI Designer** component:

```typescript
// Component location
components/dashboard/academics/designer/AIDesigner.tsx

// Usage
<AIDesigner onElementsCreated={handleElementsCreated} />
```

### In Designer Header

The SCG File Manager is available in the header:

```typescript
// Component location
components/dashboard/academics/designer/SCGFileManager.tsx

// Usage
<SCGFileManager
  elements={canvasElements}
  onImport={handleSCGImport}
/>
```

## 📊 Conversion Statistics

After conversion, you'll see statistics like:

```
✓ PDF converted to SCG! Extracted:
  - 45 text elements
  - 2 tables
  - 1 image
All elements are fully editable on canvas.
```

## 🔒 Security & Privacy

- All conversion happens **client-side** (in your browser)
- No PDF data is sent to external servers
- Files are processed locally
- No data retention or storage

## 🆘 Troubleshooting

### PDF Won't Convert
- **Check file size**: Must be under 10MB
- **Verify format**: Must be `.pdf` extension
- **Try re-saving**: Re-export PDF from source application

### Missing Text
- **OCR limitations**: Scanned images may not extract text
- **Font issues**: Some fonts may not be recognized
- **Manual entry**: Add text elements manually if needed

### Table Detection Issues
- **Complex layouts**: May require manual adjustment
- **Merged cells**: Check and adjust after conversion
- **Nested tables**: May need restructuring

### Performance Issues
- **Large files**: Break into smaller sections
- **Many elements**: Export/import in batches
- **Browser memory**: Close other tabs, restart browser

## 🎓 Examples

### Example 1: Grade Sheet Conversion

**Before**: PDF grade sheet with student names and scores
**After**: Editable canvas with:
- Text elements for headers
- Table for student data
- Editable grade cells
- Movable sections

### Example 2: Certificate Template

**Before**: PDF certificate with placeholder text
**After**: 
- Editable name field
- Customizable date
- Replaceable logo
- Adjustable layout

## 🚀 Future Enhancements

Planned features:
- Multi-page PDF support
- Advanced table recognition
- Form field detection
- Style transfer capabilities
- Batch conversion
- Cloud storage integration

## 📞 Support

For issues or questions:
- Check troubleshooting section above
- Review console logs for errors
- Contact development team
- Submit feature requests

## 📝 License

This feature is part of the SmartBase School Management System.

---

**Last Updated**: January 2024  
**Version**: 1.0  
**Author**: AI Development Team
