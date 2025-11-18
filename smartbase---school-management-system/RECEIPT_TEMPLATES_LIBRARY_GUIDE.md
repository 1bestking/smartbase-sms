# Receipt Templates for Designer Page - Complete Guide

## Overview

This guide explains how to add **4 professional receipt templates** to your Designer Page Template Library, making them available for admins to select, customize, and use for payment receipts.

## 📦 What's Included

### Four Professional Receipt Templates

1. **Classic Professional Receipt**
   - Traditional formal layout
   - Blue header with white text
   - Organized sections for student, payment, and parent info
   - Perfect for tuition and exam fees
   - **Elements:** 41 components

2. **Modern Minimalist Receipt**
   - Clean, contemporary design
   - Card-based layout
   - Emphasis on readability
   - Great for general use
   - **Elements:** 19 components

3. **Detailed Itemized Receipt**
   - Comprehensive breakdown
   - Table-style presentation
   - Professional border design
   - Ideal for multiple fees
   - **Elements:** 36 components

4. **Compact Simple Receipt**
   - Space-efficient design
   - Quick printout format
   - Color-coded sections
   - Perfect for small fees
   - **Elements:** 32 components

## 🎨 Available Keywords

All templates use these dynamic keywords that get replaced with real data:

### Student Information
- `{{studentName}}` - Full name
- `{{studentId}}` - Student ID number
- `{{class}}` - Class name
- `{{grade}}` - Grade level

### Payment Information
- `{{receiptNumber}}` - Auto-generated receipt number
- `{{receiptDate}}` - Issue date
- `{{receiptTime}}` - Issue time (Template 4)
- `{{amount}}` - Payment amount with currency
- `{{feeName}}` - Fee description
- `{{feeCategory}}` - Fee category
- `{{paymentMethod}}` - Payment method
- `{{paymentReference}}` - Transaction reference

### Parent/Guardian
- `{{parentName}}` - Guardian name
- `{{parentPhone}}` - Guardian phone
- `{{parentEmail}}` - Guardian email

### School & Administrative
- `{{schoolName}}` - School name
- `{{schoolAddress}}` - School address
- `{{schoolPhone}}` - School phone
- `{{schoolEmail}}` - School email
- `{{academicYear}}` - Academic year
- `{{term}}` - Term/semester
- `{{issuedBy}}` - Issuer name
- `{{verificationCode}}` - Security verification code

## 🚀 Installation Methods

### Method 1: Programmatic Addition (Recommended)

Use the provided script to add all templates at once:

```typescript
import { addReceiptTemplates } from './scripts/addReceiptTemplates';

// Replace with your actual values
const SCHOOL_ID = 'your-school-id';
const ADMIN_ID = 'your-admin-uid';
const ADMIN_NAME = 'Admin Name';

await addReceiptTemplates(SCHOOL_ID, ADMIN_ID, ADMIN_NAME);
```

**Steps:**
1. Open `scripts/addReceiptTemplates.ts`
2. Uncomment the example usage section at the bottom
3. Replace placeholder values with your school's information
4. Run: `npm run add-receipt-templates` or `ts-node scripts/addReceiptTemplates.ts`

### Method 2: Admin UI Integration

Add a button in your admin panel to import templates:

```tsx
import { addReceiptTemplates } from '../scripts/addReceiptTemplates';
import { useAuth } from '../context/AuthContext';

function AdminPanel() {
  const { user } = useAuth();
  
  const handleAddReceiptTemplates = async () => {
    if (!user?.schoolId || !user?.uid) {
      alert('User information not available');
      return;
    }
    
    try {
      await addReceiptTemplates(
        user.schoolId,
        user.uid,
        user.displayName || 'Admin'
      );
      alert('Receipt templates added successfully!');
    } catch (error) {
      console.error('Error adding templates:', error);
      alert('Failed to add receipt templates');
    }
  };

  return (
    <button onClick={handleAddReceiptTemplates}>
      Add Receipt Templates to Library
    </button>
  );
}
```

### Method 3: Manual Firestore Addition

If you prefer to add templates manually:

1. Import the template data from `data/receiptTemplates.ts`
2. Use Firestore console or your own script
3. Add to `spreadsheetTemplates` collection with this structure:

```javascript
{
  schoolId: "your-school-id",
  name: "Classic Professional Receipt",
  description: "Traditional formal receipt...",
  type: "receipt",
  category: "receipt",
  visibility: "visible",
  elements: [...], // Array of template elements
  pageSize: { width: 800, height: 1000 },
  createdBy: "admin-uid",
  createdByName: "Admin Name",
  createdAt: new Date(),
  lastModified: new Date(),
  elementsCount: 41,
  isTemplate: true,
  templateType: "receipt"
}
```

## 📂 File Structure

```
smartbase---school-management-system/
├── data/
│   └── receiptTemplates.ts          # Template definitions
├── scripts/
│   └── addReceiptTemplates.ts       # Import script
└── RECEIPT_TEMPLATES_LIBRARY_GUIDE.md  # This file
```

## 🎯 How Admins Will Use These Templates

### Step 1: Access Template Library
```
Academics → Designer → Template Library
```

### Step 2: Select a Receipt Template
- Templates appear in the library with visibility: "visible"
- Filter by category: "receipt"
- Preview available (if implemented)

### Step 3: Customize the Template
- Click on any template to open in designer
- Edit text, colors, fonts, positioning
- Add or remove elements
- Adjust layout to match school branding

### Step 4: Add Custom Keywords
```
Academics → Grade Settings → Report Card Keywords
```
Add custom school-specific keywords:
- `{{schoolLogo}}`
- `{{principalName}}`
- `{{schoolMotto}}`
- `{{bankDetails}}`

### Step 5: Save as New Template
- Save customized version with a new name
- Set visibility to "visible" for staff access
- Can be set as default for specific fee categories

### Step 6: Use in Receipt System
```
Admin → Receipts → Settings → Select Receipt Template
```
- Choose the customized template
- Enable auto-generation on payment
- Receipts will use the selected template

## 🎨 Template Previews

### Template 1: Classic Professional
```
┌────────────────────────────────────┐
│  [Blue Header with School Name]   │
│  School Address | Contact Info     │
├────────────────────────────────────┤
│     OFFICIAL RECEIPT               │
│  Receipt No: REC-001  Date: 1/15  │
├────────────────────────────────────┤
│  STUDENT INFORMATION               │
│  Name: John Doe    Class: 5A       │
│  ID: STU-001       Grade: 5        │
├────────────────────────────────────┤
│  PAYMENT DETAILS                   │
│  Fee: Tuition - Term 1             │
│  Amount: $500.00 (Cash)            │
├────────────────────────────────────┤
│  PARENT/GUARDIAN INFORMATION       │
│  Name: Jane Doe    Phone: +123     │
├────────────────────────────────────┤
│  [Gray Footer with Verification]   │
└────────────────────────────────────┘
```

### Template 2: Modern Minimalist
```
┌────────────────────────────────────┐
│  School Name                       │
│  Payment Receipt                   │
│  ┌──────────┐  ┌──────────┐       │
│  │ STUDENT  │  │ PAYMENT  │       │
│  │ John Doe │  │ $500.00  │       │
│  │ ID: 001  │  │ Tuition  │       │
│  └──────────┘  └──────────┘       │
│  2023-2024 • Term 1                │
│  ────────────────────────────      │
│  Verification: ABC123              │
└────────────────────────────────────┘
```

### Template 3: Detailed Itemized
```
┌────────────────────────────────────┐
│ ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓   │
│ ┃ School Name      RECEIPT   ┃   │
│ ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛   │
│  BILLED TO:                        │
│  John Doe (STU-001)                │
│  Class 5A | Grade 5                │
│  ┌──────────┬──────────┬──────┐   │
│  │DESCRIPTION│CATEGORY  │AMOUNT│   │
│  ├──────────┼──────────┼──────┤   │
│  │Tuition   │Education │$500  │   │
│  └──────────┴──────────┴──────┘   │
│  ┏━━━━━━━━━━━━━━━━━━━┓            │
│  ┃ TOTAL PAID: $500  ┃            │
│  ┗━━━━━━━━━━━━━━━━━━━┛            │
│  Payment Method: Cash              │
│  Reference: TXN-123456             │
│  VERIFICATION CODE: A7B2K9         │
└────────────────────────────────────┘
```

### Template 4: Compact Simple
```
┌────────────────────────────────────┐
│ ████████████████████████████████  │
│  School Name                       │
│  Address • Phone      ┌────────┐  │
│  Date: 01/15/2024    │RECEIPT │  │
│                      │REC-001 │  │
│  ┌──────────────────────────────┐ │
│  │ STUDENT: John Doe (STU-001) │ │
│  │ Class 5A • Grade 5          │ │
│  │──────────────────────────────│ │
│  │ PAYMENT: Tuition Fee        │ │
│  │ Category: Education  $500   │ │
│  │──────────────────────────────│ │
│  │ Paid via: Cash              │ │
│  │ Ref: TXN-123456             │ │
│  │ Guardian: Jane Doe          │ │
│  └──────────────────────────────┘ │
│  Verification: ABC123              │
│  Thank you!                        │
│ ████████████████████████████████  │
└────────────────────────────────────┘
```

## ✅ Verification Checklist

After adding templates, verify:

### In Firestore Console
- [ ] Templates exist in `spreadsheetTemplates` collection
- [ ] Each template has `visibility: "visible"`
- [ ] Each template has `type: "receipt"`
- [ ] Each template has `category: "receipt"`
- [ ] All templates have the correct `schoolId`

### In Designer Page
- [ ] Templates appear in Template Library
- [ ] Can filter by "receipt" category
- [ ] Templates can be opened in designer
- [ ] All elements are properly positioned
- [ ] Colors and fonts display correctly

### In Admin Receipt Settings
- [ ] Templates appear in selection dropdown
- [ ] Can be set as default template
- [ ] Keywords are recognized
- [ ] Preview renders correctly (if implemented)

## 🔧 Troubleshooting

### Templates Not Showing in Library

**Problem:** Templates added but not visible in designer

**Solutions:**
1. Check `visibility` field is set to `"visible"`, not `"blocked"`
2. Verify `schoolId` matches current user's school
3. Refresh the page / clear cache
4. Check browser console for errors

```typescript
// Fix visibility in Firestore
await updateDoc(doc(db, 'spreadsheetTemplates', templateId), {
  visibility: 'visible'
});
```

### Keywords Not Replacing

**Problem:** Keywords show as `{{keyword}}` instead of actual data

**Solutions:**
1. Ensure keywords are added in Report Card Keywords section
2. Verify keyword spelling (case-sensitive)
3. Check receipt generation service is processing keywords
4. Confirm payment data includes all required fields

### Template Layout Issues

**Problem:** Elements overlapping or misaligned

**Solutions:**
1. Check element coordinates (x, y positions)
2. Verify page size is consistent (800x1000)
3. Adjust element positions in designer
4. Test on different screen sizes

### Firestore Permission Errors

**Problem:** "Permission denied" when adding templates

**Solutions:**
1. Check Firestore rules allow template creation
2. Verify user has admin role
3. Ensure authentication is valid
4. Review security rules for `spreadsheetTemplates` collection

```javascript
// Firestore rule example
match /spreadsheetTemplates/{templateId} {
  allow read: if request.auth != null;
  allow write: if request.auth != null && 
    (get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin' ||
     get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'superAdmin');
}
```

## 🎓 Customization Tips for Admins

### Color Schemes
Templates use professional color palettes. Admins can customize:
- **Blue Theme:** `#1e40af`, `#3b82f6` (Classic, Detailed)
- **Green Theme:** `#059669`, `#10b981` (Modern, Compact)
- Adjust to match school colors

### Adding School Logo
1. Upload logo to school assets
2. Add keyword: `{{schoolLogo}}`
3. Replace header text element with image element
4. Set image source to logo URL

### Multi-Language Support
Add translations for static text:
```typescript
{
  content: 'OFFICIAL RECEIPT', // English
  // Or
  content: 'REÇU OFFICIEL',    // French
  // Or
  content: 'إيصال رسمي',        // Arabic
}
```

### Custom Watermarks
Add watermark for security:
```typescript
{
  id: 'watermark',
  type: 'text',
  x: 200,
  y: 500,
  content: 'OFFICIAL',
  fontSize: 80,
  color: 'rgba(0, 0, 0, 0.05)',
  rotation: -45
}
```

## 📊 Analytics & Usage

Track template usage:
```typescript
// When template is selected
await updateDoc(doc(db, 'spreadsheetTemplates', templateId), {
  usageCount: increment(1),
  lastUsedAt: serverTimestamp()
});
```

Popular metrics to monitor:
- Most used template
- Customization frequency
- Receipt generation count per template
- User preferences by fee category

## 🔐 Security Considerations

### Verification Codes
All templates include verification codes for authenticity:
- Auto-generated 8-character code
- Unique per receipt
- Can be validated manually
- Stored with receipt record

### Immutable Receipts
Once generated, receipts should not be editable:
- Templates define structure
- Data populated at generation time
- Original remains unchanged
- Audit trail maintained

## 🚀 Advanced Features (Future Enhancements)

### QR Code Integration
Add QR code element for digital verification:
```typescript
{
  id: 'qr-code',
  type: 'qrcode',
  x: 650,
  y: 650,
  width: 100,
  height: 100,
  content: '{{verificationCode}}'
}
```

### Barcode Support
Linear barcode for receipt numbers:
```typescript
{
  id: 'barcode',
  type: 'barcode',
  x: 50,
  y: 950,
  width: 200,
  height: 40,
  content: '{{receiptNumber}}'
}
```

### Dynamic Tables
For itemized fees:
```typescript
{
  id: 'fee-table',
  type: 'table',
  x: 50,
  y: 400,
  columns: [
    { header: 'Item', field: 'feeName' },
    { header: 'Qty', field: 'quantity' },
    { header: 'Amount', field: 'amount' }
  ]
}
```

## 📞 Support & Resources

### Documentation References
- **Receipt Keywords:** `RECEIPT_KEYWORDS_QUICK_REFERENCE.md`
- **Receipt System:** `RECEIPT_SYSTEM_COMPLETE.md`
- **Designer Guide:** `ADVANCED_CANVAS_EDITOR_GUIDE.md`
- **Template Library:** `TEMPLATE_LIBRARY_EDITING.md`

### Common Questions

**Q: Can I create my own receipt template from scratch?**  
A: Yes! Use the Designer page to create a new template, add elements, and save it to the library.

**Q: How do I make a template the default for all receipts?**  
A: Go to Admin → Receipts → Settings, select the template, and click "Set as Default".

**Q: Can students access these templates?**  
A: No, templates are admin-only. Students only see generated receipts based on these templates.

**Q: What happens to old receipts if I change the template?**  
A: Old receipts remain unchanged. Template changes only affect new receipts going forward.

## ✨ Summary

**What You Have:**
- ✅ 4 professional, ready-to-use receipt templates
- ✅ Comprehensive keyword support
- ✅ Easy installation script
- ✅ Full customization capability
- ✅ Complete documentation

**Next Steps:**
1. Run the import script to add templates
2. Verify templates appear in Designer Library
3. Customize templates with school branding
4. Set default template in Receipt Settings
5. Test with sample payment

**Time to Complete:** 15-30 minutes

---

**Version:** 1.0.0  
**Created:** 2025-01-13  
**Status:** ✅ Production Ready  
**Templates Included:** 4  
**Total Keywords:** 25+  

🎉 **Ready to enhance your receipt system!**
