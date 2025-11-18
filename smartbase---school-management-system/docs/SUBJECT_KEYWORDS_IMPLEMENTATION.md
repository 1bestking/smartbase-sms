# Subject Keywords Implementation Guide

## Overview

The Subject Keywords feature enables automatic grade mapping from teacher grade templates to student report cards. When teachers publish period grades (e.g., "First Period" for Mathematics), the system automatically updates all matching student report cards.

## Architecture

### 1. Subject Keywords Configuration (Admin)

**Location:** Grade Settings → Subject Keywords Tab

Admins define:
- **Subject Name**: e.g., "Mathematics", "English", "Science"
- **Subject Code** (optional): e.g., "MATH", "ENG", "SCI"
- **Periods**: Comma-separated list, e.g., "1st, 2nd, 3rd, 4th, 5th, 6th" or "Term 1, Term 2, Term 3"

**Generated Keywords:**
For subject "Mathematics" with periods "1st, 2nd, 3rd":
- `{{mathematics_1st}}`
- `{{mathematics_2nd}}`
- `{{mathematics_3rd}}`

### 2. Report Card Template Design

**Admin creates student report card templates with:**

```
| Subject          | 1st | 2nd | 3rd | Ex | Av | Yr. Av |
|-----------------|-----|-----|-----|----|----| --------|
| Mathematics     | {{mathematics_1st}} | {{mathematics_2nd}} | {{mathematics_3rd}} | ... | ... | ... |
| English         | {{english_1st}} | {{english_2nd}} | {{english_3rd}} | ... | ... | ... |
| Science         | {{science_1st}} | {{science_2nd}} | {{science_3rd}} | ... | ... | ... |
```

### 3. Teacher Grade Template Structure

**Teachers receive templates with columns like:**

| Student Name | Student ID | Quiz | Assignment | Homework | Exam | **First Period** |
|-------------|-----------|------|-----------|----------|------|-----------------|
| John Doe    | S001      | 85   | 90        | 88       | 92   | **89** (calculated) |
| Jane Smith  | S002      | 90   | 95        | 92       | 88   | **91** (calculated) |

**Key Points:**
- The "First Period" column contains a **formula** (e.g., `= (Quiz + Assignment + Homework + Exam) / 4`)
- Teachers fill in Quiz, Assignment, Homework, Exam
- The First Period grade is **auto-calculated** by the formula
- When **publishing**, only the First Period calculated value is extracted

### 4. Teacher Workflow

1. **Receive Assignment**
   - Admin assigns a grade template to Teacher for "Mathematics", Class 5A, "1st Period"
   - Template is pre-populated with student names and IDs

2. **Fill Grades**
   - Teacher enters: Quiz scores, Assignment scores, Homework scores, Exam scores
   - System automatically calculates "First Period" grade using the formula

3. **Complete & Publish**
   - Teacher marks template as "Complete"
   - Admin or Teacher clicks **"Publish to Report Cards"**

### 5. Publishing Process

**When Publish button is clicked:**

```typescript
// System performs:
1. Extract period grades from template:
   - Find column matching period designation ("1st", "First Period", etc.)
   - Extract calculated grade for each student
   
2. Validate extracted data:
   - Ensure all students have names, IDs, and grades
   
3. Match students:
   - Match by Student ID Number
   - Verify by Student Name (fuzzy matching for typos)
   
4. Generate keyword:
   - Subject: "Mathematics", Period: "1st"
   - Keyword: "{{mathematics_1st}}"
   
5. Update report cards:
   - Find keyword in each student's report card
   - Replace keyword with actual grade
   - Save updated report card
   
6. Trigger calculations (future):
   - Re-calculate averages, totals, yearly averages
```

## Implementation Details

### New Type Definitions

**File:** `types/academics.ts`

```typescript
export interface SubjectKeyword {
  id: string;
  subjectName: string;
  subjectCode?: string;
  periods: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export const generateSubjectPeriodKeyword = (
  subjectName: string, 
  period: string
): string => {
  const cleanSubject = subjectName.toLowerCase().replace(/\s+/g, '_');
  const cleanPeriod = period.toLowerCase().replace(/\s+/g, '_');
  return `{{${cleanSubject}_${cleanPeriod}}}`;
};
```

### Teacher Template Assignment Enhancement

**File:** `services/teacherTemplateService.ts`

```typescript
export interface TeacherTemplateAssignment {
  // ... existing fields
  period?: string; // NEW: Period designation
}

export const assignTemplateToClass = async (
  // ... existing parameters
  period: string | undefined, // NEW parameter
  // ...
)
```

### Grade Extraction Service

**File:** `services/gradeExtractionService.ts`

```typescript
export interface StudentPeriodGrade {
  studentId: string;
  studentName: string;
  studentIdNumber: string;
  periodGrade: number | string;
}

// Finds the period column in table (e.g., "1st", "First Period")
// Extracts calculated grade for each student
export const extractPeriodGradesFromTemplate(
  elements: CanvasElement[],
  period: string
): StudentPeriodGrade[]
```

### Publishing Service

**File:** `services/reportCardGradePublishingService.ts`

```typescript
export const publishPeriodGradesToReportCards = async (
  schoolId: string,
  teacherTemplateId: string,
  subject: string,
  period: string,
  classId: string,
  templateElements: CanvasElement[]
): Promise<PublishResult>
```

## Usage Example

### Step 1: Admin Setup (Grade Settings)

```typescript
// Admin adds Subject Keyword
{
  id: 'sk_math',
  subjectName: 'Mathematics',
  subjectCode: 'MATH',
  periods: ['1st', '2nd', '3rd', '4th', '5th', '6th'],
  isActive: true
}

// System generates keywords:
// {{mathematics_1st}}, {{mathematics_2nd}}, etc.
```

### Step 2: Admin Creates Report Card Template

```
Table with keywords in cells:
| Subject      | 1st                | 2nd                | 3rd                |
|--------------|--------------------|--------------------|--------------------| 
| Mathematics  | {{mathematics_1st}}| {{mathematics_2nd}}| {{mathematics_3rd}}|
```

### Step 3: Admin Assigns Teacher Template

```typescript
await assignTemplateToClass(
  schoolId: 'school_123',
  templateId: 'template_456',
  templateName: 'Grade Sheet Q1',
  teacherId: 'teacher_789',
  teacherName: 'Mr. Smith',
  classId: 'class_5a',
  className: 'Grade 5 Section A',
  grade: 5,
  subject: 'Mathematics',
  period: '1st', // <-- NEW: Period designation
  templateElements
);
```

### Step 4: Teacher Fills and Completes Template

Teacher enters grades, formulas auto-calculate "First Period" column.

### Step 5: Publish Grades

```typescript
import { publishPeriodGradesToReportCards } from './services/reportCardGradePublishingService';

// On "Publish" button click:
const result = await publishPeriodGradesToReportCards(
  schoolId: 'school_123',
  teacherTemplateId: 'assignment_999',
  subject: 'Mathematics',
  period: '1st',
  classId: 'class_5a',
  completedTemplateElements
);

// Result:
{
  success: true,
  studentsUpdated: 25,
  errors: [],
  warnings: []
}

// Each student's report card now shows:
// | Mathematics | 89 | {{mathematics_2nd}} | {{mathematics_3rd}} |
//               ↑ Updated from {{mathematics_1st}}
```

## Benefits

1. **Automated Grade Flow**
   - Teachers focus on entering raw assessment data
   - System handles calculation and report card distribution

2. **Consistency**
   - Standardized keywords ensure uniform data structure
   - No manual copying/pasting between systems

3. **Flexibility**
   - Admins define custom subjects and periods
   - Formulas in templates handle any calculation logic

4. **Traceability**
   - Each grade update is logged with timestamp and source
   - Easy to track when grades were published

5. **Scalability**
   - Works with any number of subjects, periods, students
   - Handles multiple classes and teachers simultaneously

## Future Enhancements

### Automatic Formula Calculation
When grades are published, automatically trigger:
- Period averages
- Subject totals
- Yearly averages
- Overall GPA

### Batch Publishing
Allow publishing multiple subjects/periods at once.

### Grade History
Track all grade changes over time for auditing.

### Parent Notifications
Automatically notify parents when report cards are updated.

## Testing Checklist

- [ ] Admin can add/edit/delete subject keywords
- [ ] Keywords generate correctly for all periods
- [ ] Report card templates display keywords
- [ ] Teacher templates accept period designation
- [ ] Grade extraction finds correct period column
- [ ] Publishing matches students by ID and name
- [ ] Keyword replacement works in tables and text
- [ ] Multiple students update successfully
- [ ] Warnings shown for mismatched students
- [ ] Errors handled gracefully
- [ ] Formula calculations trigger after update (when implemented)

## Troubleshooting

**Q: Keyword not found in student report card**
- Verify the subject keyword is active in Grade Settings
- Check that the period matches exactly (case-insensitive)
- Ensure report card template contains the generated keyword

**Q: Student grades not updating**
- Verify student ID numbers match between template and database
- Check that report card was assigned to the class
- Review warnings in publish result for specific issues

**Q: Period column not detected**
- Ensure column header contains period name (e.g., "1st", "First Period")
- Check for typos in period designation
- Verify table has at least 2 rows (header + data)

## Support

For questions or issues, contact the development team or refer to:
- Grade Settings documentation
- Teacher Template documentation
- Report Card system documentation
