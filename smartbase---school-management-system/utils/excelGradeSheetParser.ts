import * as XLSX from 'xlsx';
import { GradeColumn, GradeSheetTemplate } from '../types/gradeSheetTypes';

export interface ExcelParseResult {
  success: boolean;
  template?: GradeSheetTemplate;
  columns?: GradeColumn[];
  errors?: string[];
  warnings?: string[];
  preview?: {
    headers: string[];
    sampleData: any[][]; // ALL rows from Excel file
    metadata: {
      totalColumns: number;
      detectedWeights: boolean;
      detectedMaxValues: boolean;
      totalRows?: number; // Total number of data rows
    };
  };
}

export interface ExcelTemplateMetadata {
  templateName?: string;
  subject?: string;
  className?: string;
  period?: 'First' | 'Second' | 'Third' | 'Exam' | 'Final';
  academicYear?: string;
}

/**
 * Parse an Excel file and extract grade sheet template structure
 * Expected Excel format:
 * - First row: Column headers (e.g., "Student Name", "Quiz 1 (10%)", "Midterm (30%)", etc.)
 * - Second row (optional): Max values for each column
 * - Remaining rows: Sample/template data
 * 
 * Headers can include weight in parentheses: "Assignment 1 (20%)"
 * Headers can include max value in brackets: "Quiz 1 [50]" or "Quiz 1 (20%) [50]"
 */
export async function parseExcelGradeSheet(
  file: File,
  metadata?: ExcelTemplateMetadata
): Promise<ExcelParseResult> {
  const errors: string[] = [];
  const warnings: string[] = [];

  try {
    // Read the file
    const data = await file.arrayBuffer();
    const workbook = XLSX.read(data, { type: 'array' });

    // Get the first sheet
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      errors.push('No sheets found in Excel file');
      return { success: false, errors };
    }

    const worksheet = workbook.Sheets[firstSheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

    if (jsonData.length === 0) {
      errors.push('Excel sheet is empty');
      return { success: false, errors };
    }

    // Extract headers from first row
    const headers = jsonData[0] as string[];
    if (!headers || headers.length === 0) {
      errors.push('No headers found in first row');
      return { success: false, errors };
    }

    // Parse columns from headers
    const columns: GradeColumn[] = [];
    let columnOrder = 0;
    let detectedWeights = false;
    let detectedMaxValues = false;

    for (let i = 0; i < headers.length; i++) {
      const header = headers[i]?.toString().trim();
      if (!header) continue;

      // Skip common non-grade columns
      const lowerHeader = header.toLowerCase();
      if (
        lowerHeader === 'student name' ||
        lowerHeader === 'student id' ||
        lowerHeader === 'id' ||
        lowerHeader === 'name' ||
        lowerHeader === 'no' ||
        lowerHeader === '#' ||
        lowerHeader === 'total' ||
        lowerHeader === 'average' ||
        lowerHeader === 'grade' ||
        lowerHeader === 'remarks'
      ) {
        continue;
      }

      // Parse column name, weight, and max value
      const columnInfo = parseColumnHeader(header);
      
      if (columnInfo.weight !== undefined) detectedWeights = true;
      if (columnInfo.maxValue !== undefined) detectedMaxValues = true;

      const column: GradeColumn = {
        id: `col-${columnOrder + 1}`,
        name: columnInfo.name,
        weight: columnInfo.weight || 0,
        order: columnOrder++,
        isEditable: true,
        isAutoCalculated: false,
        minValue: 0,
        maxValue: columnInfo.maxValue || 100,
        category: detectCategory(columnInfo.name)
      };

      columns.push(column);
    }

    if (columns.length === 0) {
      errors.push('No valid grade columns found in Excel file');
      return { success: false, errors };
    }

    // Validate total weight
    const totalWeight = columns.reduce((sum, col) => sum + col.weight, 0);
    if (detectedWeights && Math.abs(totalWeight - 100) > 0.1) {
      warnings.push(
        `Total weight is ${totalWeight.toFixed(1)}%. It should equal 100%. Weights will be normalized.`
      );
      
      // Normalize weights
      if (totalWeight > 0) {
        columns.forEach(col => {
          col.weight = (col.weight / totalWeight) * 100;
        });
      }
    } else if (!detectedWeights) {
      // Distribute weight equally if not specified
      const equalWeight = 100 / columns.length;
      columns.forEach(col => {
        col.weight = equalWeight;
      });
      warnings.push(`No weights detected. Distributing weight equally (${equalWeight.toFixed(1)}% per column)`);
    }

    // Create template
    const template: GradeSheetTemplate = {
      id: `template-${Date.now()}`,
      name: metadata?.templateName || file.name.replace(/\.[^/.]+$/, ''),
      subject: metadata?.subject || 'General',
      className: metadata?.className || 'Not Specified',
      period: metadata?.period || 'First',
      columns: columns,
      createdBy: 'admin',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isActive: true,
      formula: generateFormula(columns)
    };

    // Create preview - capture ALL rows from Excel (not just 5)
    const preview = {
      headers: headers.filter(h => h && h.toString().trim()),
      sampleData: jsonData.slice(1), // ALL data rows after header
      metadata: {
        totalColumns: columns.length,
        detectedWeights,
        detectedMaxValues,
        totalRows: jsonData.length - 1 // Total number of data rows
      }
    };

    return {
      success: true,
      template,
      columns,
      warnings: warnings.length > 0 ? warnings : undefined,
      preview
    };

  } catch (error: any) {
    errors.push(`Error parsing Excel file: ${error.message}`);
    return { success: false, errors };
  }
}

/**
 * Parse a column header to extract name, weight, and max value
 * Examples:
 * - "Quiz 1 (20%)" -> { name: "Quiz 1", weight: 20 }
 * - "Midterm [50]" -> { name: "Midterm", maxValue: 50 }
 * - "Assignment (15%) [30]" -> { name: "Assignment", weight: 15, maxValue: 30 }
 */
function parseColumnHeader(header: string): {
  name: string;
  weight?: number;
  maxValue?: number;
} {
  let name = header;
  let weight: number | undefined;
  let maxValue: number | undefined;

  // Extract weight from parentheses: (20%)
  const weightMatch = header.match(/\((\d+(?:\.\d+)?)\s*%?\)/);
  if (weightMatch) {
    weight = parseFloat(weightMatch[1]);
    name = name.replace(weightMatch[0], '').trim();
  }

  // Extract max value from brackets: [50]
  const maxValueMatch = header.match(/\[(\d+(?:\.\d+)?)\]/);
  if (maxValueMatch) {
    maxValue = parseFloat(maxValueMatch[1]);
    name = name.replace(maxValueMatch[0], '').trim();
  }

  return { name, weight, maxValue };
}

/**
 * Detect the category based on column name
 */
function detectCategory(columnName: string): GradeColumn['category'] {
  const lower = columnName.toLowerCase();
  
  if (lower.includes('quiz')) return 'quiz';
  if (lower.includes('assignment') || lower.includes('homework')) return 'assignment';
  if (lower.includes('test')) return 'test';
  if (lower.includes('exam') || lower.includes('final') || lower.includes('midterm')) return 'exam';
  if (lower.includes('project')) return 'project';
  if (lower.includes('attendance') || lower.includes('participation')) return 'attendance';
  
  return 'custom';
}

/**
 * Generate a formula string from columns
 */
function generateFormula(columns: GradeColumn[]): string {
  const parts = columns.map(col => `(${col.name} × ${col.weight.toFixed(1)}%)`);
  return parts.join(' + ');
}

/**
 * Validate an Excel file before parsing
 */
export function validateExcelFile(file: File): { valid: boolean; error?: string } {
  // Check file extension
  const validExtensions = ['.xlsx', '.xls', '.csv'];
  const fileExtension = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));
  
  if (!validExtensions.includes(fileExtension)) {
    return {
      valid: false,
      error: `Invalid file type. Please upload an Excel file (${validExtensions.join(', ')})`
    };
  }

  // Check file size (max 5MB)
  const maxSize = 5 * 1024 * 1024; // 5MB
  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'File size exceeds 5MB limit'
    };
  }

  return { valid: true };
}

/**
 * Export template structure to Excel format
 * This creates a template file that teachers can fill in
 */
export function exportTemplateToExcel(template: GradeSheetTemplate, students: string[]): Blob {
  // Create headers with weights and max values
  const headers = [
    '#',
    'Student Name',
    'Student ID',
    ...template.columns.map(col => 
      `${col.name} (${col.weight.toFixed(1)}%) [${col.maxValue}]`
    ),
    'Total',
    'Average',
    'Grade'
  ];

  // Create sample rows for students
  const rows = students.map((studentName, index) => [
    index + 1,
    studentName,
    `STU${String(index + 1).padStart(4, '0')}`,
    ...template.columns.map(() => ''), // Empty cells for grades
    '', // Total
    '', // Average
    '' // Grade
  ]);

  // Create worksheet
  const wsData = [headers, ...rows];
  const ws = XLSX.utils.aoa_to_sheet(wsData);

  // Set column widths
  ws['!cols'] = [
    { wch: 5 },  // #
    { wch: 25 }, // Student Name
    { wch: 15 }, // Student ID
    ...template.columns.map(() => ({ wch: 12 })),
    { wch: 10 }, // Total
    { wch: 10 }, // Average
    { wch: 8 }   // Grade
  ];

  // Create workbook
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, template.subject);

  // Generate Excel file
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  return new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
