import { GradeColumn, StudentGrade, GradeValidation } from '../types/gradeSheetTypes';

/**
 * Calculate total grade for a student based on weighted columns
 */
export function calculateTotal(student: StudentGrade, columns: GradeColumn[]): number {
  let total = 0;
  let validWeightSum = 0;

  columns.forEach(col => {
    if (!col.isAutoCalculated) {
      const grade = Number(student[col.id]);
      if (!isNaN(grade) && grade !== null && grade !== undefined) {
        total += (grade * col.weight) / 100;
        validWeightSum += col.weight;
      }
    }
  });

  // Normalize if not all grades are entered
  if (validWeightSum > 0 && validWeightSum < 100) {
    total = (total / validWeightSum) * 100;
  }

  return Math.round(total * 100) / 100; // Round to 2 decimal places
}

/**
 * Calculate average grade for a student
 */
export function calculateAverage(student: StudentGrade, columns: GradeColumn[]): number {
  let sum = 0;
  let count = 0;

  columns.forEach(col => {
    if (!col.isAutoCalculated) {
      const grade = Number(student[col.id]);
      if (!isNaN(grade) && grade !== null && grade !== undefined) {
        sum += grade;
        count++;
      }
    }
  });

  return count > 0 ? Math.round((sum / count) * 100) / 100 : 0;
}

/**
 * Get letter grade from numeric score
 */
export function getLetterGrade(score: number): string {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

/**
 * Get grade description/remark
 */
export function getGradeRemark(score: number): string {
  if (score >= 90) return 'Excellent';
  if (score >= 80) return 'Very Good';
  if (score >= 70) return 'Good';
  if (score >= 60) return 'Fair';
  if (score >= 50) return 'Pass';
  return 'Fail';
}

/**
 * Validate a single grade value
 */
export function validateGrade(
  value: number,
  column: GradeColumn
): { isValid: boolean; message?: string } {
  const min = column.minValue ?? 0;
  const max = column.maxValue ?? 100;

  if (isNaN(value)) {
    return { isValid: false, message: 'Must be a number' };
  }

  if (value < min) {
    return { isValid: false, message: `Minimum value is ${min}` };
  }

  if (value > max) {
    return { isValid: false, message: `Maximum value is ${max}` };
  }

  return { isValid: true };
}

/**
 * Validate all grades in a grade sheet
 */
export function validateGradeSheet(
  students: StudentGrade[],
  columns: GradeColumn[]
): GradeValidation {
  const errors: GradeValidation['errors'] = [];
  const warnings: GradeValidation['warnings'] = [];

  students.forEach(student => {
    columns.forEach(col => {
      if (!col.isAutoCalculated) {
        const value = student[col.id];
        
        // Check if required column is empty
        if ((value === undefined || value === null || value === '') && col.isEditable) {
          warnings.push({
            studentId: student.studentId,
            columnId: col.id,
            message: `${col.name} is empty`
          });
        } else if (typeof value === 'number') {
          const validation = validateGrade(value, col);
          if (!validation.isValid) {
            errors.push({
              studentId: student.studentId,
              columnId: col.id,
              message: validation.message || 'Invalid grade'
            });
          }
        }
      }
    });
  });

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}

/**
 * Calculate total weight of all columns
 */
export function calculateTotalWeight(columns: GradeColumn[]): number {
  return columns
    .filter(col => !col.isAutoCalculated)
    .reduce((sum, col) => sum + col.weight, 0);
}

/**
 * Generate formula string from columns
 */
export function generateFormulaString(columns: GradeColumn[]): string {
  const parts = columns
    .filter(col => !col.isAutoCalculated)
    .map(col => `(${col.name} × ${col.weight}%)`)
    .join(' + ');

  return parts || 'No formula';
}

/**
 * Calculate class average
 */
export function calculateClassAverage(
  students: StudentGrade[],
  columns: GradeColumn[]
): number {
  if (students.length === 0) return 0;

  const totals = students.map(student => calculateTotal(student, columns));
  const sum = totals.reduce((acc, total) => acc + total, 0);

  return Math.round((sum / students.length) * 100) / 100;
}

/**
 * Calculate class statistics
 */
export function calculateClassStatistics(
  students: StudentGrade[],
  columns: GradeColumn[]
) {
  if (students.length === 0) {
    return {
      average: 0,
      highest: 0,
      lowest: 0,
      median: 0,
      passRate: 0,
      gradeDistribution: { A: 0, B: 0, C: 0, D: 0, F: 0 }
    };
  }

  const totals = students.map(student => calculateTotal(student, columns));
  const sortedTotals = [...totals].sort((a, b) => a - b);

  const sum = totals.reduce((acc, total) => acc + total, 0);
  const average = sum / students.length;
  const highest = Math.max(...totals);
  const lowest = Math.min(...totals);
  const median = sortedTotals[Math.floor(sortedTotals.length / 2)];

  const passCount = totals.filter(total => total >= 60).length;
  const passRate = (passCount / students.length) * 100;

  const gradeDistribution = {
    A: totals.filter(t => t >= 90).length,
    B: totals.filter(t => t >= 80 && t < 90).length,
    C: totals.filter(t => t >= 70 && t < 80).length,
    D: totals.filter(t => t >= 60 && t < 70).length,
    F: totals.filter(t => t < 60).length
  };

  return {
    average: Math.round(average * 100) / 100,
    highest: Math.round(highest * 100) / 100,
    lowest: Math.round(lowest * 100) / 100,
    median: Math.round(median * 100) / 100,
    passRate: Math.round(passRate * 100) / 100,
    gradeDistribution
  };
}

/**
 * Calculate student rank
 */
export function calculateRank(
  studentId: string,
  students: StudentGrade[],
  columns: GradeColumn[]
): number {
  const totals = students.map(student => ({
    id: student.studentId,
    total: calculateTotal(student, columns)
  }));

  const sorted = [...totals].sort((a, b) => b.total - a.total);
  const rank = sorted.findIndex(s => s.id === studentId) + 1;

  return rank;
}

/**
 * Export grade data to CSV format
 */
export function exportToCSV(
  students: StudentGrade[],
  columns: GradeColumn[]
): string {
  // Header row
  const headers = ['Student Name', ...columns.map(col => col.name), 'Total', 'Average', 'Grade'];
  
  // Data rows
  const rows = students.map(student => {
    const grades = columns.map(col => {
      const value = student[col.id];
      return value !== undefined && value !== null ? value.toString() : '';
    });
    
    const total = calculateTotal(student, columns);
    const average = calculateAverage(student, columns);
    const grade = getLetterGrade(total);
    
    return [student.studentName, ...grades, total.toString(), average.toString(), grade];
  });

  // Combine
  const allRows = [headers, ...rows];
  return allRows.map(row => row.join(',')).join('\n');
}

/**
 * Check if grade sheet is complete
 */
export function isGradeSheetComplete(
  students: StudentGrade[],
  columns: GradeColumn[]
): boolean {
  for (const student of students) {
    for (const col of columns) {
      if (!col.isAutoCalculated) {
        const value = student[col.id];
        if (value === undefined || value === null || value === '') {
          return false;
        }
      }
    }
  }
  return true;
}

/**
 * Calculate percentage of completion
 */
export function calculateCompletionPercentage(
  students: StudentGrade[],
  columns: GradeColumn[]
): number {
  const editableColumns = columns.filter(col => !col.isAutoCalculated);
  const totalCells = students.length * editableColumns.length;
  
  if (totalCells === 0) return 100;

  let filledCells = 0;
  students.forEach(student => {
    editableColumns.forEach(col => {
      const value = student[col.id];
      if (value !== undefined && value !== null && value !== '') {
        filledCells++;
      }
    });
  });

  return Math.round((filledCells / totalCells) * 100);
}
