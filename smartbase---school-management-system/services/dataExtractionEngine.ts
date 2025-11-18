import { CanvasElement, TableElementProps, GradeSheetConfiguration, GradeSubmission, TableCell } from '../types/academics';
import { fuzzyMatchSubject } from './gradesheetStructureDetector';

/**
 * Data Extraction Engine
 * Parses teacher submissions and extracts student-specific grade data
 */

export interface StudentGradeEntry {
  studentName: string;
  studentId?: string;
  grades: Record<string, string | number>; // { subject: grade } or { period: grade }
  rawData?: any;
}

export interface ExtractionResult {
  studentEntries: StudentGradeEntry[];
  errors: string[];
  warnings: string[];
}

/**
 * Extract student data from a teacher's grade submission
 * Uses the configuration to understand the structure
 */
export function extractStudentDataFromSubmission(
  submissionElements: CanvasElement[],
  config: GradeSheetConfiguration,
  subject: string
): ExtractionResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const studentEntries: StudentGradeEntry[] = [];

  try {
    // Find the grades table
    const gradesTableMapping = config.fieldMappings.find(m => m.field === 'gradesTable');
    if (!gradesTableMapping) {
      errors.push('No grades table mapping found in configuration');
      return { studentEntries: [], errors, warnings };
    }

    const tableElement = submissionElements.find(
      el => el.id === gradesTableMapping.elementId && el.type === 'table'
    ) as TableElementProps;

    if (!tableElement) {
      errors.push(`Grades table element not found: ${gradesTableMapping.elementId}`);
      return { studentEntries: [], errors, warnings };
    }

    // Extract data based on table structure
    const structure = config.tableStructure;
    const tableData = tableElement.data;

    if (structure.subjectsIn === 'rows') {
      // Subjects are in rows, periods are in columns
      // Each row represents a student, columns are periods
      for (let rowIdx = structure.dataStartRow; rowIdx < tableData.length; rowIdx++) {
        const row = tableData[rowIdx];
        
        // Extract student name from subject column
        const studentName = row[structure.subjectColumnIndex || 0]?.content || '';
        
        if (!studentName || studentName.trim() === '') {
          warnings.push(`Row ${rowIdx}: Empty student name`);
          continue;
        }

        // Extract grades from period columns
        const grades: Record<string, string | number> = {};
        
        for (let colIdx = structure.dataStartColumn; colIdx < row.length; colIdx++) {
          const cell = row[colIdx];
          const headerCell = tableData[0][colIdx]; // Get period name from header
          const periodName = headerCell?.content || `Period ${colIdx}`;
          
          // Parse grade value
          const gradeValue = parseGradeValue(cell?.content);
          if (gradeValue !== null) {
            grades[periodName] = gradeValue;
          }
        }

        studentEntries.push({
          studentName: studentName.trim(),
          grades,
          rawData: row
        });
      }
    } else {
      // Subjects are in columns, periods are in rows
      // Less common structure
      warnings.push('Column-based subject structure detected - using alternative parsing');
      
      // Header row contains subjects
      const headerRow = tableData[structure.subjectRowIndex || 0];
      
      for (let colIdx = structure.dataStartColumn; colIdx < headerRow.length; colIdx++) {
        const studentName = headerRow[colIdx]?.content || '';
        
        if (!studentName || studentName.trim() === '') {
          warnings.push(`Column ${colIdx}: Empty student name`);
          continue;
        }

        const grades: Record<string, string | number> = {};
        
        // Extract grades from rows (periods)
        for (let rowIdx = structure.dataStartRow; rowIdx < tableData.length; rowIdx++) {
          const cell = tableData[rowIdx][colIdx];
          const periodName = tableData[rowIdx][0]?.content || `Period ${rowIdx}`;
          
          const gradeValue = parseGradeValue(cell?.content);
          if (gradeValue !== null) {
            grades[periodName] = gradeValue;
          }
        }

        studentEntries.push({
          studentName: studentName.trim(),
          grades,
          rawData: { columnIndex: colIdx }
        });
      }
    }

  } catch (error) {
    errors.push(`Extraction error: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }

  return {
    studentEntries,
    errors,
    warnings
  };
}

/**
 * Parse grade value from cell content
 * Handles numbers, percentages, letter grades, etc.
 */
function parseGradeValue(content: string | undefined): string | number | null {
  if (!content || content.trim() === '') {
    return null;
  }

  const trimmed = content.trim();

  // Try parsing as number
  const numericValue = parseFloat(trimmed.replace(/[^\d.-]/g, ''));
  if (!isNaN(numericValue)) {
    return numericValue;
  }

  // Return as string (for letter grades, etc.)
  return trimmed;
}

/**
 * Match student entries from submissions to actual student records
 * Uses fuzzy matching for names
 */
export interface StudentRecord {
  id: string;
  name: string;
  classId: string;
}

export interface MatchedStudentData {
  student: StudentRecord;
  grades: Record<string, Record<string, string | number>>; // { subject: { period: grade } }
  matchConfidence: number;
}

export function matchStudentsWithSubmissions(
  students: StudentRecord[],
  submissions: GradeSubmission[],
  config: GradeSheetConfiguration
): MatchedStudentData[] {
  const matchedData: MatchedStudentData[] = [];

  // Extract data from all submissions
  const submissionDataBySubject: Record<string, StudentGradeEntry[]> = {};

  // This would need access to submission elements - simplified for now
  // In practice, you'd fetch submission elements from Firestore
  
  // For each student, try to find their data across all submissions
  students.forEach(student => {
    const studentData: MatchedStudentData = {
      student,
      grades: {},
      matchConfidence: 0
    };

    let totalMatches = 0;
    let successfulMatches = 0;

    submissions.forEach(submission => {
      const subject = submission.subject;
      
      // In a real implementation, you'd extract student entries from submission elements
      // For now, we use the submittedData if available
      if (submission.submittedData) {
        const studentEntry = submission.submittedData.find(entry => 
          fuzzyMatchStudentName(entry.studentId, student.name, student.id)
        );

        if (studentEntry) {
          studentData.grades[subject] = studentEntry.grades;
          successfulMatches++;
        }
        totalMatches++;
      }
    });

    studentData.matchConfidence = totalMatches > 0 ? successfulMatches / totalMatches : 0;
    matchedData.push(studentData);
  });

  return matchedData;
}

/**
 * Fuzzy match student names using Levenshtein distance
 */
function fuzzyMatchStudentName(submittedName: string, actualName: string, studentId: string): boolean {
  const normalizedSubmitted = submittedName.toLowerCase().trim();
  const normalizedActual = actualName.toLowerCase().trim();
  const normalizedId = studentId.toLowerCase().trim();

  // Exact match
  if (normalizedSubmitted === normalizedActual || normalizedSubmitted === normalizedId) {
    return true;
  }

  // Contains match
  if (normalizedSubmitted.includes(normalizedActual) || normalizedActual.includes(normalizedSubmitted)) {
    return true;
  }

  // Levenshtein distance match (allow up to 3 character differences)
  const distance = levenshteinDistance(normalizedSubmitted, normalizedActual);
  return distance <= 3;
}

/**
 * Calculate Levenshtein distance
 */
function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

/**
 * Validate extracted data
 */
export function validateExtractedData(
  entries: StudentGradeEntry[],
  expectedStudents: string[]
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Check for duplicate students
  const nameMap = new Map<string, number>();
  entries.forEach(entry => {
    const count = nameMap.get(entry.studentName) || 0;
    nameMap.set(entry.studentName, count + 1);
  });

  nameMap.forEach((count, name) => {
    if (count > 1) {
      errors.push(`Duplicate student entry: ${name} appears ${count} times`);
    }
  });

  // Check for missing students
  const extractedNames = new Set(entries.map(e => e.studentName.toLowerCase().trim()));
  expectedStudents.forEach(expected => {
    if (!extractedNames.has(expected.toLowerCase().trim())) {
      errors.push(`Missing student: ${expected}`);
    }
  });

  return {
    valid: errors.length === 0,
    errors
  };
}
