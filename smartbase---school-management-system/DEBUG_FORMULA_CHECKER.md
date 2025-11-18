# Formula Debugging Guide

## Your Issue: Getting 32.5 instead of 30

### Expected Calculation:
```
Formula: assignment + quiz / 2 + exam / 2
Values: assignment=10, quiz=15, exam=25

Calculation:
10 + 15/2 + 25/2
= 10 + 7.5 + 12.5
= 30 ✓
```

### Getting 32.5 means one of these formulas is being used:

1. **`(assignment + quiz) / 2 + exam`**
   ```
   (10 + 15) / 2 + 25
   = 25/2 + 25
   = 12.5 + 25
   = 37.5 ❌ (not this one)
   ```

2. **`assignment + (quiz + exam) / 2`**
   ```
   10 + (15 + 25) / 2
   = 10 + 40/2
   = 10 + 20
   = 30 ❌ (should give 30, not 32.5)
   ```

3. **`(assignment + quiz / 2) + (exam / 2) + something`**
   Maybe there's an extra value being added?

## How to Debug:

### Step 1: Check the console logs
When you view the grade table, open the browser console (F12). Look for logs like:
```
[Grade Calculation] {
  formula: "...",
  rowData: [...],
  calculatedValue: 32.5,
  headerRow: [...]
}
```

This will show you:
- The EXACT formula being used
- The actual values being substituted
- How it's calculating

### Step 2: Check your Grade Settings in Firebase

1. Go to Firebase Console
2. Navigate to: `schools/{yourSchoolId}/gradeSettings/default`
3. Look at the `formulas` array
4. Find the formula with name "Average" or "Final"
5. Check the `formula` field - copy it exactly

### Step 3: Verify keyword names match

The formula uses keyword names (case-insensitive). Make sure:
- Your column headers contain the keyword names
- Keywords in grade settings match: "assignment", "quiz", "exam"
- Keywords are active (`isActive: true`)

### Step 4: Test the formula manually

Open browser console and run:
```javascript
// Test the evaluator
const formula = "assignment + quiz / 2 + exam / 2";
const values = { assignment: 10, quiz: 15, exam: 25 };

// Replace keywords
let processed = formula;
for (const [key, val] of Object.entries(values)) {
  processed = processed.replace(new RegExp(`\\b${key}\\b`, 'gi'), val);
}

console.log("Processed formula:", processed);
// Should show: "10 + 15 / 2 + 25 / 2"

// Now evaluate: 10 + 7.5 + 12.5 = 30
```

## Common Issues:

### Issue #1: Extra parentheses in formula
**Stored:** `(assignment + quiz) / 2 + exam / 2`
**Result:** 12.5 + 12.5 = 25 (not 32.5)

### Issue #2: Different keyword values
Maybe "quiz" column has 20 instead of 15?
```
10 + 20/2 + 25/2 = 10 + 10 + 12.5 = 32.5 ✓ THIS IS IT!
```

### Issue #3: Wrong keyword matching
If "quiz" keyword matches a different column with value 20:
```
assignment=10, quiz=20, exam=25
10 + 20/2 + 25/2 = 32.5 ✓
```

## Solution:

1. **Check your data values** - Is quiz really 15? Or is it 20?
2. **Check your formula** - Copy paste the EXACT formula from Firebase
3. **Check keyword matching** - Are keywords matching the right columns?

## To Fix:

If the formula in Firebase is wrong, update it:
1. Go to Grade Settings Modal in your app
2. Click "Formulas" tab
3. Delete the wrong formula
4. Add new formula: `assignment + quiz / 2 + exam / 2`
5. Save

The calculator IS accurate - it follows proper math rules. The issue is either:
- Wrong formula in database
- Wrong data values
- Wrong keyword matching
