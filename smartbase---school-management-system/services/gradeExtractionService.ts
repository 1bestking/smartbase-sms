import { CanvasElement, TableElementProps, TableCell } from '../types/academics';

/**
 * Extract calculated period grades from a teacher's completed template
 * This finds the column designated as the "Period" (e.g., "First Period", "Second Period")
 * and extracts the calculated grade for each student
 */

export interface StudentPeriodGrade {
  studentId: string;
  studentName: string;
  studentIdNumber: string;
  periodGrade: number | string;
}

/**
 * Find the period column in a table based on common header patterns
 * Returns the column index if found, -1 otherwise
 */
const findPeriodColumnIndex = (headerRow: TableCell[], period: string): number => {
  if (!headerRow || headerRow.length === 0) return -1;
  
  const periodLower = period.toLowerCase();
  const periodPatterns = [
    `${periodLower}`,
    `${periodLower} period`,
    `${periodLower}period`,
    `period ${periodLower}`,
    `term ${periodLower}`,
    `${periodLower} term`,
  ];
  
  for (let colIndex = 0; colIndex < headerRow.length; colIndex++) {
    const cellContent = (headerRow[colIndex]?.content || '').toLowerCase().trim();
    
    // Check if this column matches any period pattern
    for (const pattern of periodPatterns) {
      if (cellContent === pattern || cellContent.includes(pattern)) {
        return colIndex;
      }
    }
  }
  
  return -1;
};

/**
 * Find columns for student identification (name and ID)
 */
const findStudentIdentificationColumns = (headerRow: TableCell[]): { nameCol: number; idCol: number } => {
  let nameCol = -1;
  let idCol = -1;
  
  for (let i = 0; i < headerRow.length; i++) {
    const cellContent = (headerRow[i]?.content || '').toLowerCase().trim();
    
    // Look for student name column
    if (cellContent.includes('student name') || cellContent === 'name' || cellContent.includes('student')) {
      if (nameCol === -1) nameCol = i;
    }
    
    // Look for student ID column
    if (cellContent.includes('student id') || cellContent.includes('id number') || 
        cellContent === 'id' || cellContent.includes('admission')) {
      if (idCol === -1) idCol = i;
    }
  }
  
  return { nameCol, idCol };
};

/**
 * Extract period grades from teacher template
 * @param elements - The template elements (tables, text, etc.)
 * @param period - The period designation (e.g., "1st", "2nd", "3rd")
 * @returns Array of student grades for the specified period
 */
export const extractPeriodGradesFromTemplate = (
  elements: CanvasElement[],
  period: string
): StudentPeriodGrade[] => {
  const grades: StudentPeriodGrade[] = [];
  
  if (!period) {
    console.warn('⚠️ No period specified for grade extraction');
    return grades;
  }
  
  console.log(`📊 Extracting period grades for: ${period}`);
  
  // Find table elements
  for (const element of elements) {
    if (element.type === 'table') {
      const tableElement = element as TableElementProps;
      const tableData = tableElement.data;
      
      if (!tableData || tableData.length < 2) {
        continue; // Need at least header + 1 data row
      }
      
      const headerRow = tableData[0];
      
      // Find the period column
      const periodColIndex = findPeriodColumnIndex(headerRow, period);
      
      if (periodColIndex === -1) {
        console.log('ℹ️ Period column not found in this table, checking next...');
        continue;
      }
      
      console.log(`✅ Found period column "${period}" at index ${periodColIndex}`);
      
      // Find student identification columns
      const { nameCol, idCol } = findStudentIdentificationColumns(headerRow);
      
      if (nameCol === -1 || idCol === -1) {
        console.warn('⚠️ Could not find student name or ID columns');
        continue;
      }
      
      console.log(`📋 Student columns - Name: ${nameCol}, ID: ${idCol}, Period Grade: ${periodColIndex}`);
      
      // Extract grades for each student (skip header row)
      for (let rowIndex = 1; rowIndex < tableData.length; rowIndex++) {
        const row = tableData[rowIndex];
        
        const studentName = row[nameCol]?.content?.trim() || '';
        const studentIdNumber = row[idCol]?.content?.trim() || '';
        const periodGrade = row[periodColIndex]?.content?.trim() || '';
        
        // Only add if we have valid student data
        if (studentName && studentIdNumber) {
          grades.push({
            studentId: studentIdNumber, // Will be matched to actual student ID later
            studentName,
            studentIdNumber,
            periodGrade: periodGrade
          });
          
          console.log(`  ✓ ${studentName} (ID: ${studentIdNumber}): ${periodGrade}`);
        }
      }
      
      // If we found grades in this table, we're done
      if (grades.length > 0) {
        console.log(`✅ Extracted ${grades.length} student grades for period "${period}"`);
        break;
      }
    }
  }
  
  if (grades.length === 0) {
    console.warn(`⚠️ No grades found for period "${period}"`);
  }
  
  return grades;
};

/**
 * Validate that extracted grades are ready for publishing
 */
export const validatePeriodGrades = (grades: StudentPeriodGrade[]): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (grades.length === 0) {
    errors.push('No student grades found in template');
    return { valid: false, errors };
  }
  
  // Check for missing data
  grades.forEach((grade, index) => {
    if (!grade.studentName) {
      errors.push(`Student at row ${index + 2} is missing name`);
    }
    if (!grade.studentIdNumber) {
      errors.push(`Student at row ${index + 2} is missing ID number`);
    }
    if (grade.periodGrade === '' || grade.periodGrade === null || grade.periodGrade === undefined) {
      errors.push(`${grade.studentName || `Student at row ${index + 2}`} is missing period grade`);
    }
  });
  
  return {
    valid: errors.length === 0,
    errors
  };
};
