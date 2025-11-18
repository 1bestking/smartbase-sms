# Receipt Keywords - Quick Reference

## All Available Keywords

### Student Information
| Keyword | Data | Example |
|---------|------|---------|
| `{{studentName}}` | Student full name | "John Doe" |
| `{{studentId}}` | Student ID number | "STU-001" |
| `{{class}}` | Class name | "Grade 5 A" |
| `{{grade}}` | Grade level | "5" |
| `{{idNumber}}` | Alternative student ID | "STU-001" |

### Parent Information
| Keyword | Data | Example |
|---------|------|---------|
| `{{parentName}}` | Parent/guardian name | "Jane Doe" |
| `{{parentEmail}}` | Parent email | "jane@email.com" |
| `{{parentPhone}}` | Parent phone | "+1234567890" |

### Receipt Details
| Keyword | Data | Example |
|---------|------|---------|
| `{{receiptNumber}}` | Auto-generated receipt number | "REC-000001" |
| `{{receiptDate}}` | Issue date | "01/15/2024" |
| `{{receiptTime}}` | Issue time | "10:30 AM" |
| `{{verificationCode}}` | Security code | "A7B2-K9M4-P1Q6" |

### Payment Information
| Keyword | Data | Example |
|---------|------|---------|
| `{{feeName}}` | Fee description | "Tuition Fee - Term 1" |
| `{{feeCategory}}` | Fee category | "Tuition" |
| `{{amount}}` | Amount with currency | "USD 500.00" |
| `{{paymentMethod}}` | Payment method | "Cash" |
| `{{paymentReference}}` | Transaction ID | "TXN-123456" |
| `{{paymentType}}` | Full/Partial | "Full Payment" |

### School Information
| Keyword | Data | Example |
|---------|------|---------|
| `{{academicYear}}` | Academic year | "2023-2024" |
| `{{term}}` | Term/semester | "Term 1" |
| `{{issuedBy}}` | Issuer name | "Admin User" |

### Custom Keywords
Add in **Academics → Grade Settings → Report Card Keywords**

Examples:
- `{{schoolName}}`
- `{{schoolAddress}}`
- `{{schoolPhone}}`
- `{{schoolEmail}}`
- `{{schoolLogo}}`
- `{{principalName}}`

## Quick Setup

### 1. Add Custom Keywords (Optional)
```
Academics → Grade Settings → Report Card Keywords
```
Add: `{{schoolName}}`, `{{schoolAddress}}`, `{{schoolPhone}}`

### 2. Create Template
```
Academics → Designer → Template Library → New Template
```
Use keywords in text elements

### 3. Select Template
```
Admin → Receipts → Select Receipt Template
```
Choose your template

### 4. Configure Settings
```
Admin → Receipts → Settings
```
Enable auto-generation and set rules

## Sample Template

```
{{schoolName}}
{{schoolAddress}}
Tel: {{schoolPhone}}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
         OFFICIAL RECEIPT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Receipt No: {{receiptNumber}}
Date: {{receiptDate}}
Time: {{receiptTime}}

STUDENT DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Name:    {{studentName}}
ID:      {{studentId}}
Class:   {{class}}
Grade:   {{grade}}

PAYMENT DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Fee:     {{feeName}}
Type:    {{feeCategory}}
Amount:  {{amount}}
Method:  {{paymentMethod}}
Ref:     {{paymentReference}}

PARENT/GUARDIAN
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Name:    {{parentName}}
Phone:   {{parentPhone}}
Email:   {{parentEmail}}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Academic Year: {{academicYear}}
Term: {{term}}

Processed by: {{issuedBy}}
Verification: {{verificationCode}}

Thank you for your payment!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## Common Patterns

### Header Section
```
{{schoolName}}
{{schoolAddress}}
Phone: {{schoolPhone}} | Email: {{schoolEmail}}
```

### Student Section
```
STUDENT INFORMATION
Name: {{studentName}}
ID: {{studentId}}
Class: {{class}}, Grade {{grade}}
```

### Payment Section
```
PAYMENT RECEIVED
Fee: {{feeName}} ({{feeCategory}})
Amount: {{amount}}
Payment Method: {{paymentMethod}}
Reference: {{paymentReference}}
Payment Type: {{paymentType}}
```

### Footer Section
```
Receipt No: {{receiptNumber}}
Date: {{receiptDate}} at {{receiptTime}}
Issued by: {{issuedBy}}
Verification Code: {{verificationCode}}
Academic Year {{academicYear}}, {{term}}
```

## Troubleshooting

### Keywords Not Replaced?
✓ Check spelling (case-sensitive)
✓ Ensure keyword is active in grade settings
✓ Re-save template after adding keywords
✓ Re-select template in Receipt Settings

### Empty Fields?
✓ Payment must include all required data
✓ Student record must be complete
✓ Parent info must be linked to student

### Wrong Format?
✓ System auto-formats dates, amounts, methods
✓ Check that field names match exactly
✓ Ensure payment data uses standard fields

## Tips

💡 **Test First** - Create test payment to verify all keywords work

💡 **Use Defaults** - Start with default keywords before adding custom ones

💡 **Be Consistent** - Use same keywords across all templates

💡 **Check Preview** - Always preview template before using

💡 **Keep Simple** - Don't overcomplicate templates

💡 **Add Gradually** - Start basic, add features as needed

## Support

For help:
1. Check `RECEIPT_KEYWORDS_INTEGRATION.md` for detailed guide
2. Review `RECEIPT_SYSTEM_FIXES_SUMMARY.md` for technical details
3. Test with sample payment first
4. Contact system administrator

---

**Quick Access:**
- Grade Settings: `Academics → Grade Settings → Report Card Keywords`
- Template Designer: `Academics → Designer → Template Library`
- Receipt Settings: `Admin → Receipts → Settings`
- Template Selection: `Admin → Receipts → Select Receipt Template`
