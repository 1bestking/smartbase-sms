# Advanced Receipt Management System - User Guide

## Overview

The Advanced Receipt Management System provides automated receipt generation for school payments with full template customization, intelligent filtering rules, and notification capabilities.

## Features

✅ **Template Designer Integration** - Select professional receipt templates from the Designer Library
✅ **Auto-Generation** - Automatically generate receipts when payments are processed
✅ **Smart Filtering** - Configure which payments generate receipts based on multiple criteria
✅ **Template Preview** - Preview receipt templates before applying them
✅ **Receipt Numbering** - Customizable receipt number format with auto-increment
✅ **Email & SMS Notifications** - Send receipts via email and SMS (when configured)
✅ **Duplicate Receipts** - Automatically create parent copies
✅ **Receipt Management** - View, search, void, and export receipts

## Getting Started

### Step 1: Select a Receipt Template

1. Navigate to **Admin → Receipts** in the sidebar
2. Click the **"Select Receipt Template"** button in the header
3. You'll be taken to the Designer Template Library
4. Browse available templates and click **"Select Template"** on your preferred design
5. You'll return to the Receipts page with the template selected

The selected template will appear in a green banner showing:
- Template name
- Number of design elements
- Preview and Clear buttons

### Step 2: Configure Receipt Settings

1. Click the **"Settings"** button in the Receipts page header
2. Configure settings across three tabs:

#### General Settings Tab

**Auto-Generate Receipts**
- Toggle ON to enable automatic receipt generation
- Toggle OFF to disable (receipts must be generated manually)

**Generation Mode**
- **All Payments**: Generate receipt for every payment
- **Threshold Amount**: Only generate for payments above a certain amount
- **Selective**: Only generate for payments matching specific criteria

**Receipt Numbering**
- Prefix: Custom text before number (e.g., "REC-", "INV-")
- Starting Number: The first receipt number to use
- Current Number: Shows next receipt number that will be used

#### Filters & Rules Tab

**Important**: Filters only apply when Generation Mode is set to "Selective"

**Grade Filters**
- Select specific grades (1-12) that should generate receipts
- Leave empty to allow all grades

**Class Filters**
- Select specific classes that should generate receipts
- Classes are organized by grade
- Leave empty to allow all classes

**Fee Category Filters**
- Tuition Fees
- Exam Fees
- Uniform Fees
- Transport Fees
- Library Fees
- Sports Fees
- Other Fees

**Payment Method Filters**
- Cash
- Bank Transfer
- Cheque
- Mobile Money
- Card

#### Advanced Options Tab

**Partial Payments**
- Include Partial Payments: Generate receipts for partial payments
- Only Full Payments: Only generate receipts when full amount is paid

**Duplicate for Parent**
- Toggle ON to automatically create a parent copy of each receipt
- Parent receives their own receipt record

**Email Notification**
- Send receipt via email when generated
- Requires parent email address

**SMS Notification**
- Send receipt details via SMS when generated
- Requires parent phone number

### Step 3: Preview Your Template

1. After selecting a template, click the **"Preview"** button on the green banner
2. The template will open in full-screen preview mode
3. You'll see the exact design that will be used for receipts
4. Click **"Close Preview"** to return

### Step 4: Process Payments

Once configured, receipts will automatically generate based on your settings:

1. When a payment is processed through your payment system
2. The system checks if receipt generation is enabled
3. It applies your configured filters and rules
4. If conditions are met, a receipt is automatically created using your template
5. The receipt is saved to the database
6. Optional email/SMS notifications are sent

**Receipt Data Populated Automatically:**
- Receipt number (auto-incremented)
- Student information (name, grade, class)
- Parent information
- Payment details (amount, method, date)
- Fee information (category, name)
- Verification code (for authenticity)
- School year and term

## Managing Receipts

### View Receipts

The main Receipts page shows:
- **Statistics Cards**: Total receipts, total amount, valid receipts, voided receipts
- **Search Bar**: Quick search by receipt number, student name, or fee name
- **Filters**: Advanced filtering options
- **Receipt Table**: Complete list of all receipts

### Search & Filter

**Quick Search**
- Enter receipt number, student name, or fee name
- Click "Search" or press Enter

**Advanced Filters** (click "Filters" button)
- Date Range: From date to date
- Fee Category: Filter by specific fee type
- Payment Method: Filter by payment method
- Status: Valid, Voided, or Replaced
- Amount Range: Min and max amounts

### Actions

Each receipt has action buttons:

**Print** (printer icon)
- Opens print preview
- Generates printable receipt with template styling

**Void** (X icon, only for valid receipts)
- Mark receipt as voided
- Requires reason for voiding
- Cannot be undone

### Export Data

Click the **"Export"** button to download all receipts as CSV file containing:
- Receipt number
- Student name
- Date
- Fee category
- Amount
- Status

## Template Variables

When designing receipt templates in the Designer Library, use these variables for dynamic data:

```
{{receipt.number}} - Receipt number (e.g., REC-000001)
{{receipt.date}} - Receipt issue date
{{receipt.time}} - Receipt issue time
{{receipt.verificationCode}} - Security verification code

{{student.name}} - Student full name
{{student.id}} - Student ID
{{student.grade}} - Student grade (e.g., Grade 10)
{{student.class}} - Student class name

{{parent.name}} - Parent/guardian name

{{fee.name}} - Fee name
{{fee.category}} - Fee category (tuition, exam, etc.)

{{payment.amount}} - Payment amount with currency
{{payment.method}} - Payment method (cash, bank transfer, etc.)
{{payment.reference}} - Transaction reference number
{{payment.type}} - Full or Partial Payment

{{issuedBy.name}} - Name of person who processed payment

{{school.year}} - Academic year
{{school.term}} - Term or semester
```

## Configuration Examples

### Example 1: All Payments Generate Receipts

**Use Case**: Every payment should produce a receipt

**Settings:**
- Auto-Generate: ON
- Generation Mode: All Payments
- Email Notification: ON
- SMS Notification: ON

### Example 2: Only High-Value Payments

**Use Case**: Only payments above $100 should generate receipts

**Settings:**
- Auto-Generate: ON
- Generation Mode: Threshold Amount
- Threshold: 100
- Email Notification: ON

### Example 3: Only Tuition for Grades 9-12

**Use Case**: Only generate receipts for tuition fees for high school students

**Settings:**
- Auto-Generate: ON
- Generation Mode: Selective
- Grade Filters: 9, 10, 11, 12
- Fee Category Filters: Tuition Fees (checked)
- Email Notification: ON

### Example 4: Cash and Mobile Money Only

**Use Case**: Only generate receipts for cash and mobile money payments

**Settings:**
- Auto-Generate: ON
- Generation Mode: Selective
- Payment Method Filters: Cash (checked), Mobile Money (checked)
- Duplicate for Parent: ON

## Receipt Verification

Each receipt includes a unique verification code for authenticity:

**Format**: XXXX-XXXX-XXXX (12 alphanumeric characters with dashes)
**Example**: A7B2-K9M4-P1Q6

Parents or auditors can verify receipt authenticity by:
1. Checking the verification code format
2. Contacting school administration with the code
3. Cross-referencing with the receipt number

## Best Practices

### 1. Design Professional Templates
- Include school logo and letterhead
- Use clear, readable fonts
- Include all required information fields
- Add school contact information
- Include payment terms and conditions

### 2. Configure Appropriate Filters
- Use "All Payments" mode for small schools with few transactions
- Use "Selective" mode for large schools to control receipt volume
- Set threshold amounts based on your accounting needs
- Consider excluding partial payments if not needed

### 3. Enable Notifications Wisely
- Enable email for important payment categories
- Use SMS sparingly to manage costs
- Ensure parent contact information is current
- Test notifications before enabling for all payments

### 4. Regular Receipt Management
- Periodically review generated receipts
- Export receipts for accounting records
- Keep templates updated with current school information
- Monitor receipt numbering sequence

### 5. Train Staff
- Ensure payment processors understand the system
- Train staff on voiding receipts properly
- Establish procedures for manual receipt generation
- Create backup procedures for system issues

## Troubleshooting

### Receipts Not Generating

**Check:**
1. Is auto-generation enabled in settings?
2. Is a template selected?
3. Does the payment meet filter criteria?
4. Are there any error messages in the system logs?

**Solutions:**
- Enable auto-generation in Settings
- Select a template from Designer Library
- Adjust filters to include the payment type
- Check that template still exists

### Wrong Data in Receipts

**Check:**
1. Is template using correct variables?
2. Is payment data complete?
3. Are template bindings configured properly?

**Solutions:**
- Update template with correct {{variables}}
- Ensure payment forms capture all required data
- Review template design in Designer Library

### Email/SMS Not Sending

**Check:**
1. Are notifications enabled in settings?
2. Is parent contact information correct?
3. Is email/SMS service configured?

**Solutions:**
- Enable notifications in Advanced Options
- Update parent contact details
- Contact system administrator for service configuration

### Receipt Numbers Skipping

**Normal Behavior:**
- Numbers increment even if generation fails
- Ensures unique receipt numbers
- Prevents duplicate numbers

**If Problematic:**
- Contact system administrator
- Manual adjustment may be needed in database

## Developer Integration

For developers integrating payment systems with automatic receipt generation:

```typescript
import { usePaymentWithReceipt } from '../hooks/usePaymentWithReceipt';

function PaymentForm() {
  const { processPayment, lastReceipt } = usePaymentWithReceipt();
  
  const handlePayment = async (formData) => {
    // Process payment
    const paymentData = {
      id: payment.id,
      studentId: formData.studentId,
      studentName: formData.studentName,
      // ... other payment fields
    };
    
    // Auto-generate receipt
    const receipt = await processPayment(paymentData);
    
    if (receipt) {
      console.log('Receipt generated:', receipt.receiptNumber);
    }
  };
}
```

See `usePaymentWithReceipt.ts` for complete integration guide.

## Database Collections

**Receipt Settings**: `schools/{schoolId}/receiptSettings`
- Stores configuration for automatic generation
- One document per school

**Receipts**: `schools/{schoolId}/receipts`
- Stores all generated receipts
- Each receipt is a separate document

**Templates**: `schools/{schoolId}/templates`
- Stores receipt templates from Designer Library
- Shared with other template types

## Support

For additional help:
1. Check system documentation
2. Contact school IT administrator
3. Review error logs in browser console
4. Submit support ticket with:
   - Description of issue
   - Steps to reproduce
   - Screenshots if applicable
   - Error messages

## Summary

The Advanced Receipt Management System streamlines receipt generation with:
- Easy template selection from Designer Library
- Powerful configuration options
- Automatic generation based on rules
- Complete receipt management tools

Follow this guide to set up and use the system effectively for your school's needs.
