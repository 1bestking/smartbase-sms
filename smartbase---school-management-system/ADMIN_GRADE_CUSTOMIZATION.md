# 🎨 Admin Grade Sheet Customization System

## Overview
A comprehensive admin control panel that provides **full customization rights** for grade sheet design, layout, branding, and grading logic. This system empowers administrators to create grade sheets that perfectly match their school's identity and requirements.

---

## 🎯 Key Features

### ✅ Complete Visual Control
- **Color Customization**: Primary, secondary, header, table colors
- **Typography Control**: Font families, sizes for headers, body, and tables
- **Logo Management**: Position (left, center, right, custom), size control
- **Additional Images**: Place multiple images anywhere on the grade sheet
- **Watermarks**: Custom text, opacity, rotation, size

### ✅ Advanced Layout Options
- **Page Settings**: A4, Letter, Legal sizes; Portrait/Landscape orientation
- **Margins Control**: Precise control over all four margins
- **Header Customization**: Height, alignment, visibility toggles
- **Table Styling**: 4 table styles (bordered, striped, minimal, modern)
- **Footer Options**: Content, height, page numbers, QR code positioning

### ✅ Flexible Grading System
- **Calculation Methods**:
  - Weighted Average (uses period weights)
  - Simple Average (equal weights)
  - **Custom Formula** (write your own calculation)
- **Grade Scale Builder**: Define custom A-F scales with GPA mappings
- **Rounding Control**: Round up, down, or to nearest
- **Display Options**: Show/hide numeric, letter, GPA, percentage, rank
- **Pass/Fail Criteria**: Set passing scores and honor roll thresholds
- **Average Methods**: Arithmetic, weighted, median, or custom

### ✅ Complete Branding Control
- **School Name Styling**: Font size, color, weight (normal/bold/bolder)
- **Motto Customization**: Size, color, style (normal/italic)
- **Additional Text Fields**: Unlimited text fields with positioning
- **Security Features**: Hologram effects, security strips

---

## 📁 File Structure

```
smartbase---school-management-system/
│
├── components/
│   └── dashboard/
│       ├── GradeSheetSetup.tsx                    # Main setup with tabs
│       ├── AdminGradeSheetCustomizer.tsx          # NEW: Advanced customization UI
│       └── ...
│
├── utils/
│   ├── gradingCalculations.ts                     # NEW: Grading logic utilities
│   └── gradeSheetUtils.ts                         # PDF generation
│
├── types.ts                                        # UPDATED: New customization types
└── ADMIN_GRADE_CUSTOMIZATION.md                   # This documentation
```

---

## 🔧 New Types Added

### `GradeSheetCustomization`
Main container for all customization settings:
```typescript
interface GradeSheetCustomization {
  visual: VisualCustomization;
  layout: LayoutCustomization;
  grading: GradingCustomization;
  branding: BrandingCustomization;
}
```

### `VisualCustomization`
Controls colors, fonts, images, and watermarks:
```typescript
interface VisualCustomization {
  // Colors
  primaryColor: string;
  secondaryColor: string;
  headerBackgroundColor: string;
  tableHeaderColor: string;
  tableBorderColor: string;
  
  // Fonts
  headerFont: string;
  bodyFont: string;
  fontSize: { header: number; body: number; table: number };
  
  // Logo
  logoPosition: 'left' | 'center' | 'right' | 'custom';
  logoSize: { width: number; height: number };
  logoCustomPosition?: { x: number; y: number };
  
  // Images
  additionalImages: AdditionalImage[];
  
  // Watermark
  watermark?: {
    text: string;
    opacity: number;
    rotation: number;
    fontSize: number;
  };
}
```

### `LayoutCustomization`
Controls page layout and structure:
```typescript
interface LayoutCustomization {
  // Page
  pageSize: 'A4' | 'Letter' | 'Legal';
  orientation: 'portrait' | 'landscape';
  margins: { top: number; right: number; bottom: number; left: number };
  
  // Header
  headerHeight: number;
  showSchoolName: boolean;
  showLogo: boolean;
  showMotto: boolean;
  headerAlignment: 'left' | 'center' | 'right';
  
  // Body
  tableStyle: 'bordered' | 'striped' | 'minimal' | 'modern';
  showGridLines: boolean;
  rowHeight: number;
  
  // Footer
  footerHeight: number;
  footerContent: string;
  showPageNumbers: boolean;
  showQRCode: boolean;
  qrCodePosition: 'left' | 'center' | 'right';
}
```

### `GradingCustomization`
Controls calculation methods and grading logic:
```typescript
interface GradingCustomization {
  // Calculation
  calculationMethod: 'weighted' | 'average' | 'custom';
  customFormula?: string;
  
  // Grade scale
  gradeScale: GradeScaleEntry[];
  
  // Rounding
  roundingMethod: 'up' | 'down' | 'nearest';
  decimalPlaces: number;
  
  // Display
  showNumericGrade: boolean;
  showLetterGrade: boolean;
  showGPA: boolean;
  showPercentage: boolean;
  showRank: boolean;
  
  // Criteria
  passingScore: number;
  honorRollScore: number;
  
  // Average
  averageMethod: 'arithmetic' | 'weighted' | 'median' | 'custom';
  includeAllSubjects: boolean;
  excludedSubjects?: string[];
}
```

### `BrandingCustomization`
Controls school branding and text:
```typescript
interface BrandingCustomization {
  schoolName: string;
  schoolNameStyle: {
    fontSize: number;
    color: string;
    fontWeight: 'normal' | 'bold' | 'bolder';
    fontStyle: 'normal' | 'italic';
  };
  
  motto: string;
  mottoStyle: {
    fontSize: number;
    color: string;
    fontStyle: 'normal' | 'italic';
  };
  
  additionalText: CustomTextField[];
  
  // Security
  includeHologram: boolean;
  includeSecurityStrip: boolean;
  securityStripText: string;
}
```

---

## 🚀 How to Use

### For Administrators

#### 1. Access Grade Sheet Setup
```
Admin Dashboard → Grade Sheet Setup
```

#### 2. Create Basic Template (Basic Setup Tab)
1. Enter template name, academic term, year
2. Upload school logo
3. Define grade periods with weights
4. Add subjects
5. Configure signature placeholders

#### 3. Apply Advanced Customization (Advanced Customization Tab)
Click on "Advanced Customization" tab to access:

##### **Visual Tab**
- Select your school's color scheme
- Choose header and body fonts
- Adjust font sizes
- Configure logo position and size
- Add additional images with precise positioning
- Add watermark with custom opacity and rotation

##### **Layout Tab**
- Choose page size (A4/Letter/Legal)
- Set page orientation
- Adjust margins precisely
- Configure header/footer heights
- Choose table style
- Control row heights and grid lines
- Position QR codes

##### **Grading Tab**
- **Choose Calculation Method:**
  - **Weighted Average**: Uses the weights you defined in periods
  - **Simple Average**: All periods count equally
  - **Custom Formula**: Write your own formula
    - Example: `(period1 * 0.2) + (period2 * 0.3) + (exam * 0.5)`
    - Use period IDs from your structure
    - Supports: `+`, `-`, `*`, `/`, `()`
  
- **Configure Grade Scale:**
  - Add/remove grade levels
  - Define score ranges (e.g., 90-100 = A)
  - Set GPA values
  - Add descriptions and colors
  
- **Set Rounding:**
  - Choose: Up, Down, or Nearest
  - Set decimal places (0-4)
  
- **Display Options:**
  - Toggle: Numeric grade, Letter grade, GPA, Percentage, Rank
  
- **Set Criteria:**
  - Passing score (e.g., 50)
  - Honor roll score (e.g., 85)
  
- **Average Calculation:**
  - Choose: Arithmetic, Weighted, Median, Custom
  - Include/exclude specific subjects

##### **Branding Tab**
- Customize school name styling
- Style motto text
- Add unlimited custom text fields with positioning
- Enable security features (holograms, security strips)

#### 4. Save Customization
Click "Save Customization" button in each tab to apply changes.

#### 5. Preview
Click "Preview Mode" to see how your grade sheet will look with all customizations applied.

#### 6. Save Template
Click "Save Template" to finalize and save your complete grade sheet design.

---

## 📊 Grading Formulas - Examples

### Example 1: Standard Weighted Average
```
Calculation Method: Weighted Average
Period Weights: 1st Period (20%), 2nd Period (20%), Exam (60%)
```
**Result:** System automatically calculates using these weights.

### Example 2: Custom Formula
```
Calculation Method: Custom Formula
Formula: (period1 * 0.15) + (period2 * 0.15) + (period3 * 0.20) + (exam * 0.50)
```
**Result:** Uses your exact formula for final grade calculation.

### Example 3: Simple Average
```
Calculation Method: Simple Average
```
**Result:** All periods weighted equally (25% each if 4 periods).

---

## 🎨 Layout Examples

### Example 1: Traditional School
```
Visual:
- Primary Color: Navy Blue (#1e3a8a)
- Logo Position: Left
- Watermark: "OFFICIAL" at 10% opacity

Layout:
- Page Size: A4
- Orientation: Portrait
- Table Style: Bordered
- Header Alignment: Center

Grading:
- Grade Scale: A-F (90-100, 80-89, 70-79, 60-69, 0-59)
- Passing Score: 60
- Display: Numeric + Letter + GPA
```

### Example 2: Modern School
```
Visual:
- Primary Color: Teal (#14b8a6)
- Logo Position: Center
- Watermark: None

Layout:
- Page Size: Letter
- Orientation: Portrait
- Table Style: Modern
- Header Alignment: Center

Grading:
- Grade Scale: Custom 7-point scale
- Passing Score: 50
- Display: Numeric + Percentage only
```

### Example 3: International School
```
Visual:
- Primary Color: Purple (#8b5cf6)
- Logo Position: Custom (x: 30, y: 30)
- Additional Images: National flag at (500, 30)

Layout:
- Page Size: A4
- Orientation: Landscape
- Table Style: Striped
- Header Alignment: Left

Grading:
- Custom Formula: IB-style calculation
- Grade Scale: 1-7 (IB scale)
- Display: Numeric + Letter + Rank
```

---

## 🔐 Security Features

### 1. Hologram Effect
Enable visual hologram on printed grade sheets for authenticity.

### 2. Security Strip
Add a security strip with custom text (e.g., "GENUINE DOCUMENT").

### 3. QR Code
Position QR code for verification (left, center, or right).

### 4. Watermark
Add semi-transparent watermark text at any angle.

### 5. Custom Positioning
Place elements precisely to prevent forgery.

---

## 💡 Best Practices

### For Visual Design
1. **Use School Colors**: Match your school's brand identity
2. **Readable Fonts**: Avoid overly decorative fonts for body text
3. **Logo Size**: Keep logo between 60-100px for best results
4. **Watermark Opacity**: Use 10-20% opacity for watermarks
5. **Color Contrast**: Ensure text is readable against backgrounds

### For Grading Logic
1. **Test Formulas**: Always test custom formulas before publishing
2. **Clear Grade Scales**: Define non-overlapping score ranges
3. **Consistent Weights**: Ensure period weights add up to 100%
4. **Document Changes**: Keep records of grading system changes
5. **Review Rounding**: Choose rounding method that matches school policy

### For Layout
1. **Standard Sizes**: Use A4 or Letter for easy printing
2. **Adequate Margins**: Minimum 15-20mm on all sides
3. **Readable Tables**: Row height should be at least 25-30px
4. **Footer Space**: Leave room for signatures and QR code
5. **Test Printing**: Print a sample before mass distribution

---

## 🛠️ Technical Implementation

### Calculation Engine
The `gradingCalculations.ts` utility provides:
- `calculateFinalGrade()` - Main calculation function
- `calculateWeightedAverage()` - Weighted average calculator
- `calculateArithmeticAverage()` - Simple average
- `evaluateCustomFormula()` - Custom formula evaluator (secure)
- `getLetterGrade()` - Grade scale mapper
- `validateCustomFormula()` - Formula validator

### Formula Security
Custom formulas are validated to:
- Only allow mathematical operators: `+`, `-`, `*`, `/`, `()`
- Prevent code injection
- Validate all period IDs are present
- Test evaluation before saving

### Data Persistence
All customization data is saved as part of `GradeSheetTemplate`:
```typescript
{
  id: string;
  name: string;
  // ... basic fields
  customization: GradeSheetCustomization; // NEW
}
```

---

## 📝 Integration Points

### When Creating Master Grade Sheets
The system uses the customization settings to:
1. Apply calculation methods to compute final grades
2. Use grade scale to assign letter grades
3. Apply rounding rules to all scores

### When Publishing to Students/Parents
The PDF generator applies:
1. Visual customization (colors, fonts, logos)
2. Layout settings (page size, margins, positions)
3. Branding (school name, motto, additional text)
4. Security features (watermarks, holograms, QR codes)

---

## 🎓 Use Cases

### Use Case 1: Primary School
**Needs:**
- Simple grading (Pass/Fail)
- Colorful design
- Large, friendly fonts

**Configuration:**
- Grading: Simple Average, 2-point scale (Pass/Fail)
- Visual: Bright primary colors, large fonts (16pt body)
- Layout: Extra large row heights (40px)

### Use Case 2: High School
**Needs:**
- Complex weighted grading
- Professional appearance
- GPA calculation

**Configuration:**
- Grading: Weighted Average, 5-point scale (A-F with +/-)
- Visual: Professional navy/gold colors
- Layout: Standard row heights, bordered tables

### Use Case 3: International Baccalaureate School
**Needs:**
- Custom IB grading formula
- 1-7 scale
- Multiple language support (via text fields)

**Configuration:**
- Grading: Custom Formula for IB calculations
- Grade Scale: 1-7 with IB descriptions
- Branding: Add text fields for translations

---

## 🔮 Future Enhancements

- [ ] **Drag-and-Drop Layout Editor**: Visual positioning of elements
- [ ] **Template Library**: Pre-designed templates
- [ ] **Multi-Language Support**: Automatic translations
- [ ] **Theme Presets**: Quick color scheme application
- [ ] **Advanced Formulas**: Support for conditional logic
- [ ] **Import/Export**: Share templates between schools
- [ ] **Live Preview**: Real-time preview as you customize
- [ ] **Version Control**: Track template changes over time

---

## 📞 Support

For assistance with grade sheet customization:
1. Check this documentation
2. View example configurations above
3. Test in Preview Mode before saving
4. Contact school IT administrator

---

## 🏆 Summary

The Admin Grade Sheet Customization System provides:

✅ **Complete Visual Control** - Colors, fonts, images, watermarks  
✅ **Flexible Layout Options** - Page size, orientation, margins, positioning  
✅ **Custom Grading Logic** - Weighted, average, or write your own formulas  
✅ **Full Branding Rights** - School name, motto, logos, additional text  
✅ **Security Features** - Watermarks, holograms, QR codes, security strips  
✅ **Easy to Use** - Intuitive tabbed interface with preview mode  
✅ **Professional Results** - Generate beautiful, official grade sheets  

**Your school, your design, your rules!** 🎨📊✨
