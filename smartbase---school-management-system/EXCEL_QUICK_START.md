# Quick Start: Excel Grade Sheet Templates

## 🚀 Getting Started in 3 Steps

### Step 1: Create Your Excel Template (2 minutes)
Open Excel and create a simple grade sheet:

```
| Student Name | Quiz 1 (25%) | Quiz 2 (25%) | Midterm (25%) | Final (25%) |
|--------------|--------------|--------------|---------------|-------------|
```

**Tips:**
- Add `(XX%)` for weights: `Quiz 1 (25%)`
- Add `[XX]` for max scores: `Quiz 1 [20]`
- Combine both: `Quiz 1 (25%) [20]`

### Step 2: Upload to System (1 minute)
1. Go to **Master Grade Sheet Manager**
2. Click **📤 Upload Template**
3. Choose your Excel file
4. Review the preview
5. Confirm upload ✓

### Step 3: Assign to Teachers (30 seconds)
1. Click **👥 Assign Template**
2. Select your template
3. Choose teacher
4. Pick subject
5. Done! 🎉

---

## 📋 Excel Format Examples

### Example 1: Simple Quiz Template
```excel
| Student Name | Quiz 1 (50%) | Quiz 2 (50%) |
```

### Example 2: Full Semester Template
```excel
| Student Name | HW1 (10%) | HW2 (10%) | Test1 (30%) | Test2 (30%) | Final (20%) |
```

### Example 3: With Max Scores
```excel
| Student Name | Quiz (20%) [25] | Assignment (30%) [50] | Exam (50%) [100] |
```

---

## ✅ What Gets Imported

✓ Column names  
✓ Weights (%)  
✓ Max scores  
✓ Categories (auto-detected)

## ❌ What Gets Ignored

✗ Student Name column  
✗ Student ID column  
✗ Total/Average/Grade columns  
✗ Formatting (colors, fonts)

---

## 🎯 Best Practices

1. **Keep it Simple**: Start with 4-6 grade columns
2. **Make Weights Add to 100%**: System will normalize if not
3. **Use Clear Names**: "Quiz 1", not "Q1"
4. **Test First**: Upload a simple template to verify
5. **Backup**: Keep original Excel files

---

## 🔧 Troubleshooting

**Problem**: "No valid columns found"  
**Solution**: Make sure first row has column headers

**Problem**: "Weights don't add to 100%"  
**Solution**: System auto-normalizes, but fix in Excel for clarity

**Problem**: "File too large"  
**Solution**: Remove sample data, keep only header row

**Problem**: "Invalid file type"  
**Solution**: Save as .xlsx or .xls format

---

## 💡 Common Use Cases

### Use Case 1: Same Template, Multiple Teachers
Upload "Math Standard Template" → Assign to 5 math teachers

### Use Case 2: Different Subjects
Upload 3 templates (Math, Science, English) → Assign to respective teachers

### Use Case 3: Class-Specific
Upload "Advanced Math" → Assign to Teacher A for Class 10A and 10B separately

---

## 📞 Need Help?

- See full documentation: `EXCEL_TEMPLATE_FEATURES.md`
- Check code: `utils/excelGradeSheetParser.ts`
- Test with: Example files (create your own simple Excel file)

---

**Created**: January 2025  
**System**: SmartBase School Management
