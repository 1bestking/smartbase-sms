# Receipt Keywords Integration with Grade Settings

## Overview

The receipt system now fully integrates with the Report Card Keywords from the Grade Settings. This means any keywords you define in the grade settings for report cards can also be used in receipt templates, providing a unified and flexible data binding system.

## How It Works

### 1. Grade Settings Keywords

Administrators can define custom keywords in **Academics → Grade Settings → Report Card Keywords**. These keywords are designed to dynamically populate student and school information in templates.

**Default Keywords:**
- `{{studentName}}` - Student's full name
- `{{studentId}}` - Student ID number
- `{{class}}` - Student's class name
- `{{grade}}` - Student's grade level
- `{{idNumber}}` - Student ID (alternative)
- `{{parentName}}` - Parent/guardian name
- `{{parentEmail}}` - Parent email address
- `{{parentPhone}}` - Parent phone number

### 2. Receipt-Specific Keywords

In addition to grade settings keywords, the receipt system provides its own payment-specific keywords:

**Payment Information:**
- `{{receiptNumber}}` - Auto-generated receipt number (e.g., REC-000001)
- `{{receiptDate}}` - Date the receipt was issued
- `{{receiptTime}}` - Time the receipt was issued
- `{{verificationCode}}` - Security verification code
- `{{feeName}}` - Name of the fee/payment
- `{{feeCategory}}` - Category (tuition, exam, uniform, etc.)
- `{{amount}}` - Payment amount with currency
- `{{paymentMethod}}` - Payment method used
- `{{paymentReference}}` - Transaction reference/ID
- `{{paymentType}}` - Full Payment or Partial Payment
- `{{issuedBy}}` - Person who processed the payment
- `{{academicYear}}` - Academic year
- `{{term}}` - Term or semester

### 3. Custom Keywords

You can add custom keywords in Grade Settings, and they will automatically be available in receipt templates:

**Example Custom Keywords:**
- `{{schoolName}}` - School name
- `{{schoolAddress}}` - School address
- `{{schoolPhone}}` - School phone number
- `{{schoolEmail}}` - School email
- `{{schoolLogo}}` - School logo URL
- `{{principalName}}` - Principal's name
- `{{registrationNumber}}` - School registration number

## Using Keywords in Receipt Templates

### In the Designer Template Library

When creating or editing a receipt template in the Designer Template Library:

1. Add a **Text Element** to your template
2. Type your content with keywords, for example:
   ```
   OFFICIAL RECEIPT
   
   Receipt No: {{receiptNumber}}
   Date: {{receiptDate}}
   
   Student: {{studentName}}
   Class: {{class}}
   ID: {{studentId}}
   
   Payment For: {{feeName}}
   Amount: {{amount}}
   Payment Method: {{paymentMethod}}
   
   Received by: {{issuedBy}}
   
   Verification Code: {{verificationCode}}
   ```

3. Save the template
4. Select it in the Receipt Settings page

### Keyword Replacement

When a receipt is generated:
1. The system loads ALL keywords from grade settings
2. Combines them with receipt-specific keywords
3. Replaces every occurrence of keywords in the template with actual data
4. Formats special fields (dates, amounts, etc.) automatically

## Example Receipt Template

```
┌──────────────────────────────────────────┐
│         {{schoolName}}                   │
│         {{schoolAddress}}                │
│         Phone: {{schoolPhone}}           │
│                                          │
│         OFFICIAL RECEIPT                 │
│                                          │
│  Receipt No: {{receiptNumber}}           │
│  Date: {{receiptDate}}                   │
│  Time: {{receiptTime}}                   │
│                                          │
│  STUDENT INFORMATION                     │
│  Name: {{studentName}}                   │
│  ID: {{studentId}}                       │
│  Class: {{class}}                        │
│  Grade: {{grade}}                        │
│                                          │
│  PAYMENT DETAILS                         │
│  Fee: {{feeName}}                        │
│  Category: {{feeCategory}}               │
│  Amount: {{amount}}                      │
│  Method: {{paymentMethod}}               │
│  Reference: {{paymentReference}}         │
│  Type: {{paymentType}}                   │
│                                          │
│  PARENT/GUARDIAN                         │
│  Name: {{parentName}}                    │
│  Phone: {{parentPhone}}                  │
│  Email: {{parentEmail}}                  │
│                                          │
│  Academic Year: {{academicYear}}         │
│  Term: {{term}}                          │
│                                          │
│  Processed by: {{issuedBy}}              │
│                                          │
│  Verification: {{verificationCode}}      │
│                                          │
│  Thank you for your payment!             │
│                                          │
│  This is an official computer-generated  │
│  receipt. No signature required.         │
└──────────────────────────────────────────┘
```

## Data Formatting

The system automatically formats certain types of data:

### Dates and Times
- `{{receiptDate}}` → "01/15/2024"
- `{{receiptTime}}` → "10:30 AM"

### Amounts
- `{{amount}}` → "USD 500.00" (currency + formatted number)

### Payment Methods
- Raw: `bank_transfer`
- Formatted: `{{paymentMethod}}` → "Bank Transfer"

### Payment Types
- Full payment → "Full Payment"
- Partial payment → "Partial Payment"

## Setup Guide

### Step 1: Configure Grade Settings Keywords

1. Navigate to **Academics → Grade Settings**
2. Go to **Report Card Keywords** tab
3. Add any custom keywords you need for receipts
4. Click **Save Settings**

**Example Custom Keywords to Add:**
```
{{schoolName}} → "Sunshine High School"
{{schoolAddress}} → "123 Main St, City, State 12345"
{{schoolPhone}} → "+1 (555) 123-4567"
{{schoolEmail}} → "info@sunshinehigh.edu"
{{principalName}} → "Dr. Jane Smith"
```

### Step 2: Create Receipt Template

1. Navigate to **Academics → Designer → Template Library**
2. Click **New Template**
3. Set **Template Type** to "Receipt" or "Document"
4. Add text elements with keywords
5. Style your template (fonts, colors, layout)
6. Save the template

### Step 3: Select Template for Receipts

1. Navigate to **Admin → Receipts**
2. Click **Select Receipt Template**
3. Choose your template from the library
4. The template is now active

### Step 4: Configure Receipt Settings

1. Click **Settings** button in Receipts page
2. Enable auto-generation
3. Configure generation rules
4. Save settings

### Step 5: Test Receipt Generation

1. Process a test payment
2. Check that receipt is auto-generated
3. Verify all keywords are replaced correctly
4. Check formatting of dates, amounts, etc.

## Field Mapping

The system maps data from payments to keywords:

| Keyword | Payment Field | Example Value |
|---------|--------------|---------------|
| `{{studentName}}` | studentName | "John Doe" |
| `{{studentId}}` | studentId | "STU-001" |
| `{{class}}` | className | "Grade 5 A" |
| `{{grade}}` | grade | "5" |
| `{{parentName}}` | parentName | "Jane Doe" |
| `{{parentEmail}}` | parentEmail | "jane@email.com" |
| `{{parentPhone}}` | parentPhone | "+1234567890" |
| `{{receiptNumber}}` | [generated] | "REC-000001" |
| `{{receiptDate}}` | paymentDate | "01/15/2024" |
| `{{feeName}}` | feeName | "Tuition Fee - Term 1" |
| `{{feeCategory}}` | feeCategory | "tuition" |
| `{{amount}}` | amount | "USD 500.00" |
| `{{paymentMethod}}` | paymentMethod | "Cash" |
| `{{paymentReference}}` | transactionRef | "TXN-123" |
| `{{issuedBy}}` | processedByName | "Admin User" |
| `{{academicYear}}` | academicYear | "2023-2024" |
| `{{term}}` | term | "Term 1" |
| `{{verificationCode}}` | [generated] | "A7B2-K9M4-P1Q6" |

## Best Practices

### 1. Use Consistent Keywords
- Define keywords once in grade settings
- Use the same keywords across all templates (receipts, report cards, certificates)
- This ensures data consistency

### 2. Add Fallback Text
For optional fields, provide fallback:
```
Parent: {{parentName}}
[If no parent name, it will show: "Parent: "]
```

### 3. Test with Sample Data
- Create a test payment with all fields filled
- Generate a receipt and verify all keywords work
- Test with missing data (no parent email, etc.)

### 4. Format for Readability
Use proper spacing and alignment:
```
Student Name:     {{studentName}}
Student ID:       {{studentId}}
Class:            {{class}}
```

### 5. Include Essential Information
Every receipt should have:
- Receipt number
- Date and time
- Student information
- Payment details
- Verification code
- Issuer name

## Troubleshooting

### Keywords Not Replaced

**Issue:** Keywords like `{{studentName}}` appear as-is in receipt

**Solutions:**
1. Check keyword spelling matches exactly (case-sensitive)
2. Ensure keyword exists in grade settings
3. Verify template was saved after adding keywords
4. Re-select template in Receipt Settings

### Missing Data

**Issue:** Some fields show empty

**Solutions:**
1. Check that payment data includes all required fields
2. Verify student record has complete information
3. Check parent information is linked to student
4. Ensure payment processor captures all data

### Formatting Issues

**Issue:** Dates or amounts display incorrectly

**Solutions:**
1. System auto-formats dates and amounts
2. Check browser locale settings
3. Verify currency is set in payment data
4. Use standard field names (amount, receiptDate, etc.)

### Custom Keywords Not Working

**Issue:** Custom keywords from grade settings don't work

**Solutions:**
1. Ensure keywords are marked as "Active" in grade settings
2. Save grade settings after adding keywords
3. Reload receipt page after changing grade settings
4. Check that fieldName matches data source

## Advanced Usage

### Conditional Text

While direct conditionals aren't supported, you can create multiple templates for different scenarios:

- **Template 1:** Full payment receipt
- **Template 2:** Partial payment receipt
- **Template 3:** Scholarship receipt

Select different templates based on payment type.

### Multi-Language Support

Create keywords for different languages:

```
{{studentName}} - English
{{studentName_fr}} - French
{{studentName_es}} - Spanish
```

Then create language-specific templates.

### Dynamic Logos

Use image keywords for dynamic branding:

```
{{schoolLogo}} → URL to logo image
```

Add image element in template with {{schoolLogo}} as source.

## Summary

The integration of report card keywords with the receipt system provides:

✅ **Unified System** - One set of keywords for all templates
✅ **Flexibility** - Add custom keywords as needed
✅ **Consistency** - Same data mapping across school documents
✅ **Ease of Use** - Simple {{keyword}} syntax
✅ **Automatic Formatting** - Smart formatting of dates, amounts, etc.
✅ **Extensibility** - Easy to add new fields in future

By leveraging grade settings keywords, you can create professional, data-driven receipt templates that automatically populate with accurate student and payment information.
