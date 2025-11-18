/**
 * Grade Publication Service
 * 
 * Handles the extraction and publication of individual student grades
 * from master grade sheets while preserving the original design settings.
 */

import { MasterGradeSheet, StudentGradeEntry } from '../types';
import { GradeSheetTemplate, GradeColumn } from '../types/gradeSheetTypes';
import { calculateTotal, calculateAverage, getLetterGrade } from './gradeCalculations';

export interface PublicationOptions {
  includeAttendance: boolean;
  includeRemarks: boolean;
  notifyParents: boolean;
  publishDate?: string;
}

export interface DesignSettings {
  headerBgColor: string;
  headerTextColor: string;
  headerFontSize: string;
  cellBorderColor: string;
  cellPadding: string;
  alternateRowColor: string;
  emptyCellColor: string;
  invalidCellColor: string;
  totalColumnBg: string;
  totalColumnText: string;
  averageColumnBg: string;
  averageColumnText: string;
  gradeColumnBg: string;
  gradeColumnText: string;
  formulaBarBg: string;
  formulaBarText: string;
  statsCardBg: string;
  statsTextColor: string;
}

export interface PublishedStudentGrade {
  id: string;
  studentId: string;
  studentName: string;
  masterGradeSheetId: string;
  templateId: string;
  academicTerm: string;
  academicYear: string;
  subjectName: string;
  className: string;
  designSettings: DesignSettings;
  columns: GradeColumn[];
  grades: { [columnId: string]: number };
  total: number;
  average: number;
  letterGrade: string;
  attendance?: number;
  remarks?: string;
  publishedAt: string;
  publishedBy: string;
  verificationPin: string;
  verificationQRCode: string;
}

export interface PublicationResult {
  success: boolean;
  published: number;
  failed: number;
  errors: string[];
  publishedGrades: PublishedStudentGrade[];
}

/**
 * Extract individual student grades from master grade sheet
 * 
 * @param masterSheet - The approved master grade sheet
 * @param template - The grade sheet template with design settings
 * @param options - Publication options (attendance, remarks, notifications)
 * @returns Array of published student grades
 */
export function extractStudentGrades(
  masterSheet: MasterGradeSheet,
  template: GradeSheetTemplate,
  options: PublicationOptions
): PublishedStudentGrade[] {
  const publishedGrades: PublishedStudentGrade[] = [];

  masterSheet.grades.forEach(studentEntry => {
    const publishedGrade = createPublishedGrade(
      studentEntry,
      masterSheet,
      template,
      options
    );
    publishedGrades.push(publishedGrade);
  });

  return publishedGrades;
}

/**
 * Create a published grade record for a single student
 */
function createPublishedGrade(
  studentEntry: StudentGradeEntry,
  masterSheet: MasterGradeSheet,
  template: GradeSheetTemplate,
  options: PublicationOptions
): PublishedStudentGrade {
  // Get only editable columns (exclude auto-calculated ones)
  const editableColumns = template.columns.filter(col => !col.isAutoCalculated);
  
  // Extract grades for this student
  const grades: { [columnId: string]: number } = {};
  editableColumns.forEach(col => {
    if (studentEntry.scores[col.id] !== undefined) {
      grades[col.id] = studentEntry.scores[col.id];
    }
  });

  // Calculate totals using the gradeCalculations utility
  const studentGrade = { studentId: studentEntry.studentId, ...grades } as any;
  const total = calculateTotal(studentGrade, editableColumns);
  const average = calculateAverage(studentGrade, editableColumns);
  const letterGrade = getLetterGrade(total);

  // Generate verification credentials
  const verificationPin = generateVerificationPin();
  const qrCodeData = generateQRCodeData(
    studentEntry.studentId,
    masterSheet.id,
    verificationPin
  );

  // Extract design settings from template
  const designSettings = extractDesignSettings(template);

  return {
    id: `published-${Date.now()}-${studentEntry.studentId}`,
    studentId: studentEntry.studentId,
    studentName: studentEntry.studentName,
    masterGradeSheetId: masterSheet.id,
    templateId: template.id,
    academicTerm: masterSheet.academicTerm,
    academicYear: masterSheet.academicYear,
    subjectName: masterSheet.subjectName,
    className: masterSheet.className,
    designSettings,
    columns: template.columns, // Include all columns (with formatting info)
    grades,
    total,
    average,
    letterGrade,
    attendance: options.includeAttendance ? studentEntry.attendance : undefined,
    remarks: options.includeRemarks ? studentEntry.remarks : undefined,
    publishedAt: options.publishDate || new Date().toISOString(),
    publishedBy: 'admin', // TODO: Should be actual admin ID from context
    verificationPin,
    verificationQRCode: qrCodeData,
  };
}

/**
 * Extract design settings from template
 * If template has custom design settings, use those; otherwise use defaults
 */
function extractDesignSettings(template: GradeSheetTemplate): DesignSettings {
  // TODO: Templates should store their design settings
  // For now, using sensible defaults that match AdminMasterGradeSheetDesigner
  return {
    headerBgColor: '#2563EB', // primary-600
    headerTextColor: '#FFFFFF',
    headerFontSize: '0.875rem',
    cellBorderColor: '#D1D5DB', // neutral-300
    cellPadding: '0.75rem',
    alternateRowColor: '#F9FAFB', // neutral-50
    emptyCellColor: '#FEF3C7', // yellow-50
    invalidCellColor: '#FEE2E2', // red-100
    totalColumnBg: '#D1FAE5', // emerald-50
    totalColumnText: '#047857', // emerald-700
    averageColumnBg: '#DBEAFE', // blue-50
    averageColumnText: '#1D4ED8', // blue-700
    gradeColumnBg: '#EDE9FE', // purple-50
    gradeColumnText: '#6D28D9', // purple-700
    formulaBarBg: '#F9FAFB', // neutral-50
    formulaBarText: '#1F2937', // neutral-800
    statsCardBg: '#FFFFFF',
    statsTextColor: '#374151', // neutral-700
  };
}

/**
 * Generate a 6-digit verification PIN
 */
function generateVerificationPin(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Generate QR code data for verification
 * Creates a full URL with encrypted data that can be scanned and opened
 * 
 * @param studentId - Student ID
 * @param gradeSheetId - Published grade sheet ID
 * @param pin - Verification PIN (NOT included in QR for security)
 * @param schoolId - School ID for multi-tenant support
 * @returns Full URL for QR code
 */
function generateQRCodeData(
  studentId: string,
  gradeSheetId: string,
  pin: string,
  schoolId: string = 'default'
): string {
  const data = {
    sid: studentId, // Shortened keys to reduce QR size
    gid: gradeSheetId,
    ts: Date.now(),
    sch: schoolId,
    v: '1.0', // Version for future compatibility
  };
  
  // Convert to base64 for QR code (PIN is NOT included for security)
  let encodedData = '';
  if (typeof window !== 'undefined' && window.btoa) {
    encodedData = window.btoa(JSON.stringify(data));
  } else if (typeof Buffer !== 'undefined') {
    encodedData = Buffer.from(JSON.stringify(data)).toString('base64');
  } else {
    encodedData = JSON.stringify(data);
  }
  
  // Return full URL that can be scanned
  // In production, replace with actual domain
  const baseUrl = typeof window !== 'undefined' 
    ? window.location.origin 
    : 'https://smartbase.school';
  
  return `${baseUrl}/verify-grade?code=${encodeURIComponent(encodedData)}`;
}

/**
 * Decode QR code data
 * Extracts student ID, grade sheet ID, and other metadata from QR code
 */
export function decodeQRCodeData(encodedData: string): {
  studentId: string;
  gradeSheetId: string;
  timestamp: number;
  schoolId: string;
  version: string;
} | null {
  try {
    let decodedString = '';
    
    // Decode from base64
    if (typeof window !== 'undefined' && window.atob) {
      decodedString = window.atob(encodedData);
    } else if (typeof Buffer !== 'undefined') {
      decodedString = Buffer.from(encodedData, 'base64').toString('utf-8');
    } else {
      decodedString = encodedData;
    }
    
    const data = JSON.parse(decodedString);
    
    // Map shortened keys back to full names
    return {
      studentId: data.sid,
      gradeSheetId: data.gid,
      timestamp: data.ts,
      schoolId: data.sch || 'default',
      version: data.v || '1.0',
    };
  } catch (error) {
    console.error('Failed to decode QR code data:', error);
    return null;
  }
}

/**
 * Check if QR code has expired
 * Default expiry: 1 year from creation
 */
export function isQRCodeExpired(timestamp: number, expiryDays: number = 365): boolean {
  const now = Date.now();
  const expiryMs = expiryDays * 24 * 60 * 60 * 1000;
  return (now - timestamp) > expiryMs;
}

/**
 * Validate that a grade sheet is ready for publication
 */
export function validateForPublication(
  masterSheet: MasterGradeSheet
): { isValid: boolean; errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check status
  if (masterSheet.status !== 'approved') {
    errors.push('Grade sheet must be approved by admin before publication');
  }

  // Check for students
  if (!masterSheet.grades || masterSheet.grades.length === 0) {
    errors.push('Grade sheet has no student records');
  }

  // Check for empty grades
  const incompleteStudents = masterSheet.grades.filter(grade => {
    return !grade.scores || Object.keys(grade.scores).length === 0;
  });

  if (incompleteStudents.length > 0) {
    warnings.push(
      `${incompleteStudents.length} student(s) have no grades entered: ${
        incompleteStudents.map(s => s.studentName).join(', ')
      }`
    );
  }

  // Check for missing attendance (if tracking attendance)
  const missingAttendance = masterSheet.grades.filter(
    grade => grade.attendance === undefined || grade.attendance === null
  );

  if (missingAttendance.length > 0 && missingAttendance.length < masterSheet.grades.length) {
    warnings.push(`${missingAttendance.length} student(s) missing attendance data`);
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Batch publish grades for multiple students
 * 
 * @param publishedGrades - Array of published grade records to save
 * @param notifyParents - Whether to send notifications to parents
 * @returns Publication result with success/failure counts
 */
export async function batchPublishGrades(
  publishedGrades: PublishedStudentGrade[],
  notifyParents: boolean = true
): Promise<PublicationResult> {
  let published = 0;
  let failed = 0;
  const errors: string[] = [];

  for (const grade of publishedGrades) {
    try {
      // Save to database
      await savePublishedGrade(grade);
      
      // Notify parents if requested
      if (notifyParents) {
        await notifyParentOfGradePublication(grade);
      }
      
      published++;
    } catch (error: any) {
      failed++;
      errors.push(`Failed to publish grade for ${grade.studentName}: ${error.message}`);
    }
  }

  return {
    success: failed === 0,
    published,
    failed,
    errors,
    publishedGrades: publishedGrades.slice(0, published),
  };
}

/**
 * Save a published grade to the database
 * TODO: Implement actual database persistence
 */
async function savePublishedGrade(grade: PublishedStudentGrade): Promise<void> {
  // This should save to a PublishedGrades collection/table
  // For now, just logging
  console.log('Saving published grade:', {
    id: grade.id,
    studentId: grade.studentId,
    studentName: grade.studentName,
    subject: grade.subjectName,
    total: grade.total,
    average: grade.average,
    grade: grade.letterGrade,
  });
  
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 100));
  
  // TODO: Implement actual database save
  // await fetch('/api/grades/published', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(grade),
  // });
}

/**
 * Notify parent of grade publication
 * TODO: Implement actual notification system (email/SMS)
 */
async function notifyParentOfGradePublication(grade: PublishedStudentGrade): Promise<void> {
  console.log('Notifying parent for student:', grade.studentName);
  
  // Simulate notification
  await new Promise(resolve => setTimeout(resolve, 50));
  
  // TODO: Implement actual notification
  // const message = `
  //   New grades published for ${grade.studentName}
  //   Subject: ${grade.subjectName}
  //   Grade: ${grade.letterGrade} (${grade.average.toFixed(2)}%)
  //   View details in your parent portal.
  // `;
  // await sendNotification(grade.studentId, message);
}

/**
 * Verify a published grade using PIN
 */
export function verifyPublishedGrade(
  grade: PublishedStudentGrade,
  inputPin: string
): { isValid: boolean; message: string } {
  if (grade.verificationPin === inputPin) {
    return {
      isValid: true,
      message: 'Grade verified successfully. This is an authentic grade record.',
    };
  }
  
  return {
    isValid: false,
    message: 'Invalid verification PIN. This grade record could not be verified.',
  };
}


/**
 * Get publication statistics for a master grade sheet
 */
export function getPublicationStatistics(
  publishedGrades: PublishedStudentGrade[]
): {
  totalStudents: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  passRate: number;
  gradeDistribution: { [grade: string]: number };
} {
  if (publishedGrades.length === 0) {
    return {
      totalStudents: 0,
      averageScore: 0,
      highestScore: 0,
      lowestScore: 0,
      passRate: 0,
      gradeDistribution: {},
    };
  }

  const scores = publishedGrades.map(g => g.average);
  const averageScore = scores.reduce((a, b) => a + b, 0) / scores.length;
  const highestScore = Math.max(...scores);
  const lowestScore = Math.min(...scores);
  
  // Calculate pass rate (assuming 60% is passing)
  const passingGrades = scores.filter(s => s >= 60).length;
  const passRate = (passingGrades / scores.length) * 100;
  
  // Grade distribution
  const gradeDistribution: { [grade: string]: number } = {};
  publishedGrades.forEach(g => {
    gradeDistribution[g.letterGrade] = (gradeDistribution[g.letterGrade] || 0) + 1;
  });

  return {
    totalStudents: publishedGrades.length,
    averageScore,
    highestScore,
    lowestScore,
    passRate,
    gradeDistribution,
  };
}

/**
 * Filter students for selective publication
 */
export function filterStudentsForPublication(
  masterSheet: MasterGradeSheet,
  studentIds?: string[]
): StudentGradeEntry[] {
  if (!studentIds || studentIds.length === 0) {
    return masterSheet.grades;
  }
  
  return masterSheet.grades.filter(grade => 
    studentIds.includes(grade.studentId)
  );
}

/**
 * Generate a publication preview for admin review
 */
export function generatePublicationPreview(
  masterSheet: MasterGradeSheet,
  template: GradeSheetTemplate,
  maxSamples: number = 3
): PublishedStudentGrade[] {
  const options: PublicationOptions = {
    includeAttendance: true,
    includeRemarks: true,
    notifyParents: false,
  };
  
  // Get a sample of students
  const sampleStudents = masterSheet.grades.slice(0, maxSamples);
  const sampleSheet = { ...masterSheet, grades: sampleStudents };
  
  return extractStudentGrades(sampleSheet, template, options);
}
