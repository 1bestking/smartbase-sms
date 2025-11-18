# SCG System Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     User Interface Layer                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────┐         ┌──────────────┐                      │
│  │ AI Designer  │         │ SCG File Mgr │                      │
│  │   Button     │         │   Button     │                      │
│  └──────┬───────┘         └──────┬───────┘                      │
│         │                        │                               │
│         v                        v                               │
│  ┌──────────────────────────────────────────┐                   │
│  │        Designer Header Toolbar           │                   │
│  └──────────────────────────────────────────┘                   │
│                                                                   │
└───────────────────────┬───────────────────────────────────────┬─┘
                        │                                       │
                        v                                       v
┌───────────────────────────────────┐     ┌───────────────────────────┐
│      AI Designer Modal            │     │   SCG File Manager Menu   │
├───────────────────────────────────┤     ├───────────────────────────┤
│  • Upload PDF/Image               │     │  • Export as SCG          │
│  • Preview Display                │     │  • Import SCG File        │
│  • Progress Bar                   │     │  • Element Count          │
│  • Convert Button                 │     │  • Format Info            │
└───────────┬───────────────────────┘     └───────────────────────────┘
            │                                         │
            │ PDF Selected                            │
            v                                         v
┌───────────────────────────────────────────────────────────────────┐
│                   Processing Layer                                 │
├───────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐│
│  │           pdfToSCGConverter.ts (Core Engine)                 ││
│  ├──────────────────────────────────────────────────────────────┤│
│  │                                                              ││
│  │  convertPDFToSCG()                                          ││
│  │    ├─> Load PDF with PDF.js                                ││
│  │    ├─> Extract Text Content                                ││
│  │    ├─> Group Text into Blocks                              ││
│  │    ├─> Detect Tables                                       ││
│  │    ├─> Render Background Image                             ││
│  │    └─> Create Canvas Elements                              ││
│  │                                                              ││
│  │  exportSCGToJSON() / importSCGFromJSON()                    ││
│  │    ├─> Serialize Elements                                   ││
│  │    ├─> Add Metadata                                         ││
│  │    └─> Generate JSON                                        ││
│  │                                                              ││
│  │  validatePDFFile()                                          ││
│  │    ├─> Check Extension                                      ││
│  │    └─> Validate Size                                        ││
│  │                                                              ││
│  └──────────────────────────────────────────────────────────────┘│
│                                                                     │
└─────────────────────────┬─────────────────────────────────────────┘
                          │
                          v
┌───────────────────────────────────────────────────────────────────┐
│                     Data Layer                                     │
├───────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Canvas Elements (Memory)                                          │
│  ┌──────────────┬──────────────┬──────────────┐                  │
│  │ Text Element │Table Element │Image Element │                  │
│  ├──────────────┼──────────────┼──────────────┤                  │
│  │ • content    │ • data[][]   │ • src        │                  │
│  │ • x, y, w, h │ • colWidths  │ • x, y, w, h │                  │
│  │ • fontSize   │ • rowHeights │ • locked     │                  │
│  │ • color      │ • headers    │ • opacity    │                  │
│  └──────────────┴──────────────┴──────────────┘                  │
│                          │                                         │
│                          v                                         │
│  SCG File Format (.scg - JSON)                                    │
│  {                                                                 │
│    "version": "1.0",                                              │
│    "format": "SCG",                                               │
│    "timestamp": "...",                                            │
│    "elements": [...]                                              │
│  }                                                                 │
│                                                                     │
└───────────────────────────────────────────────────────────────────┘
```

## Data Flow Diagram

```
┌──────────────┐
│  PDF Upload  │
└──────┬───────┘
       │
       v
┌──────────────────────────────────────────┐
│  Step 1: PDF.js Processing               │
│  • Load PDF document                     │
│  • Get page viewport                     │
│  • Extract text content with positions   │
└──────┬───────────────────────────────────┘
       │
       v
┌──────────────────────────────────────────┐
│  Step 2: Text Grouping                   │
│  • Group by Y-coordinate (lines)         │
│  • Sort by X-coordinate                  │
│  • Merge adjacent words                  │
│  • Create text blocks                    │
└──────┬───────────────────────────────────┘
       │
       v
┌──────────────────────────────────────────┐
│  Step 3: Table Detection                 │
│  • Analyze text alignment                │
│  • Find rows with multiple columns       │
│  • Group consecutive rows                │
│  • Build table structure                 │
└──────┬───────────────────────────────────┘
       │
       v
┌──────────────────────────────────────────┐
│  Step 4: Background Rendering            │
│  • Render PDF page to canvas             │
│  • Convert to PNG data URL               │
│  • Set low opacity (15%)                 │
│  • Add as locked layer                   │
└──────┬───────────────────────────────────┘
       │
       v
┌──────────────────────────────────────────┐
│  Step 5: Element Creation                │
│  • Generate unique IDs                   │
│  • Set positions and dimensions          │
│  • Apply formatting                      │
│  • Add to canvas                         │
└──────┬───────────────────────────────────┘
       │
       v
┌──────────────────────────────────────────┐
│  Output: Editable Canvas Elements        │
│  ✓ Text elements                         │
│  ✓ Table elements                        │
│  ✓ Background image                      │
└──────────────────────────────────────────┘
```

## Component Interaction

```
┌─────────────────────────────────────────────────────────────┐
│                    Template Designer                         │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              DesignerHeader Component                  │ │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐            │ │
│  │  │   Save   │  │SCG Files │  │AI Design │            │ │
│  │  └──────────┘  └────┬─────┘  └────┬─────┘            │ │
│  └───────────────────────┼─────────────┼─────────────────┘ │
│                          │             │                    │
│        ┌─────────────────┘             └────────────┐      │
│        │                                            │      │
│        v                                            v      │
│  ┌─────────────────┐                    ┌──────────────┐  │
│  │ SCGFileManager  │                    │ AIDesigner   │  │
│  │   Component     │                    │  Component   │  │
│  ├─────────────────┤                    ├──────────────┤  │
│  │ • Export SCG    │                    │ • Upload PDF │  │
│  │ • Import SCG    │◄───────┐           │ • Convert    │  │
│  └─────────────────┘        │           └──────┬───────┘  │
│                              │                  │          │
│                              │   SCG Elements   │          │
│                              └──────────────────┘          │
│                                                             │
│  ┌────────────────────────────────────────────────────────┐│
│  │                   Canvas Area                          ││
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐            ││
│  │  │  Text    │  │  Table   │  │  Image   │            ││
│  │  │ Element  │  │ Element  │  │ Element  │            ││
│  │  └──────────┘  └──────────┘  └──────────┘            ││
│  └────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────┘
```

## File Structure

```
smartbase---school-management-system/
│
├── utils/
│   └── pdfToSCGConverter.ts          ← Core conversion engine
│
├── components/
│   └── dashboard/
│       └── academics/
│           └── designer/
│               ├── AIDesigner.tsx              ← Enhanced with PDF support
│               ├── SCGFileManager.tsx          ← New SCG file handler
│               └── DesignerHeader.tsx          ← Integrated components
│
└── docs/
    ├── QUICK_START_PDF_TO_SCG.md               ← User guide
    ├── PDF_TO_SCG_IMPLEMENTATION_SUMMARY.md    ← Implementation details
    └── SCG_SYSTEM_ARCHITECTURE.md              ← This file
```

## Technology Stack

```
┌────────────────────────────────────────┐
│         Frontend Framework             │
│              React.js                  │
│           TypeScript                   │
└────────────────┬───────────────────────┘
                 │
    ┌────────────┼────────────┐
    │            │            │
    v            v            v
┌─────────┐ ┌─────────┐ ┌─────────┐
│ PDF.js  │ │Tesseract│ │ Canvas  │
│         │ │  .js    │ │   API   │
│ Parse & │ │         │ │         │
│ Render  │ │  OCR    │ │ Render  │
└─────────┘ └─────────┘ └─────────┘
```

## Key Algorithms

### 1. Text Block Grouping
```
For each text item:
  ├─ Find existing line with similar Y-coordinate
  │   ├─ If found: Add to existing line
  │   └─ If not: Create new line
  └─ Sort items in line by X-coordinate
```

### 2. Table Detection
```
For each text block:
  ├─ Group blocks by similar Y (rows)
  ├─ Count columns in each row
  ├─ If row has ≥2 columns:
  │   ├─ Add to current table
  │   └─ Continue scanning
  └─ Else:
      └─ End current table if ≥2 rows
```

### 3. Element Creation
```
Create unique ID (timestamp-based)
Set position (x, y from PDF coordinates)
Set dimensions (width, height)
Apply formatting (font, size, color)
Add metadata (type, locked, opacity)
Push to elements array
```

## Performance Optimization

```
┌─────────────────────────────────────┐
│      Optimization Strategies        │
├─────────────────────────────────────┤
│                                     │
│  1. Lazy Loading                    │
│     • Load pages on demand          │
│     • Progressive rendering         │
│                                     │
│  2. Web Workers                     │
│     • Offload heavy processing      │
│     • Non-blocking UI               │
│                                     │
│  3. Caching                         │
│     • Cache parsed PDFs             │
│     • Reuse converted elements      │
│                                     │
│  4. Compression                     │
│     • Compress SCG files            │
│     • Optimize images               │
│                                     │
└─────────────────────────────────────┘
```

## Security Model

```
┌────────────────────────────────────┐
│        Security Layers             │
├────────────────────────────────────┤
│                                    │
│  ✓ Client-side processing only    │
│  ✓ No server uploads               │
│  ✓ No data retention               │
│  ✓ Local file handling             │
│  ✓ Input validation                │
│  ✓ File size limits (10MB)         │
│  ✓ Extension checking              │
│                                    │
└────────────────────────────────────┘
```

## Scaling Considerations

```
Current Limitations:
├─ Single page processing
├─ 10MB file size limit
├─ Client-side only
└─ Browser memory constraints

Future Scaling:
├─ Multi-page support
├─ Server-side processing option
├─ Batch conversion
├─ Cloud storage integration
└─ CDN for large files
```

---

**Version**: 1.0  
**Last Updated**: January 2025  
**Maintainer**: Development Team
