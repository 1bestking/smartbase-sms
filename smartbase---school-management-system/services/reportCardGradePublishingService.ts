import { db } from '../src/config/firebase';
import { collection, doc, getDoc, getDocs, query, where, updateDoc, writeBatch, WriteBatch } from 'firebase/firestore';
import { CanvasElement, TableElementProps, TableCell, generateSubjectPeriodKeyword } from '../types/academics';
import { extractPeriodGradesFromTemplate, StudentPeriodGrade, validatePeriodGrades } from './gradeExtractionService';

/**
 * Service to publish teacher period grades to student report cards
 * This replaces subject-period keywords (e.g., {{mathematics_1st}}) with actual grades
 */

export interface PublishResult {
  success: boolean;
  studentsUpdated: number;
  studentsProcessed: number;
  studentsSkipped: number;
  errors: string[];
  warnings: string[];
  validationErrors: string[];
  duration: number; // milliseconds
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Find and replace a keyword in table cells
 * @param tableData - The 2D array of table cells
 * @param keyword - The keyword to find (e.g., "{{mathematics_1st}}")
 * @param value - The value to replace it with
 * @returns Updated table data
 */
const replaceKeywordInTable = (
  tableData: TableCell[][],
  keyword: string,
  value: string | number
): { data: TableCell[][], found: boolean } => {
  let found = false;
  const keywordLower = keyword.toLowerCase();
  
  const newData = tableData.map(row =>
    row.map(cell => {
      if (cell.content && cell.content.toLowerCase().includes(keywordLower)) {
        found = true;
        return {
          ...cell,
          content: cell.content.replace(new RegExp(keyword, 'gi'), String(value))
        };
      }
      return cell;
    })
  );
  
  return { data: newData, found };
};

/**
 * Replace keyword across all elements in a report card
 */
const replaceKeywordInElements = (
  elements: CanvasElement[],
  keyword: string,
  value: string | number
): { elements: CanvasElement[], found: boolean } => {
  let found = false;
  
  const updatedElements = elements.map(element => {
    if (element.type === 'table') {
      const tableElement = element as TableElementProps;
      const result = replaceKeywordInTable(tableElement.data, keyword, value);
      if (result.found) {
        found = true;
        return {
          ...tableElement,
          data: result.data
        } as CanvasElement;
      }
    }
    
    if (element.type === 'text') {
      const keywordLower = keyword.toLowerCase();
      if (element.content && element.content.toLowerCase().includes(keywordLower)) {
        found = true;
        return {
          ...element,
          content: element.content.replace(new RegExp(keyword, 'gi'), String(value))
        };
      }
    }
    
    return element;
  });
  
  return { elements: updatedElements, found };
};

/**
 * Comprehensive validation before publishing
 */
const validatePublishingInputs = async (
  schoolId: string,
  teacherTemplateId: string,
  subject: string,
  period: string,
  classId: string,
  templateElements: CanvasElement[]
): Promise<ValidationResult> => {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // Validate required parameters
  if (!schoolId || schoolId.trim() === '') {
    errors.push('School ID is required');
  }
  
  if (!teacherTemplateId || teacherTemplateId.trim() === '') {
    errors.push('Teacher template ID is required');
  }
  
  if (!subject || subject.trim() === '') {
    errors.push('Subject name is required');
  }
  
  if (!period || period.trim() === '') {
    errors.push('Period is required');
  }
  
  if (!classId || classId.trim() === '') {
    errors.push('Class ID is required');
  }
  
  if (!templateElements || templateElements.length === 0) {
    errors.push('Template elements are required');
  }
  
  // Validate template has gradeable content
  const hasTableElement = templateElements.some(el => el.type === 'table');
  if (!hasTableElement) {
    warnings.push('Template does not contain any table elements with grades');
  }
  
  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
};

/**
 * Verify student data matches between gradebook and Firestore
 */
const verifyStudentMatch = (
  gradeStudentName: string,
  gradeStudentId: string,
  firestoreStudentName: string,
  firestoreStudentId: string,
  firestoreClassId: string,
  expectedClassId: string
): { match: boolean; warnings: string[] } => {
  const warnings: string[] = [];
  
  // Normalize names for comparison
  const gradeName = gradeStudentName.toLowerCase().trim();
  const firestoreName = firestoreStudentName.toLowerCase().trim();
  
  // Check name match (fuzzy)
  const nameMatch = 
    firestoreName.includes(gradeName) ||
    gradeName.includes(firestoreName) ||
    firestoreName === gradeName;
  
  if (!nameMatch) {
    warnings.push(
      `Name mismatch: Gradebook="${gradeStudentName}" vs Firestore="${firestoreStudentName}"`
    );
  }
  
  // Check ID match
  const idMatch = gradeStudentId.toLowerCase() === firestoreStudentId.toLowerCase();
  if (!idMatch) {
    warnings.push(
      `ID mismatch: Gradebook="${gradeStudentId}" vs Firestore="${firestoreStudentId}"`
    );
  }
  
  // Check class match
  const classMatch = firestoreClassId === expectedClassId;
  if (!classMatch) {
    warnings.push(
      `Class mismatch: Expected="${expectedClassId}" vs Student's Class="${firestoreClassId}"`
    );
  }
  
  // Consider it a match if either name OR id matches AND class matches
  const match = (nameMatch || idMatch) && classMatch;
  
  return { match, warnings };
};

/**
 * Verify report card structure matches expected subject/period
 */
const verifyReportCardStructure = (
  reportCardData: any,
  expectedSubject: string,
  expectedPeriod: string,
  keyword: string
): { valid: boolean; warnings: string[] } => {
  const warnings: string[] = [];
  
  // Check if templateElements exist
  if (!reportCardData.templateElements || reportCardData.templateElements.length === 0) {
    warnings.push('Report card has no template elements');
    return { valid: false, warnings };
  }
  
  // Check if keyword exists in template (quick scan)
  let keywordFound = false;
  for (const element of reportCardData.templateElements) {
    if (element.type === 'table' && element.data) {
      const dataStr = JSON.stringify(element.data).toLowerCase();
      if (dataStr.includes(keyword.toLowerCase())) {
        keywordFound = true;
        break;
      }
    } else if (element.type === 'text' && element.content) {
      if (element.content.toLowerCase().includes(keyword.toLowerCase())) {
        keywordFound = true;
        break;
      }
    }
  }
  
  if (!keywordFound) {
    warnings.push(`Keyword ${keyword} not found in report card template`);
  }
  
  return { valid: true, warnings };
};

/**
 * Publish period grades from a teacher template to student report cards
 * ENHANCED VERSION with comprehensive validation, batching, and scalability
 * 
 * @param schoolId - The school ID
 * @param teacherTemplateId - The teacher template assignment ID
 * @param subject - The subject name (e.g., "Mathematics", "English")
 * @param period - The period (e.g., "1st", "2nd", "3rd")
 * @param classId - The class ID
 * @param templateElements - The completed teacher template with period grades
 * @returns Result object with success status, count, and any errors
 */
export const publishPeriodGradesToReportCards = async (
  schoolId: string,
  teacherTemplateId: string,
  subject: string,
  period: string,
  classId: string,
  templateElements: CanvasElement[],
  className?: string // Optional for better logging
): Promise<PublishResult> => {
  const startTime = Date.now();
  const errors: string[] = [];
  const warnings: string[] = [];
  const validationErrors: string[] = [];
  let studentsUpdated = 0;
  let studentsProcessed = 0;
  let studentsSkipped = 0;
  
  try {
    console.log('\n' + '='.repeat(80));
    console.log('🚀 GRADE PUBLISHING STARTED');
    console.log('='.repeat(80));
    console.log(`📚 Subject: ${subject}`);
    console.log(`📅 Period: ${period}`);
    console.log(`🏫 School ID: ${schoolId}`);
    console.log(`👥 Class: ${className || classId}`);
    console.log(`📄 Teacher Template: ${teacherTemplateId}`);
    console.log(`⏰ Started at: ${new Date().toLocaleString()}`);
    console.log('='.repeat(80));
    
    // ========================================
    // STEP 1: INPUT VALIDATION
    // ========================================
    console.log('\n🔍 STEP 1: Validating inputs...');
    const inputValidation = await validatePublishingInputs(
      schoolId,
      teacherTemplateId,
      subject,
      period,
      classId,
      templateElements
    );
    
    if (!inputValidation.valid) {
      console.error('❌ Input validation failed!');
      inputValidation.errors.forEach(err => console.error(`  - ${err}`));
      return {
        success: false,
        studentsUpdated: 0,
        studentsProcessed: 0,
        studentsSkipped: 0,
        errors: inputValidation.errors,
        warnings: inputValidation.warnings,
        validationErrors: inputValidation.errors,
        duration: Date.now() - startTime
      };
    }
    
    console.log('✅ Input validation passed');
    if (inputValidation.warnings.length > 0) {
      console.warn('⚠️  Input warnings:');
      inputValidation.warnings.forEach(warn => console.warn(`  - ${warn}`));
      warnings.push(...inputValidation.warnings);
    }
    
    // ========================================
    // STEP 2: EXTRACT GRADES FROM TEMPLATE
    // ========================================
    console.log('\n📊 STEP 2: Extracting grades from teacher template...');
    const periodGrades = extractPeriodGradesFromTemplate(templateElements, period);
    console.log(`  Found ${periodGrades.length} student grades in template`);
    
    if (periodGrades.length === 0) {
      const error = 'No student grades found in template. Ensure table has Student Name, Student ID, and Grade columns.';
      console.error(`❌ ${error}`);
      return {
        success: false,
        studentsUpdated: 0,
        studentsProcessed: 0,
        studentsSkipped: 0,
        errors: [error],
        warnings,
        validationErrors: [error],
        duration: Date.now() - startTime
      };
    }
    
    // Validate extracted grades
    const gradeValidation = validatePeriodGrades(periodGrades);
    if (!gradeValidation.valid) {
      console.error('❌ Grade validation failed!');
      gradeValidation.errors.forEach(err => console.error(`  - ${err}`));
      return {
        success: false,
        studentsUpdated: 0,
        studentsProcessed: 0,
        studentsSkipped: 0,
        errors: gradeValidation.errors,
        warnings,
        validationErrors: gradeValidation.errors,
        duration: Date.now() - startTime
      };
    }
    
    console.log('✅ Grade extraction and validation complete');
    
    // ========================================
    // STEP 3: FETCH AND VERIFY STUDENTS
    // ========================================
    console.log('\n👥 STEP 3: Fetching students from Firestore...');
    const studentsRef = collection(db, `schools/${schoolId}/users`);
    const studentsQuery = query(
      studentsRef,
      where('role', '==', 'student'),
      where('classId', '==', classId)
    );
    const studentsSnap = await getDocs(studentsQuery);
    
    console.log(`  Found ${studentsSnap.docs.length} students in class`);
    
    if (studentsSnap.docs.length === 0) {
      const error = `No students found in class "${className || classId}". Check if students are assigned to this class.`;
      console.error(`❌ ${error}`);
      return {
        success: false,
        studentsUpdated: 0,
        studentsProcessed: 0,
        studentsSkipped: 0,
        errors: [error],
        warnings,
        validationErrors: [error],
        duration: Date.now() - startTime
      };
    }
    
    // Create comprehensive student mapping
    const studentIdMap = new Map<string, {
      id: string;
      name: string;
      classId: string;
      className?: string;
      grade?: string;
    }>();
    
    studentsSnap.docs.forEach(studentDoc => {
      const student = studentDoc.data();
      const idNumber = (student.studentId || student.admissionNumber || studentDoc.id).toString().toLowerCase();
      const name = student.displayName || student.name || `${student.firstName || ''} ${student.lastName || ''}`.trim() || student.email || '';
      
      studentIdMap.set(idNumber, {
        id: studentDoc.id,
        name,
        classId: student.classId || '',
        className: student.className,
        grade: student.grade
      });
    });
    
    console.log('✅ Student data fetched and mapped');
    
    // ========================================
    // STEP 4: GENERATE KEYWORD
    // ========================================
    console.log('\n🔑 STEP 4: Generating subject-period keyword...');
    const keyword = generateSubjectPeriodKeyword(subject, period);
    console.log(`  Keyword: ${keyword}`);
    console.log(`  This keyword will be replaced with actual grades in student report cards`);
    
    // ========================================
    // STEP 5: BATCH PUBLISH TO STUDENTS
    // ========================================
    console.log('\n📤 STEP 5: Publishing grades to student report cards...');
    console.log(`  Processing ${periodGrades.length} students in batches...`);
    
    // Firestore batch size limit is 500 operations
    const BATCH_SIZE = 400; // Use 400 to be safe
    let currentBatch: WriteBatch = writeBatch(db);
    let batchOperations = 0;
    let batchNumber = 1;
    
    for (let i = 0; i < periodGrades.length; i++) {
      const gradeData = periodGrades[i];
      studentsProcessed++;
      
      try {
        // Progress logging for large batches
        if (studentsProcessed % 100 === 0 || studentsProcessed === periodGrades.length) {
          console.log(`  📊 Progress: ${studentsProcessed}/${periodGrades.length} students processed...`);
        }
        
        // Match student by ID
        const studentMatch = studentIdMap.get(gradeData.studentIdNumber.toLowerCase());
        
        if (!studentMatch) {
          const warning = `Student "${gradeData.studentName}" (ID: ${gradeData.studentIdNumber}) not found in class ${className || classId}`;
          warnings.push(warning);
          studentsSkipped++;
          continue;
        }
        
        // Comprehensive student verification
        const verification = verifyStudentMatch(
          gradeData.studentName,
          gradeData.studentIdNumber,
          studentMatch.name,
          studentMatch.id,
          studentMatch.classId,
          classId
        );
        
        if (!verification.match) {
          const warning = `Student verification failed for "${gradeData.studentName}" (ID: ${gradeData.studentIdNumber}): ${verification.warnings.join(', ')}`;
          warnings.push(warning);
          studentsSkipped++;
          continue;
        }
        
        if (verification.warnings.length > 0) {
          // Log minor warnings but proceed
          verification.warnings.forEach(w => warnings.push(`${gradeData.studentName}: ${w}`));
        }
        
        // Get student's report card
        const reportCardId = `${schoolId}_${studentMatch.id}`;
        const reportCardRef = doc(db, 'studentReportCards', reportCardId);
        const reportCardSnap = await getDoc(reportCardRef);
        
        if (!reportCardSnap.exists()) {
          const warning = `Report card not found for ${gradeData.studentName}. Admin must assign report card template first.`;
          warnings.push(warning);
          studentsSkipped++;
          continue;
        }
        
        const reportCardData = reportCardSnap.data();
        
        // Verify report card structure
        const structureCheck = verifyReportCardStructure(
          reportCardData,
          subject,
          period,
          keyword
        );
        
        if (!structureCheck.valid) {
          const warning = `Invalid report card structure for ${gradeData.studentName}: ${structureCheck.warnings.join(', ')}`;
          warnings.push(warning);
          studentsSkipped++;
          continue;
        }
        
        if (structureCheck.warnings.length > 0) {
          structureCheck.warnings.forEach(w => warnings.push(`${gradeData.studentName}: ${w}`));
        }
        
        // CRITICAL: Use templateElements - this is what students see in real-time
        const currentElements = reportCardData.templateElements || [];
        
        // Replace keyword with grade
        const replaceResult = replaceKeywordInElements(currentElements, keyword, gradeData.periodGrade);
        
        if (!replaceResult.found) {
          const warning = `Keyword ${keyword} not found in ${gradeData.studentName}'s report card. Grade: ${gradeData.periodGrade} not published.`;
          warnings.push(warning);
          studentsSkipped++;
          continue;
        }
        
        // Add update to batch
        currentBatch.update(reportCardRef, {
          templateElements: replaceResult.elements,
          updatedAt: new Date().toISOString(),
          lastGradeUpdate: {
            subject,
            period,
            timestamp: new Date().toISOString(),
            publishedBy: teacherTemplateId,
            grade: gradeData.periodGrade
          }
        });
        
        batchOperations++;
        studentsUpdated++;
        
        // Commit batch if reached size limit
        if (batchOperations >= BATCH_SIZE) {
          console.log(`  💾 Committing batch ${batchNumber} (${batchOperations} operations)...`);
          await currentBatch.commit();
          console.log(`  ✅ Batch ${batchNumber} committed successfully`);
          
          // Start new batch
          currentBatch = writeBatch(db);
          batchOperations = 0;
          batchNumber++;
        }
        
      } catch (error) {
        const errorMsg = `Failed to process ${gradeData.studentName}: ${error instanceof Error ? error.message : String(error)}`;
        console.error(`  ❌ ${errorMsg}`);
        errors.push(errorMsg);
        studentsSkipped++;
      }
    }
    
    // Commit remaining operations
    if (batchOperations > 0) {
      console.log(`  💾 Committing final batch ${batchNumber} (${batchOperations} operations)...`);
      await currentBatch.commit();
      console.log(`  ✅ Final batch committed successfully`);
    }
    
    // ========================================
    // STEP 6: SUMMARY
    // ========================================
    const duration = Date.now() - startTime;
    console.log('\n' + '='.repeat(80));
    console.log('✅ GRADE PUBLISHING COMPLETE');
    console.log('='.repeat(80));
    console.log(`📊 Results:`);
    console.log(`  ✅ Students updated: ${studentsUpdated}`);
    console.log(`  📝 Students processed: ${studentsProcessed}`);
    console.log(`  ⏭️  Students skipped: ${studentsSkipped}`);
    console.log(`  ⚠️  Warnings: ${warnings.length}`);
    console.log(`  ❌ Errors: ${errors.length}`);
    console.log(`  ⏱️  Duration: ${(duration / 1000).toFixed(2)} seconds`);
    console.log(`  📈 Speed: ${(studentsProcessed / (duration / 1000)).toFixed(1)} students/second`);
    console.log('='.repeat(80) + '\n');
    
    return {
      success: studentsUpdated > 0,
      studentsUpdated,
      studentsProcessed,
      studentsSkipped,
      errors,
      warnings,
      validationErrors,
      duration
    };
    
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error('\n' + '='.repeat(80));
    console.error('❌ FATAL ERROR IN GRADE PUBLISHING');
    console.error('='.repeat(80));
    console.error('Error:', error);
    if (error instanceof Error) {
      console.error('Message:', error.message);
      console.error('Stack:', error.stack);
    }
    console.error('='.repeat(80) + '\n');
    
    const fatalError = `System error: ${error instanceof Error ? error.message : String(error)}`;
    errors.push(fatalError);
    
    return {
      success: false,
      studentsUpdated,
      studentsProcessed,
      studentsSkipped,
      errors,
      warnings,
      validationErrors: [fatalError],
      duration
    };
  }
};

/**
 * Trigger formula calculations for updated report cards
 * This recalculates averages, totals, yearly averages, etc.
 * TODO: Implement based on existing formula calculation system
 */
export const triggerReportCardCalculations = async (
  schoolId: string,
  studentId: string
): Promise<void> => {
  // Placeholder for future implementation
  // This should:
  // 1. Get the student's report card
  // 2. Get the active formulas from grade settings
  // 3. Re-calculate all formula-based cells
  // 4. Update the report card with new values
  console.log(`🔄 Triggering calculations for student ${studentId} (not yet implemented)`);
};
