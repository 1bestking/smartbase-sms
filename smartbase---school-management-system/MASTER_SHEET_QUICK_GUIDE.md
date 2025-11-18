# Quick Guide: Upload Excel to Master Grade Sheet

## 📊 3-Step Process

### Step 1: Design in Excel (2 minutes)
```
┌─────────────────────────────────────────────────────────────────────┐
│ Microsoft Excel                                                      │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  A              B               C              D             E       │
│  Student Name  Quiz 1 (20%)   Quiz 2 (20%)   Test (30%)   Final...  │
│  John Doe                                                             │
│  Jane Smith                                                           │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘
```
✅ Add weights: `(20%)`  
✅ Add max scores: `[50]`  
✅ Save as .xlsx

---

### Step 2: Create Master Sheet (1 minute)
```
┌─────────────────────────────────────────────────────────────────────┐
│ 📊 Create Master Grade Sheet                                 [×]     │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  Select Class:        [Class 10A ▼]                                 │
│                                                                       │
│  Subject:             [Mathematics ▼]                                │
│                                                                       │
│  Assign Teacher:      [John Doe (Mathematics) ▼]                    │
│                                                                       │
│  Academic Term:       [First Term ▼]    Year: [2024/2025]          │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │ 📤 Upload Excel Master Grade Sheet                          │   │
│  │                                                               │   │
│  │ [ Choose File ]  ← Click here to upload                     │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                       │
│                           [Cancel]  [Create & Assign to Teacher]     │
└─────────────────────────────────────────────────────────────────────┘
```

---

### Step 3: Upload & Confirm (30 seconds)
```
┌─────────────────────────────────────────────────────────────────────┐
│ 📤 Upload Excel Master Grade Sheet                                   │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  [✓] math_grades.xlsx                                                │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │ ✓ Excel Loaded Successfully                                  │   │
│  │                                                               │   │
│  │ Columns Detected: 5                                          │   │
│  │ Columns: Quiz 1, Quiz 2, Assignment, Midterm, Final          │   │
│  │                                                               │   │
│  │ ⚠ Warnings: Weights normalized to 100%                      │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                       │
│                           [Cancel]  [Create & Assign to Teacher]     │
└─────────────────────────────────────────────────────────────────────┘
```
✅ Review detected columns  
✅ Check warnings  
✅ Click "Create & Assign"  
✅ Done! 🎉

---

## ✨ What Happens Next?

```
┌────────────┐         ┌────────────┐         ┌────────────┐
│   Admin    │         │   System   │         │  Teacher   │
│            │         │            │         │            │
│  Uploads   │────────▶│  Parses    │────────▶│ Receives   │
│   Excel    │         │  Structure │         │   Ready    │
│            │         │            │         │   Sheet    │
└────────────┘         └────────────┘         └────────────┘
```

Teacher receives:
- ✅ Pre-configured grade columns
- ✅ Weights already set
- ✅ Max values defined
- ✅ Ready to enter student grades

---

## 📝 Excel Format Cheat Sheet

### Good Examples ✓
```
Quiz 1 (20%)              ← Has weight
Test [100]                ← Has max score
Assignment (15%) [50]     ← Has both
```

### Auto-Skipped 
```
Student Name              ← System column
Student ID                ← System column
Total                     ← Calculated
Average                   ← Calculated
Grade                     ← Calculated
```

---

## 🎯 Common Templates

### Template A: Balanced
```
| Quiz 1 (25%) | Quiz 2 (25%) | Midterm (25%) | Final (25%) |
```

### Template B: Exam-Heavy
```
| HW (10%) | Quiz (15%) | Test 1 (25%) | Test 2 (25%) | Final (25%) |
```

### Template C: Continuous
```
| Week1 (10%) | Week2 (10%) | ... | Week10 (10%) |
```

---

## 🚨 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| No columns found | Check first row has headers |
| File won't upload | Save as .xlsx format |
| Weights seem wrong | System normalized to 100% |
| File too large | Remove sample data rows |

---

## 💡 Pro Tips

1. **Save Time**: Create template Excel files for each subject
2. **Reuse**: Keep Excel files for next semester
3. **Test**: Upload simple template first to test
4. **Document**: Add notes in Excel for reference
5. **Standardize**: Use same format across subjects

---

## 🔄 Alternative: Manual Setup

Don't have Excel ready?
```
Click "⚙️ Advanced Column Setup"
         ↓
Add columns manually
         ↓
Set weights & max values
         ↓
Save & assign
```

---

**Need More Help?**  
📖 See full documentation: `MASTER_GRADE_SHEET_EXCEL_UPLOAD.md`

---

**Quick Stats:**
- ⏱ Setup Time: ~3 minutes
- 📊 Supported: .xlsx, .xls, .csv
- 📏 Max Size: 5MB
- ✅ Status: Production Ready
