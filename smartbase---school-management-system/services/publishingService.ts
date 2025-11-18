import { db } from '../src/config/firebase';
import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  doc,
  setDoc,
  writeBatch,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import {
  CanvasElement,
  TextElementProps,
  TableElementProps,
  GradeSheetConfiguration,
  GradeSubmission,
  PublishedGradeSheet,
  TableCell
} from '../types/academics';
import { StudentRecord } from './dataExtractionEngine';

/**
 * Publishing Service
 * Handles the complete publishing workflow from confirmed submissions to individual student grade sheets
 */

export interface PublishingOptions {
  schoolId: string;
  classId: string;
  academicYear: string;
  publishedBy: string;
  keyword?: string; // Deprecated - kept for backward compatibility
}

export interface PublishingResult {
  success: boolean;
  publishedCount: number;
  errors: string[];
  warnings: string[];
  publishedSheetIds: string[];
}

/**
 * Main publishing function
 * Fetches all students, confirmed submissions, and generates individual grade sheets
 */
export async function publishGradeSheetsForClass(
  options: PublishingOptions,
  config?: GradeSheetConfiguration
): Promise<PublishingResult> {
  const { schoolId, classId, academicYear, publishedBy } = options;
  const errors: string[] = [];
  const warnings: string[] = [];
  const publishedSheetIds: string[] = [];

  try {
    console.log('🚀 Starting publishing process...', { schoolId, classId, academicYear });

    // Step 1: Fetch all students in the class
    const students = await fetchStudentsInClass(schoolId, classId);
    
    if (students.length === 0) {
      warnings.push('No students found in the specified class');
      return { success: true, publishedCount: 0, errors, warnings, publishedSheetIds: [] };
    }

    console.log(`📋 Found ${students.length} students in class`);

    // Step 2: Fetch all confirmed submissions for this class and year
    const submissions = await fetchConfirmedSubmissions(schoolId, classId, academicYear);
    
    if (submissions.length === 0) {
      errors.push('No confirmed submissions found for this class and academic year');
      return { success: false, publishedCount: 0, errors, warnings, publishedSheetIds: [] };
    }

    console.log(`✅ Found ${submissions.length} confirmed submissions`);

    // Step 3: Get template from first submission (they should all use the same template)
    const templateElements = await fetchTemplateElements(submissions[0].templateId);
    
    if (!templateElements || templateElements.length === 0) {
      errors.push('Could not fetch template elements');
      return { success: false, publishedCount: 0, errors, warnings, publishedSheetIds: [] };
    }

    // Step 4: Generate a grade sheet for each student
    const batch = writeBatch(db);
    let batchCount = 0;
    const maxBatchSize = 500; // Firestore batch limit

    for (const student of students) {
      try {
        // Create student-specific grade sheet
        const studentGradeSheet = await generateStudentGradeSheet(
          student,
          submissions,
          templateElements,
          null, // No config needed - using teacher templates
          academicYear
        );

        // Prepare published grade sheet document
        const publishedSheetId = `${schoolId}_${classId}_${student.id}_${academicYear.replace(/\//g, '-')}`;
        const publishedSheetRef = doc(db, 'publishedGradeSheets', publishedSheetId);

        const publishedData: Omit<PublishedGradeSheet, 'id'> & { 
          schoolId: string; 
          publishedBy: string; 
          publishedAt: any;
        } = {
          studentId: student.id,
          classId,
          academicYear,
          title: `${student.name} - ${academicYear} Report Card`,
          elements: studentGradeSheet.elements,
          publishedAt: serverTimestamp(),
          schoolId,
          publishedBy
        };

        batch.set(publishedSheetRef, publishedData);
        publishedSheetIds.push(publishedSheetId);
        batchCount++;

        // Commit batch if it reaches the limit
        if (batchCount >= maxBatchSize) {
          await batch.commit();
          console.log(`💾 Committed batch of ${batchCount} grade sheets`);
          batchCount = 0;
        }

      } catch (error) {
        const errorMsg = `Failed to generate grade sheet for ${student.name}: ${error instanceof Error ? error.message : 'Unknown error'}`;
        errors.push(errorMsg);
        console.error(errorMsg);
      }
    }

    // Commit remaining items
    if (batchCount > 0) {
      await batch.commit();
      console.log(`💾 Committed final batch of ${batchCount} grade sheets`);
    }

    // Step 5: Update submission statuses to 'published'
    await updateSubmissionStatuses(submissions, 'published');

    console.log(`✅ Successfully published ${publishedSheetIds.length} grade sheets`);

    return {
      success: errors.length === 0,
      publishedCount: publishedSheetIds.length,
      errors,
      warnings,
      publishedSheetIds
    };

  } catch (error) {
    const errorMsg = `Publishing error: ${error instanceof Error ? error.message : 'Unknown error'}`;
    errors.push(errorMsg);
    console.error(errorMsg);
    
    return {
      success: false,
      publishedCount: 0,
      errors,
      warnings,
      publishedSheetIds: []
    };
  }
}

/**
 * Fetch report card template assignment for a class
 */
async function fetchReportCardAssignment(schoolId: string, classId: string): Promise<string | null> {
  try {
    // Directly get the report card assignments document for this school
    const docRef = doc(db, 'reportCardAssignments', schoolId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      console.log('⚠️ No report card assignments found for school');
      return null;
    }
    
    const assignments = docSnap.data().assignments || {};
    const templateId = assignments[classId];
    
    if (!templateId) {
      console.log(`⚠️ No report card template assigned to class ${classId}`);
      return null;
    }
    
    return templateId;
  } catch (error) {
    console.error('Error fetching report card assignment:', error);
    return null;
  }
}

/**
 * Fetch configuration from Firestore (Deprecated - kept for backward compatibility)
 */
async function fetchConfiguration(schoolId: string, keyword: string): Promise<GradeSheetConfiguration | null> {
  try {
    const configsRef = collection(db, 'gradeSheetConfigurations');
    const q = query(
      configsRef,
      where('schoolId', '==', schoolId),
      where('keyword', '==', keyword)
    );

    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      console.warn(`No configuration found for keyword: ${keyword}`);
      return null;
    }

    return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as GradeSheetConfiguration;
  } catch (error) {
    console.error('Error fetching configuration:', error);
    return null;
  }
}

/**
 * Fetch all students in a class
 */
async function fetchStudentsInClass(schoolId: string, classId: string): Promise<StudentRecord[]> {
  try {
    const usersRef = collection(db, 'users');
    const q = query(
      usersRef,
      where('schoolId', '==', schoolId),
      where('role', '==', 'student'),
      where('classId', '==', classId)
    );

    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      name: doc.data().name || doc.data().fullName || 'Unknown',
      classId: doc.data().classId
    }));
  } catch (error) {
    console.error('Error fetching students:', error);
    return [];
  }
}

/**
 * Fetch confirmed submissions
 */
async function fetchConfirmedSubmissions(
  schoolId: string,
  classId: string,
  academicYear: string
): Promise<GradeSubmission[]> {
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
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      submittedAt: doc.data().submittedAt?.toDate?.() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate?.() || new Date()
    } as GradeSubmission));
  } catch (error) {
    console.error('Error fetching submissions:', error);
    return [];
  }
}

/**
 * Fetch template elements from spreadsheetTemplates collection
 */
async function fetchTemplateElements(templateId: string): Promise<CanvasElement[]> {
  try {
    const templateRef = doc(db, 'spreadsheetTemplates', templateId);
    const templateSnap = await getDocs(query(collection(db, 'spreadsheetTemplates'), where('__name__', '==', templateId)));
    
    if (templateSnap.empty) {
      console.warn(`Template not found: ${templateId}`);
      return [];
    }

    const templateData = templateSnap.docs[0].data();
    return templateData.elements || [];
  } catch (error) {
    console.error('Error fetching template:', error);
    return [];
  }
}

/**
 * Generate student-specific grade sheet
 * Populates template with student info and grades from all submissions
 */
async function generateStudentGradeSheet(
  student: StudentRecord,
  submissions: GradeSubmission[],
  templateElements: CanvasElement[],
  config: GradeSheetConfiguration,
  academicYear: string
): Promise<{ elements: CanvasElement[] }> {
  // Clone template elements
  const elements: CanvasElement[] = JSON.parse(JSON.stringify(templateElements));

  // Step 1: Populate student info fields
  config.fieldMappings.forEach(mapping => {
    if (mapping.type === 'text') {
      const element = elements.find(el => el.id === mapping.elementId) as TextElementProps;
      if (element) {
        switch (mapping.field) {
          case 'studentName':
            element.content = student.name;
            break;
          case 'studentId':
            element.content = student.id;
            break;
          case 'className':
            // You might want to fetch class name from classId
            element.content = student.classId;
            break;
        }
      }
    }
  });

  // Step 2: Populate grades table
  const gradesTableMapping = config.fieldMappings.find(m => m.field === 'gradesTable');
  if (gradesTableMapping) {
    const tableElement = elements.find(el => el.id === gradesTableMapping.elementId) as TableElementProps;
    
    if (tableElement) {
      populateGradesTable(tableElement, student, submissions, config.tableStructure);
    }
  }

  return { elements };
}

/**
 * Populate grades table with student-specific data
 */
function populateGradesTable(
  table: TableElementProps,
  student: StudentRecord,
  submissions: GradeSubmission[],
  structure: any
): void {
  // Build a map of subject -> grades
  const gradesBySubject: Record<string, Record<string, any>> = {};

  submissions.forEach(submission => {
    const subject = submission.subject;
    
    // Find student's data in this submission
    if (submission.submittedData) {
      const studentData = submission.submittedData.find(sd => 
        sd.studentId === student.id || 
        fuzzyMatchName(sd.studentId, student.name)
      );

      if (studentData) {
        gradesBySubject[subject] = studentData.grades;
      }
    }
  });

  // Populate table based on structure
  if (structure.subjectsIn === 'rows') {
    // Subjects in rows, periods in columns
    // Row 0 is header, Column 0 is subject names
    for (let rowIdx = structure.dataStartRow; rowIdx < table.data.length; rowIdx++) {
      const row = table.data[rowIdx];
      const subject = row[structure.subjectColumnIndex || 0]?.content;

      if (subject && gradesBySubject[subject]) {
        const subjectGrades = gradesBySubject[subject];
        
        // Fill in grade values for each period
        for (let colIdx = structure.dataStartColumn; colIdx < row.length; colIdx++) {
          const headerCell = table.data[0][colIdx];
          const periodName = headerCell?.content || '';
          
          if (subjectGrades[periodName] !== undefined) {
            row[colIdx].content = String(subjectGrades[periodName]);
          }
        }
      }
    }
  } else {
    // Subjects in columns, periods in rows
    const headerRow = table.data[structure.subjectRowIndex || 0];
    
    for (let colIdx = structure.dataStartColumn; colIdx < headerRow.length; colIdx++) {
      const subject = headerRow[colIdx]?.content;

      if (subject && gradesBySubject[subject]) {
        const subjectGrades = gradesBySubject[subject];

        // Fill in grade values for each period
        for (let rowIdx = structure.dataStartRow; rowIdx < table.data.length; rowIdx++) {
          const periodName = table.data[rowIdx][0]?.content || '';
          
          if (subjectGrades[periodName] !== undefined) {
            table.data[rowIdx][colIdx].content = String(subjectGrades[periodName]);
          }
        }
      }
    }
  }
}

/**
 * Fuzzy name matching helper
 */
function fuzzyMatchName(name1: string, name2: string): boolean {
  const n1 = name1.toLowerCase().trim();
  const n2 = name2.toLowerCase().trim();
  return n1 === n2 || n1.includes(n2) || n2.includes(n1);
}

/**
 * Update submission statuses to published
 */
async function updateSubmissionStatuses(
  submissions: GradeSubmission[],
  newStatus: 'published'
): Promise<void> {
  try {
    const batch = writeBatch(db);
    let count = 0;

    submissions.forEach(submission => {
      const submissionRef = doc(db, 'gradeSubmissions', submission.id);
      batch.update(submissionRef, {
        status: newStatus,
        publishedAt: serverTimestamp()
      });
      count++;
    });

    if (count > 0) {
      await batch.commit();
      console.log(`✅ Updated ${count} submission statuses to ${newStatus}`);
    }
  } catch (error) {
    console.error('Error updating submission statuses:', error);
    throw error;
  }
}

/**
 * Get publishing progress (for UI feedback)
 */
export function getPublishingProgress(current: number, total: number): {
  percentage: number;
  message: string;
} {
  const percentage = total > 0 ? Math.round((current / total) * 100) : 0;
  return {
    percentage,
    message: `Publishing ${current} of ${total} grade sheets...`
  };
}
