# Fix: Average Formula Issue

## Problem Identified ✓

Your current formula is **incorrectly inflating** the average!

### Current Formula (WRONG):
```
assignment + quiz / 2 + exam / 2
```

**Calculation:**
```
10 + 15/2 + 25/2
= 10 + 7.5 + 12.5
= 30 ❌ WRONG! Average is HIGHER than highest grade (25)!
```

## Correct Formula for Simple Average

### Option 1: Simple Average (Recommended)
**Formula:**
```
(assignment + quiz + exam) / 3
```

**Calculation:**
```
(10 + 15 + 25) / 3
= 50 / 3
= 16.67 ✓ Correct! Between 10 and 25
```

### Option 2: Weighted Average (if grades have different importance)
If you want assignment and quiz to count less than exam:

**Formula:**
```
(assignment + quiz) / 2 * 0.3 + exam * 0.7
```

**Calculation:**
```
(10 + 15) / 2 * 0.3 + 25 * 0.7
= 12.5 * 0.3 + 17.5
= 3.75 + 17.5
= 21.25 ✓ Still reasonable
```

## How to Fix in Your App

1. Open your application
2. Go to **Grade Settings**
3. Click **Formulas** tab
4. Find the "Average" formula
5. Delete it
6. Add new formula:
   - **Name:** Average
   - **Formula:** `(assignment + quiz + exam) / 3`
   - **Description:** Simple average of all grades
7. Click **Save**

## Why This Matters for Schools

✓ **Correct:** Average = 16.67 (between min 10 and max 25)
❌ **Wrong:** Average = 30 (higher than all grades!)

An inflated average:
- Misrepresents student performance
- Can affect academic decisions
- May cause grading disputes
- Is mathematically incorrect

## Real-World Calculator Behavior

Every calculator follows **PEMDAS/BODMAS** rules:
- **P**arentheses first
- **E**xponents
- **M**ultiplication and **D**ivision (left to right)
- **A**ddition and **S**ubtraction (left to right)

Your formula `assignment + quiz / 2 + exam / 2`:
1. Division first: `quiz / 2 = 7.5` and `exam / 2 = 12.5`
2. Then addition: `10 + 7.5 + 12.5 = 30`

To get a proper average, you **must** use parentheses:
```
(assignment + quiz + exam) / 3
```

This tells the calculator: "Add everything first, THEN divide"

## Update Required

The formula needs to be updated in Firebase at:
`schools/{yourSchoolId}/gradeSettings/default`

The formulas array should contain:
```json
{
  "id": "fm_average",
  "name": "Average",
  "formula": "(assignment + quiz + exam) / 3",
  "description": "Simple average of all grades",
  "isActive": true
}
```
