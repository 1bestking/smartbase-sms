# Receipt Templates - Quick Start Guide

## 🎯 What is This?

Four professional, ready-to-use **receipt templates** that can be added to your Designer Page Template Library. Admins can then select, customize, and use these templates for generating payment receipts.

## 📦 Templates Included

1. **Classic Professional Receipt** - Traditional formal layout (41 elements)
2. **Modern Minimalist Receipt** - Clean contemporary design (19 elements)
3. **Detailed Itemized Receipt** - Comprehensive breakdown (36 elements)
4. **Compact Simple Receipt** - Space-efficient format (32 elements)

## ⚡ 5-Minute Setup

### Option 1: Run the Import Script

```bash
# 1. Navigate to your project
cd smartbase---school-management-system

# 2. Edit scripts/addReceiptTemplates.ts
# Uncomment lines 74-88 and replace:
#   - SCHOOL_ID with your school ID
#   - ADMIN_ID with your admin UID
#   - ADMIN_NAME with your admin name

# 3. Run the script
npx ts-node scripts/addReceiptTemplates.ts

# Or add to package.json:
# "scripts": {
#   "add-receipt-templates": "ts-node scripts/addReceiptTemplates.ts"
# }
# Then run: npm run add-receipt-templates
```

### Option 2: Add via Admin Panel

Add this button to your admin panel:

```tsx
import { addReceiptTemplates } from '../scripts/addReceiptTemplates';
import { useAuth } from '../context/AuthContext';

function YourAdminComponent() {
  const { user } = useAuth();
  
  const handleAddTemplates = async () => {
    try {
      await addReceiptTemplates(
        user.schoolId!,
        user.uid!,
        user.displayName || 'Admin'
      );
      alert('✅ Templates added successfully!');
    } catch (error) {
      alert('❌ Failed to add templates');
    }
  };

  return (
    <button onClick={handleAddTemplates}>
      Add Receipt Templates
    </button>
  );
}
```

## ✅ Verification (30 seconds)

After running the import:

1. Go to: **Academics → Designer → Template Library**
2. Look for 4 new receipt templates
3. Click any template to open in designer
4. Verify all elements display correctly

## 🎨 Available Keywords

All templates support these dynamic fields:

### Student & Payment
- `{{studentName}}`, `{{studentId}}`, `{{class}}`, `{{grade}}`
- `{{receiptNumber}}`, `{{receiptDate}}`, `{{amount}}`
- `{{feeName}}`, `{{feeCategory}}`, `{{paymentMethod}}`

### Parent & School
- `{{parentName}}`, `{{parentPhone}}`, `{{parentEmail}}`
- `{{schoolName}}`, `{{schoolAddress}}`, `{{schoolPhone}}`
- `{{academicYear}}`, `{{term}}`, `{{issuedBy}}`
- `{{verificationCode}}` (security)

## 🚀 How Admins Use Them

### Basic Usage (5 minutes)
1. **Select:** Academics → Designer → Template Library → Choose a receipt template
2. **Customize:** Edit colors, fonts, positioning, add school logo
3. **Save:** Save as new template with your school's name
4. **Set Default:** Admin → Receipts → Settings → Select template

### Advanced Customization (15 minutes)
1. **Add Keywords:** Academics → Grade Settings → Report Card Keywords
   - Add: `{{schoolLogo}}`, `{{principalName}}`, etc.
2. **Customize Layout:** Adjust element positions, colors, fonts
3. **Add Branding:** Include school colors, logo, motto
4. **Test:** Create test payment to verify receipt generation

## 📊 Template Comparison

| Template | Best For | Style | Elements | Size |
|----------|----------|-------|----------|------|
| Classic Professional | Tuition, Exam Fees | Traditional, Formal | 41 | Standard |
| Modern Minimalist | General Use | Contemporary, Clean | 19 | Compact |
| Detailed Itemized | Multiple Fees | Comprehensive | 36 | Detailed |
| Compact Simple | Quick Printouts | Space-efficient | 32 | Small |

## 🔧 Troubleshooting

### Templates Not Visible?
```typescript
// Check Firestore: visibility should be "visible"
await updateDoc(doc(db, 'spreadsheetTemplates', templateId), {
  visibility: 'visible'
});
```

### Keywords Not Replacing?
1. Add keywords in: Academics → Grade Settings → Report Card Keywords
2. Verify spelling (case-sensitive)
3. Ensure payment data includes all required fields

### Permission Denied?
Check Firestore rules allow template creation for admins

## 📚 Full Documentation

- **Complete Guide:** `RECEIPT_TEMPLATES_LIBRARY_GUIDE.md`
- **Keywords Reference:** `RECEIPT_KEYWORDS_QUICK_REFERENCE.md`
- **Receipt System:** `RECEIPT_SYSTEM_COMPLETE.md`

## 💡 Pro Tips

- **Start with Classic Professional** - Most versatile for schools
- **Customize colors** to match your school branding
- **Test first** with sample payment before going live
- **Create variations** for different fee categories
- **Use keywords** for dynamic, personalized receipts

## 🎉 Quick Win

Complete these 3 steps for instant results:

1. **Run:** `npx ts-node scripts/addReceiptTemplates.ts`
2. **Verify:** Check Designer → Template Library
3. **Customize:** Edit one template with school name/logo

**Time:** 5-10 minutes  
**Result:** Professional receipt templates ready to use!

---

**Need Help?** See `RECEIPT_TEMPLATES_LIBRARY_GUIDE.md` for detailed instructions

**Version:** 1.0.0 | **Status:** ✅ Production Ready | **Templates:** 4
