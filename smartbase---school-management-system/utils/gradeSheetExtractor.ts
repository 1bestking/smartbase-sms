import { GradeSheet, StudentGrade } from '../types/gradeSheetTypes';
import { calculateTotal, calculateAverage, getLetterGrade } from './gradeCalculations';

/**
 * Extract individual student grades from Master Grade Sheet
 * This function takes the master grade sheet and creates individual grade records
 * that can be saved to each student's profile
 */
export function extractStudentGrades(gradeSheet: GradeSheet) {
  const { students, template } = gradeSheet;
  const { columns, subject, className, period, academicYear } = template;

  return students.map(student => {
    const total = calculateTotal(student, columns);
    const average = calculateAverage(student, columns);
    const letterGrade = getLetterGrade(total);

    // Build grade breakdown
    const gradeBreakdown = columns
      .filter(col => !col.isAutoCalculated)
      .map(col => ({
        columnId: col.id,
        columnName: col.name,
        score: student[col.id] as number || 0,
        maxScore: col.maxValue || 100,
        weight: col.weight
      }));

    return {
      studentId: student.studentId,
      studentName: student.studentName,
      subject,
      className,
      period,
      academicYear,
      gradeBreakdown,
      total,
      average,
      letterGrade,
      remarks: student.remarks || '',
      attendance: student.attendance,
      teacherId: gradeSheet.teacherId,
      teacherName: gradeSheet.teacherName,
      submittedAt: gradeSheet.submittedAt,
      approvedAt: gradeSheet.reviewedAt,
      gradeSheetId: gradeSheet.id
    };
  });
}

/**
 * Format student grade for display in student dashboard
 */
export function formatStudentGradeDisplay(studentId: string, gradeSheet: GradeSheet) {
  const student = gradeSheet.students.find(s => s.studentId === studentId);
  
  if (!student) {
    return null;
  }

  const { template } = gradeSheet;
  const { columns } = template;
  
  const total = calculateTotal(student, columns);
  const average = calculateAverage(student, columns);
  const letterGrade = getLetterGrade(total);

  return {
    subject: gradeSheet.subject,
    period: gradeSheet.period,
    academicYear: gradeSheet.academicYear,
    breakdown: columns
      .filter(col => !col.isAutoCalculated)
      .map(col => ({
        name: col.name,
        score: student[col.id] as number || 0,
        maxScore: col.maxValue || 100,
        weight: col.weight,
        percentage: ((student[col.id] as number || 0) / (col.maxValue || 100)) * 100
      })),
    total,
    average,
    letterGrade,
    remarks: student.remarks || '',
    teacherName: gradeSheet.teacherName,
    className: gradeSheet.className
  };
}

/**
 * Batch extract all students' grades when admin approves grade sheet
 * Returns data structure ready to be saved to database
 */
export function batchExtractGradesForApproval(gradeSheet: GradeSheet) {
  if (gradeSheet.status !== 'submitted' && gradeSheet.status !== 'approved') {
    throw new Error('Can only extract grades from submitted or approved grade sheets');
  }

  const extractedGrades = extractStudentGrades(gradeSheet);

  return {
    gradeSheetId: gradeSheet.id,
    subject: gradeSheet.subject,
    className: gradeSheet.className,
    period: gradeSheet.period,
    academicYear: gradeSheet.academicYear,
    teacherId: gradeSheet.teacherId,
    status: 'approved',
    studentGrades: extractedGrades,
    approvedAt: new Date().toISOString(),
    totalStudents: extractedGrades.length
  };
}

/**
 * Generate a student report card from multiple grade sheets
 */
export function generateStudentReportCard(
  studentId: string,
  gradeSheets: GradeSheet[]
) {
  const studentGrades = gradeSheets
    .filter(sheet => sheet.status === 'approved')
    .map(sheet => formatStudentGradeDisplay(studentId, sheet))
    .filter(grade => grade !== null);

  const periods = ['First', 'Second', 'Third', 'Exam'] as const;
  
  const periodGrades = periods.map(period => {
    const gradesInPeriod = studentGrades.filter(g => g!.period === period);
    
    if (gradesInPeriod.length === 0) {
      return null;
    }

    const periodAverage = gradesInPeriod.reduce((sum, g) => sum + g!.total, 0) / gradesInPeriod.length;

    return {
      period,
      subjects: gradesInPeriod,
      periodAverage,
      periodGrade: getLetterGrade(periodAverage)
    };
  }).filter(p => p !== null);

  const overallAverage = periodGrades.length > 0
    ? periodGrades.reduce((sum, p) => sum + p!.periodAverage, 0) / periodGrades.length
    : 0;

  return {
    studentId,
    academicYear: gradeSheets[0]?.academicYear || '',
    periods: periodGrades,
    overallAverage,
    finalGrade: getLetterGrade(overallAverage),
    generatedAt: new Date().toISOString()
  };
}

/**
 * Validate that grade sheet is ready for extraction
 */
export function validateGradeSheetForExtraction(gradeSheet: GradeSheet): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Check if grade sheet is approved
  if (gradeSheet.status !== 'approved') {
    errors.push('Grade sheet must be approved before extraction');
  }

  // Check if all students have complete grades
  const { students, template } = gradeSheet;
  const editableColumns = template.columns.filter(col => !col.isAutoCalculated);

  students.forEach(student => {
    const missingGrades = editableColumns.filter(col => {
      const value = student[col.id];
      return value === undefined || value === null || value === '';
    });

    if (missingGrades.length > 0) {
      errors.push(
        `Student ${student.studentName} has missing grades in: ${missingGrades.map(c => c.name).join(', ')}`
      );
    }
  });

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Export student grades summary for admin review
 */
export function exportGradesSummary(gradeSheet: GradeSheet) {
  const extractedGrades = extractStudentGrades(gradeSheet);

  return {
    summary: {
      subject: gradeSheet.subject,
      className: gradeSheet.className,
      period: gradeSheet.period,
      teacherName: gradeSheet.teacherName,
      totalStudents: extractedGrades.length,
      classAverage: extractedGrades.reduce((sum, g) => sum + g.total, 0) / extractedGrades.length,
      highestScore: Math.max(...extractedGrades.map(g => g.total)),
      lowestScore: Math.min(...extractedGrades.map(g => g.total)),
      gradeDistribution: {
        A: extractedGrades.filter(g => g.letterGrade === 'A').length,
        B: extractedGrades.filter(g => g.letterGrade === 'B').length,
        C: extractedGrades.filter(g => g.letterGrade === 'C').length,
        D: extractedGrades.filter(g => g.letterGrade === 'D').length,
        F: extractedGrades.filter(g => g.letterGrade === 'F').length
      }
    },
    students: extractedGrades
  };
}
