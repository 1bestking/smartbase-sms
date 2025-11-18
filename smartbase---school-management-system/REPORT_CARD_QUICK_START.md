# Report Card System - Quick Start Guide

## 🚀 What's New?

The report card system now **automatically detects and replaces keywords** in your templates with real student data!

### Key Features:
- ✅ Auto-detects ALL keywords in templates
- ✅ Displays exact template with personalized data
- ✅ Shows which keywords were found and replaced
- ✅ Auto-populates grades in tables
- ✅ Supports unlimited custom keywords

---

## 📝 For Admins - Creating Templates

### Step 1: Add Keywords to Your Template

In the Template Designer, insert keywords anywhere using the format `{{keywordName}}`:

```
Example Template:

STUDENT REPORT CARD
─────────────────────────────────

Student Name: {{studentName}}
Student ID: {{studentId}}
Class: {{class}}
Grade Level: {{grade}}

ACADEMIC PERFORMANCE
┌─────────────┬───────┐
│ Subject     │ Grade │
├─────────────┼───────┤
│ Mathematics │       │
│ English     │       │
│ Science     │       │
└─────────────┴───────┘

Academic Year: {{academicYear}}
```

### Step 2: Use Built-in Keywords

**Default Keywords Available:**
- `{{studentName}}` - Student's full name
- `{{studentId}}` - Student ID number
- `{{class}}` - Class name
- `{{grade}}` - Grade level
- `{{idNumber}}` - ID (alternative format)
- `{{email}}` - Student email
- `{{phoneNumber}}` - Phone number
- `{{academicYear}}` - Current academic year
- `{{currentDate}}` - Today's date

### Step 3: Create Custom Keywords (Optional)

Need more keywords? Create them in **Grade Settings**:

1. Go to **Academics** → **Grade Settings**
2. Click **"📝 Report Card Keywords"** tab
3. Fill in the form:
   - **Keyword**: `parentPhone` (or `{{parentPhone}}`)
   - **Description**: "Parent's Phone Number"
   - **Example**: "555-1234"
4. Click **"Add Keyword"**
5. Now use `{{parentPhone}}` in your templates!

**Popular Custom Keywords:**
```
{{parentName}}       - Parent/guardian name
{{parentEmail}}      - Parent email
{{parentPhone}}      - Parent phone
{{dateOfBirth}}      - Student birth date
{{address}}          - Home address
{{schoolName}}       - School name
{{term}}             - Current term/semester
{{enrollmentDate}}   - Enrollment date
```

### Step 4: Assign Template to Classes

1. Save your template (Ctrl+S)
2. Click **"Update Assignments"** to push to existing users
3. Use **Grade Sheet Selector** to assign to classes
4. Done! Students will see personalized report cards

---

## 👨‍🎓 For Students - Viewing Report Cards

### What Happens Automatically:

1. **You open** the Report Card page
2. **System loads** your assigned template
3. **Detects keywords** like `{{studentName}}`, `{{studentId}}`, etc.
4. **Replaces with YOUR data** automatically
5. **Displays** your personalized report card
6. **Shows detection info** - which keywords were found

### What You'll See:

**Keyword Detection Badge:**
```
┌─────────────────────────────────────┐
│ 🔍 Auto-Detected Keywords           │
│ 7 unique keyword(s) found/replaced  │
├─────────────────────────────────────┤
│ {{studentName}}        3x           │
│ {{studentId}}          2x           │
│ {{class}}              1x           │
│ {{grade}}              1x           │
└─────────────────────────────────────┘
```

**Your Personalized Report Card:**
```
STUDENT REPORT CARD
─────────────────────────────────

Student Name: John Doe          ← Your name
Student ID: STU-001             ← Your ID
Class: Grade 5 A                ← Your class
Grade Level: Grade 5            ← Your grade

ACADEMIC PERFORMANCE
┌─────────────┬───────┐
│ Subject     │ Grade │
├─────────────┼───────┤
│ Mathematics │  95   │  ← Your grades
│ English     │  88   │     appear here
│ Science     │  92   │     automatically
└─────────────┴───────┘
```

---

## 🔧 Advanced Features

### Automatic Grade Population

The system automatically fills grade tables:

**How it Works:**
1. System scans table for subject names
2. Matches subjects with your published grades
3. Places grades in adjacent column
4. Updates in real-time when teachers publish

**Example:**
```
Template has this:              Student sees this:
┌─────────────┬───────┐        ┌─────────────┬───────┐
│ Mathematics │       │   →    │ Mathematics │  95   │
│ English     │       │   →    │ English     │  88   │
└─────────────┴───────┘        └─────────────┴───────┘
```

### Real-Time Updates

Report cards update automatically when:
- ✅ Teachers publish grades
- ✅ Admin updates student info
- ✅ Template is modified
- ✅ Student data changes

You'll see an **"Updated!"** badge when changes occur.

---

## 🎯 Tips & Best Practices

### For Creating Templates:

1. **Use descriptive labels:**
   ```
   Good: Student Name: {{studentName}}
   Avoid: {{studentName}}  (without context)
   ```

2. **Test with sample data:**
   - Create template
   - Assign to test class
   - View as student to verify

3. **Use tables for grades:**
   - First column: Subject names
   - Second column: Grades (auto-filled)

4. **Keep keywords consistent:**
   - Use: `{{studentName}}`
   - Not: `{{StudentName}}` or `{{ studentName }}`
   - (System is case-insensitive, but consistency helps)

### For Students:

1. **Check detection info:**
   - Shows which keywords were replaced
   - Helps verify all data is correct

2. **Print-ready:**
   - Use print button in header
   - Template formatting is preserved

3. **Live updates:**
   - Keep page open to see real-time grade updates
   - No need to refresh manually

---

## ❓ Troubleshooting

### Keywords Not Replacing?

**Check:**
- ✅ Format is `{{keyword}}` (double curly braces)
- ✅ Keyword is active in Grade Settings
- ✅ Student has data for that field
- ✅ No extra spaces: `{{studentName}}` not `{{ studentName }}`

### Grades Not Showing?

**Check:**
- ✅ Subject names in table match published grades exactly
- ✅ Grade column is immediately after subject column
- ✅ Teacher has published grades for those subjects

### Template Not Displaying Correctly?

**Check:**
- ✅ Template was saved properly (Ctrl+S)
- ✅ Template was assigned to your class
- ✅ Hard refresh browser (Ctrl+F5)

---

## 📋 Quick Reference Table

| Keyword | Displays | Example |
|---------|----------|---------|
| `{{studentName}}` | Full name | John Doe |
| `{{studentId}}` | Student ID | STU-001 |
| `{{class}}` | Class name | Grade 5 A |
| `{{grade}}` | Grade level | Grade 5 |
| `{{email}}` | Email address | john@school.com |
| `{{phoneNumber}}` | Phone number | 555-1234 |
| `{{academicYear}}` | Academic year | 2024/2025 |
| `{{currentDate}}` | Current date | 11/04/2024 |

**Custom keywords:** Create in Grade Settings → Report Card Keywords

---

## 🎓 Example Templates

### Basic Report Card
```
════════════════════════════════════════
           STUDENT REPORT CARD
════════════════════════════════════════

Student: {{studentName}}
ID: {{studentId}}
Class: {{class}}
Grade: {{grade}}

GRADES
──────────────────────
[Subject table here]

Date: {{currentDate}}
Year: {{academicYear}}
════════════════════════════════════════
```

### Detailed Report Card
```
╔════════════════════════════════════════╗
║       COMPREHENSIVE REPORT CARD        ║
╚════════════════════════════════════════╝

STUDENT INFORMATION
───────────────────
Name:          {{studentName}}
Student ID:    {{studentId}}
Class:         {{class}}
Grade Level:   {{grade}}
Email:         {{email}}
Parent:        {{parentName}}
Parent Phone:  {{parentPhone}}

ACADEMIC PERFORMANCE
────────────────────
[Detailed grade table]

ATTENDANCE & CONDUCT
────────────────────
[Additional sections]

Academic Year: {{academicYear}}
Report Date:   {{currentDate}}
```

---

## 🚀 Getting Started Checklist

**For Admins:**
- [ ] Review default keywords in Grade Settings
- [ ] Create custom keywords if needed
- [ ] Design report card template
- [ ] Test with sample student
- [ ] Assign to classes
- [ ] Monitor keyword detection

**For Students:**
- [ ] Access Report Card page
- [ ] Verify personal info is correct
- [ ] Check keyword detection badge
- [ ] Review grades
- [ ] Print if needed

---

## 📞 Need Help?

**Common Resources:**
- Full Documentation: `docs/REFACTORED_REPORT_CARD_SYSTEM.md`
- Keyword Guide: `docs/REPORT_CARD_KEYWORDS.md`
- Technical Details: Check console logs (F12 → Console)

**Support:**
- Check console for keyword detection report
- Review "Auto-Detected Keywords" section on page
- Contact system administrator if issues persist

---

**System Status:** ✅ Fully Operational  
**Last Updated:** November 2024  
**Version:** 2.0 (Refactored with Auto-Detection)
