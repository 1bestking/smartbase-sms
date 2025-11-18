import { db } from '../src/config/firebase';
import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  doc,
  writeBatch,
  serverTimestamp
} from 'firebase/firestore';

/**
 * Bulk Publishing Service
 * Handles error-free bulk publishing of grades to student report cards
 * with comprehensive validation and transaction safety
 */

export interface BulkPublishOptions {
  schoolId: string;
  classId: string;
  academicYear: string;
  publishedBy: string;
}

export interface StudentGradeData {
  studentId: string;
  studentIdNumber: string;
  studentName: string;
  subject: string;
  finalGrade: string | number;
  submissionId: string;
}

export interface ValidationResult {
  isValid: boolean;
  studentCount: number;
  validStudents: StudentGradeData[];
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationError {
  type: 'STUDENT_NOT_FOUND' | 'NO_REPORT_CARD' | 'ID_MISMATCH' | 'NO_TEMPLATE' | 'INVALID_GRADE';
  studentId?: string;
  studentName?: string;
  subject?: string;
  message: string;
}

export interface ValidationWarning {
  type: 'DUPLICATE_GRADE' | 'MISSING_SUBJECT' | 'NAME_MISMATCH';
  studentId?: string;
  studentName?: string;
  subject?: string;
  message: string;
}

export interface BulkPublishResult {
  success: boolean;
  totalStudents: number;
  successfullyPublished: number;
  failed: number;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  publishedGrades: Array<{
    studentId: string;
    studentName: string;
    subjects: string[];
  }>;
}

/**
 * Main function: Validate and publish grades to student report cards
 */
export async function validateAndPublishToReportCards(
  options: BulkPublishOptions
): Promise<BulkPublishResult> {
  const { schoolId, classId, academicYear } = options;
  
  console.log('🚀 Starting bulk validation and publishing...', options);
  
  // Step 1: Validate report card template assignment
  const templateValidation = await validateReportCardTemplate(schoolId, classId);
  if (!templateValidation.valid) {
    return {
      success: false,
      totalStudents: 0,
      successfullyPublished: 0,
      failed: 0,
      errors: [{
        type: 'NO_TEMPLATE',
        message: templateValidation.message
      }],
      warnings: [],
      publishedGrades: []
    };
  }
  
  // Step 2: Collect all grade data from approved submissions
  const gradeData = await collectGradeDataFromSubmissions(schoolId, classId, academicYear);
  
  if (gradeData.length === 0) {
    return {
      success: false,
      totalStudents: 0,
      successfullyPublished: 0,
      failed: 0,
      errors: [{
        type: 'STUDENT_NOT_FOUND',
        message: 'No grade data found in approved submissions'
      }],
      warnings: [],
      publishedGrades: []
    };
  }
  
  console.log(`📊 Collected ${gradeData.length} grade entries from submissions`);
  
  // Step 3: Validate all grade data
  const validation = await validateGradeData(schoolId, gradeData);
  
  console.log(`✅ Validation complete: ${validation.validStudents.length} valid, ${validation.errors.length} errors`);
  
  // Step 4: If no valid students, return early
  if (validation.validStudents.length === 0) {
    return {
      success: false,
      totalStudents: gradeData.length,
      successfullyPublished: 0,
      failed: gradeData.length,
      errors: validation.errors,
      warnings: validation.warnings,
      publishedGrades: []
    };
  }
  
  // Step 5: Publish validated grades in batches
  const publishResult = await publishGradesInBatches(
    schoolId,
    validation.validStudents,
    options.publishedBy
  );
  
  return {
    success: publishResult.successCount > 0,
    totalStudents: validation.studentCount,
    successfullyPublished: publishResult.successCount,
    failed: publishResult.failCount,
    errors: [...validation.errors, ...publishResult.errors],
    warnings: validation.warnings,
    publishedGrades: publishResult.published
  };
}

/**
 * Validate that report card template is assigned to class
 */
async function validateReportCardTemplate(
  schoolId: string,
  classId: string
): Promise<{ valid: boolean; message: string; templateId?: string }> {
  try {
    const assignmentsRef = doc(db, 'reportCardAssignments', schoolId);
    const assignmentsSnap = await getDoc(assignmentsRef);
    
    if (!assignmentsSnap.exists()) {
      return {
        valid: false,
        message: 'No report card assignments found. Please assign templates in Grade Settings → Report Cards tab.'
      };
    }
    
    const assignments = assignmentsSnap.data().assignments || {};
    
    // Try flexible matching
    let templateId = assignments[classId];
    
    if (!templateId) {
      // Try matching by number
      const extractNumber = (str: string) => {
        const match = String(str).match(/(\d+)/);
        return match ? match[1] : null;
      };
      
      const classNum = extractNumber(classId);
      const matchingKey = Object.keys(assignments).find(key => {
        const keyNum = extractNumber(key);
        return keyNum && keyNum === classNum;
      });
      
      templateId = matchingKey ? assignments[matchingKey] : null;
    }
    
    if (!templateId) {
      return {
        valid: false,
        message: `No report card template assigned to this class. Please assign a template in Grade Settings → Report Cards tab.`
      };
    }
    
    return {
      valid: true,
      message: 'Template assigned',
      templateId
    };
  } catch (error) {
    console.error('Error validating template:', error);
    return {
      valid: false,
      message: `Error checking template assignment: ${error}`
    };
  }
}

/**
 * Collect grade data from all approved submissions
 */
async function collectGradeDataFromSubmissions(
  schoolId: string,
  classId: string,
  academicYear: string
): Promise<StudentGradeData[]> {
  try {
    const submissionsRef = collection(db, 'gradeSubmissions');
    const q = query(
      submissionsRef,
      where('schoolId', '==', schoolId),
      where('classId', '==', classId),
      where('academicYear', '==', academicYear),
      where('status', '==', 'confirmed')
    );
    
    const snapshot = await getDocs(q);
    const allGradeData: StudentGradeData[] = [];
    
    for (const submissionDoc of snapshot.docs) {
      const submission = submissionDoc.data();
      
      // Extract grades from submission data
      const grades = await extractGradesFromSubmission(submissionDoc.id, submission);
      allGradeData.push(...grades);
    }
    
    return allGradeData;
  } catch (error) {
    console.error('Error collecting grade data:', error);
    return [];
  }
}

/**
 * Extract individual student grades from a submission
 */
async function extractGradesFromSubmission(
  submissionId: string,
  submission: any
): Promise<StudentGradeData[]> {
  const grades: StudentGradeData[] = [];
  
  try {
    // Get the filled data from the submission
    const filledData = submission.filledData || submission.data || [];
    const subject = submission.subject || 'Unknown';
    
    // Look for table elements that contain student data
    for (const element of filledData) {
      if (element.type === 'table' && element.data) {
        // Find column indices
        const headers = element.data[0] || [];
        const idColIndex = headers.findIndex((h: string) => 
          /student.*id|id.*number|student.*number/i.test(h)
        );
        const nameColIndex = headers.findIndex((h: string) => 
          /student.*name|name/i.test(h)
        );
        const gradeColIndex = headers.findIndex((h: string) => 
          /final.*grade|grade|total|mark/i.test(h)
        );
        
        if (idColIndex === -1 || gradeColIndex === -1) {
          console.warn(`⚠️ Could not find required columns in ${subject} submission`);
          continue;
        }
        
        // Process each row (skip header)
        for (let i = 1; i < element.data.length; i++) {
          const row = element.data[i];
          const studentId = row[idColIndex];
          const studentName = nameColIndex !== -1 ? row[nameColIndex] : '';
          const finalGrade = row[gradeColIndex];
          
          if (studentId && finalGrade) {
            grades.push({
              studentId: String(studentId).trim(),
              studentIdNumber: String(studentId).trim(),
              studentName: String(studentName).trim(),
              subject,
              finalGrade,
              submissionId
            });
          }
        }
      }
    }
  } catch (error) {
    console.error(`Error extracting grades from submission ${submissionId}:`, error);
  }
  
  return grades;
}

/**
 * Validate all grade data against student records
 */
async function validateGradeData(
  schoolId: string,
  gradeData: StudentGradeData[]
): Promise<ValidationResult> {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];
  const validStudents: StudentGradeData[] = [];
  const processedStudentIds = new Set<string>();
  
  // Group by student ID
  const gradesByStudent = new Map<string, StudentGradeData[]>();
  for (const grade of gradeData) {
    if (!gradesByStudent.has(grade.studentIdNumber)) {
      gradesByStudent.set(grade.studentIdNumber, []);
    }
    gradesByStudent.get(grade.studentIdNumber)!.push(grade);
  }
  
  console.log(`🔍 Validating ${gradesByStudent.size} unique students...`);
  
  // Validate each student
  for (const [studentIdNumber, grades] of gradesByStudent.entries()) {
    try {
      // Check if student report card exists
      const reportCardQuery = query(
        collection(db, 'studentReportCards'),
        where('schoolId', '==', schoolId),
        where('studentIdNumber', '==', studentIdNumber)
      );
      
      const reportCardSnap = await getDocs(reportCardQuery);
      
      if (reportCardSnap.empty) {
        errors.push({
          type: 'NO_REPORT_CARD',
          studentId: studentIdNumber,
          studentName: grades[0].studentName,
          message: `No report card found for student ${grades[0].studentName} (${studentIdNumber})`
        });
        continue;
      }
      
      // Student is valid - add all their grades
      for (const grade of grades) {
        validStudents.push(grade);
      }
      
      processedStudentIds.add(studentIdNumber);
      
    } catch (error) {
      errors.push({
        type: 'STUDENT_NOT_FOUND',
        studentId: studentIdNumber,
        message: `Error validating student ${studentIdNumber}: ${error}`
      });
    }
  }
  
  console.log(`✅ Validated ${processedStudentIds.size} students successfully`);
  
  return {
    isValid: validStudents.length > 0,
    studentCount: gradesByStudent.size,
    validStudents,
    errors,
    warnings
  };
}

/**
 * Publish grades in safe batches (Firestore limit: 500 operations per batch)
 */
async function publishGradesInBatches(
  schoolId: string,
  validGrades: StudentGradeData[],
  publishedBy: string
): Promise<{
  successCount: number;
  failCount: number;
  errors: ValidationError[];
  published: Array<{ studentId: string; studentName: string; subjects: string[] }>;
}> {
  const errors: ValidationError[] = [];
  const published = new Map<string, { studentId: string; studentName: string; subjects: Set<string> }>();
  
  // Group grades by student
  const gradesByStudent = new Map<string, StudentGradeData[]>();
  for (const grade of validGrades) {
    if (!gradesByStudent.has(grade.studentIdNumber)) {
      gradesByStudent.set(grade.studentIdNumber, []);
    }
    gradesByStudent.get(grade.studentIdNumber)!.push(grade);
  }
  
  const studentIds = Array.from(gradesByStudent.keys());
  const batchSize = 100; // Process 100 students at a time
  let successCount = 0;
  let failCount = 0;
  
  for (let i = 0; i < studentIds.length; i += batchSize) {
    const batchStudentIds = studentIds.slice(i, i + batchSize);
    const batch = writeBatch(db);
    let batchOps = 0;
    
    for (const studentIdNumber of batchStudentIds) {
      try {
        // Find the student's report card
        const reportCardQuery = query(
          collection(db, 'studentReportCards'),
          where('schoolId', '==', schoolId),
          where('studentIdNumber', '==', studentIdNumber)
        );
        
        const reportCardSnap = await getDocs(reportCardQuery);
        
        if (reportCardSnap.empty) continue;
        
        const reportCardDoc = reportCardSnap.docs[0];
        const reportCardData = reportCardDoc.data();
        const existingGrades = reportCardData.grades || {};
        
        // Update grades for this student
        const studentGrades = gradesByStudent.get(studentIdNumber)!;
        const updatedGrades = { ...existingGrades };
        
        for (const grade of studentGrades) {
          updatedGrades[grade.subject] = grade.finalGrade;
          
          // Track published subjects
          if (!published.has(studentIdNumber)) {
            published.set(studentIdNumber, {
              studentId: studentIdNumber,
              studentName: grade.studentName,
              subjects: new Set()
            });
          }
          published.get(studentIdNumber)!.subjects.add(grade.subject);
        }
        
        // Update in batch
        batch.update(reportCardDoc.ref, {
          grades: updatedGrades,
          updatedAt: serverTimestamp(),
          lastPublishedBy: publishedBy
        });
        
        batchOps++;
        successCount++;
        
      } catch (error) {
        failCount++;
        errors.push({
          type: 'STUDENT_NOT_FOUND',
          studentId: studentIdNumber,
          message: `Failed to update student ${studentIdNumber}: ${error}`
        });
      }
    }
    
    // Commit this batch
    if (batchOps > 0) {
      try {
        await batch.commit();
        console.log(`💾 Committed batch ${Math.floor(i / batchSize) + 1}: ${batchOps} students updated`);
      } catch (error) {
        console.error(`❌ Batch commit failed:`, error);
        failCount += batchOps;
      }
    }
  }
  
  // Convert published map to array
  const publishedArray = Array.from(published.values()).map(p => ({
    studentId: p.studentId,
    studentName: p.studentName,
    subjects: Array.from(p.subjects)
  }));
  
  return {
    successCount,
    failCount,
    errors,
    published: publishedArray
  };
}

/**
 * Preview what will be published (validation only, no actual publishing)
 */
export async function previewBulkPublish(
  options: BulkPublishOptions
): Promise<ValidationResult> {
  const { schoolId, classId, academicYear } = options;
  
  console.log('👀 Previewing bulk publish...', options);
  
  // Validate template
  const templateValidation = await validateReportCardTemplate(schoolId, classId);
  if (!templateValidation.valid) {
    return {
      isValid: false,
      studentCount: 0,
      validStudents: [],
      errors: [{
        type: 'NO_TEMPLATE',
        message: templateValidation.message
      }],
      warnings: []
    };
  }
  
  // Collect grade data
  const gradeData = await collectGradeDataFromSubmissions(schoolId, classId, academicYear);
  
  if (gradeData.length === 0) {
    return {
      isValid: false,
      studentCount: 0,
      validStudents: [],
      errors: [{
        type: 'STUDENT_NOT_FOUND',
        message: 'No grade data found in approved submissions'
      }],
      warnings: []
    };
  }
  
  // Validate all data
  const validation = await validateGradeData(schoolId, gradeData);
  
  return validation;
}
