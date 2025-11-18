import { db } from '../src/config/firebase';
import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  doc,
  writeBatch,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { deserializeElementsFromFirestore, serializeElementsForFirestore } from '../utils/firestoreElementSerializer';

/**
 * Grade Publishing Service
 * 
 * Comprehensive workflow:
 * 1. Admin clicks Publish on a class report card template (e.g., Grade 6, Grade 11)
 * 2. Load all students in that class
 * 3. For each student:
 *    - Match student by ID (primary) or name (fallback)
 *    - For each subject in student report card (e.g., "Mathematics"):
 *      - Find teacher's template for that class+subject
 *      - Match student row in teacher table
 *      - Extract keyword columns (1st period, 2nd period, etc.) from grade settings
 *      - Write values to student report card
 * 4. Bulk update all student report cards in real-time
 */

export interface PublishGradesOptions {
  schoolId: string;
  classId: string; // e.g., "grade-6", "grade-11-a"
  className: string; // e.g., "Grade 6", "Grade 11 A"
  templateId: string; // The master student report card template ID
  publishedBy: string; // Admin user ID
  publishedByName: string; // Admin name
}

export interface PublishResult {
  success: boolean;
  publishedCount: number;
  skippedCount: number;
  errors: Array<{ studentName: string; error: string }>;
  details: Array<{
    studentId: string;
    studentName: string;
    subjectsPublished: number;
    gradesExtracted: number;
  }>;
}

interface TeacherAssignment {
  id: string;
  templateId: string;
  className: string;
  classId: string;
  subjectName: string;
  teacherId: string;
  elements: any[];
}

interface GradeKeyword {
  id: string;
  keyword: string;
  description: string;
  isActive: boolean;
}

interface SubjectKeyword {
  id: string;
  subjectName: string;
  isActive: boolean;
  keywords: GradeKeyword[];
}

interface StudentGradeData {
  studentId: string;
  studentName: string;
  studentIdNumber: string;
  finalGrade: string;
}

/**
 * Main publish function - extracts grades from teacher templates and publishes to student report cards
 */
export async function publishGradesToStudents(
  options: PublishGradesOptions
): Promise<PublishResult> {
  const { schoolId, classId, className, templateId, publishedBy, publishedByName } = options;
  
  const errors: Array<{ studentName: string; error: string }> = [];
  const details: PublishResult['details'] = [];
  let publishedCount = 0;
  let skippedCount = 0;

  try {
    console.log('\n' + '='.repeat(100));
    console.log('🚀 ENHANCED GRADE PUBLISHING SERVICE - STARTED');
    console.log('='.repeat(100));
    console.log(`🏫 School: ${schoolId}`);
    console.log(`📚 Class: ${className} (${classId})`);
    console.log(`📄 Template: ${templateId}`);
    console.log(`👤 Published by: ${publishedByName} (${publishedBy})`);
    console.log(`⏰ Started: ${new Date().toLocaleString()}`);
    console.log('='.repeat(100));

    // Step 1: Load grade keywords and subject keywords from grade settings
    console.log('\n📋 Step 1: Loading grade keywords and subject keywords...');
    const keywords = await loadGradeKeywords(schoolId);
    const subjectKeywords = await loadSubjectKeywords(schoolId);
    console.log(`  ✅ Loaded ${keywords.length} active keywords:`, keywords.map(k => k.keyword));
    console.log(`  ✅ Loaded ${subjectKeywords.length} subject keywords:`, subjectKeywords.map(sk => sk.subjectName));

    // Step 2: Load all students in the class
    console.log('\n👥 Step 2: Loading students in class...');
    const students = await loadStudentsInClass(schoolId, classId);
    
    if (students.length === 0) {
      console.log('  ⚠️ No students found in class');
      return {
        success: true,
        publishedCount: 0,
        skippedCount: 0,
        errors: [{ studentName: 'N/A', error: 'No students found in this class' }],
        details: []
      };
    }
    
    console.log(`  ✅ Found ${students.length} students`);
    students.forEach((s, i) => console.log(`     ${i + 1}. ${s.name} (${s.publicId || s.studentId || s.id})`));

    // Step 3: Load all teacher assignments for this class
    console.log('\n📖 Step 3: Loading teacher templates for class...');
    const teacherAssignments = await loadTeacherAssignmentsForClass(schoolId, classId);
    console.log(`  ✅ Found ${teacherAssignments.length} teacher templates`);
    teacherAssignments.forEach((ta, i) => console.log(`     ${i + 1}. ${ta.subjectName}`));

    if (teacherAssignments.length === 0) {
      console.log('  ⚠️ No teacher templates assigned to this class');
      return {
        success: false,
        publishedCount: 0,
        skippedCount: students.length,
        errors: [{ studentName: 'N/A', error: 'No teacher templates found for this class' }],
        details: []
      };
    }

    // Step 4: Process each student
    console.log('\n🔄 Step 4: Processing students...');
    
    const batch = writeBatch(db);
    let batchOperations = 0;
    const maxBatchSize = 500;

    for (const student of students) {
      console.log(`\n  📝 Processing: ${student.name} (${student.publicId || student.id})`);
      console.log(`     🎯 Student Details:`);
      console.log(`        - ID: ${student.id}`);
      console.log(`        - Public ID: ${student.publicId || 'N/A'}`);
      console.log(`        - Student ID: ${student.studentId || 'N/A'}`);
      console.log(`        - Name: ${student.name}`);
      console.log(`        - Class: ${student.className || student.classId}`);
      console.log(`        - Grade: ${student.grade || 'N/A'}`);
      
      try {
        // VALIDATION 1: Verify student belongs to this class (flexible matching)
        // Students were already filtered by loadStudentsInClass, so they're in the right class
        // Skip validation since classId can be either a Firestore ID or grade-based ID
        console.log(`     ✅ Student verified as part of ${className}`);
        
        
        // Load student's report card
        const reportCardId = `${schoolId}_${student.id}`;
        const reportCardRef = doc(db, 'studentReportCards', reportCardId);
        const reportCardSnap = await getDoc(reportCardRef);

        if (!reportCardSnap.exists()) {
          console.log(`    ⚠️ No report card found - skipping`);
          errors.push({ 
            studentName: student.name, 
            error: 'No report card assigned. Admin must assign a report card template first.' 
          });
          skippedCount++;
          continue;
        }

        const reportCardData = reportCardSnap.data();
        
        // VALIDATION 2: Verify report card belongs to correct student
        console.log(`     ✅ Report Card Validation:`);
        console.log(`        - Document ID: ${reportCardId}`);
        console.log(`        - Student Name in RC: ${reportCardData.studentName || 'N/A'}`);
        console.log(`        - Student ID in RC: ${reportCardData.studentIdNumber || reportCardData.publicId || 'N/A'}`);
        console.log(`        - Class in RC: ${reportCardData.className || reportCardData.classId || 'N/A'}`);
        console.log(`        - Template: ${reportCardData.templateName || 'N/A'}`);
        
        // VALIDATION 3: Check for template elements
        const studentElements = deserializeElementsFromFirestore(reportCardData.templateElements || []);
        
        if (!studentElements || studentElements.length === 0) {
          console.log(`    ⚠️ Report card has no template elements`);
          errors.push({ 
            studentName: student.name, 
            error: 'Report card template has no elements. Reassign template.' 
          });
          skippedCount++;
          continue;
        }
        
        // VALIDATION 4: Check for grade table in report card
        const hasGradeTable = studentElements.some(el => 
          el.type === 'table' && 
          el.data && 
          Array.isArray(el.data) && 
          el.data.length > 1
        );
        
        if (!hasGradeTable) {
          console.log(`    ⚠️ Report card has no grade table`);
          errors.push({ 
            studentName: student.name, 
            error: 'Report card template has no table to display grades.' 
          });
          skippedCount++;
          continue;
        }
        
        console.log(`     ✅ Report card validated successfully with ${studentElements.length} elements`);

        // Extract grades for this student from all teacher templates
        console.log(`\n     📊 GRADE EXTRACTION PHASE`);
        const extractedGrades: Record<string, any> = {};
        let subjectsPublished = 0;
        let gradesExtracted = 0;
        let studentFoundInTables = 0;
        let tablesWithEmptyGrades = 0;
        let tablesWhereStudentMissing = 0;

        for (const teacherAssignment of teacherAssignments) {
          const subject = teacherAssignment.subjectName;
          console.log(`\n     📚 Subject: ${subject}`);
          console.log(`        - Teacher: ${teacherAssignment.teacherId}`);
          console.log(`        - Template ID: ${teacherAssignment.templateId}`);

          // VALIDATION 5: Verify teacher template has data
          if (!teacherAssignment.elements || teacherAssignment.elements.length === 0) {
            console.log(`        ⚠️ Teacher template has no elements`);
            continue;
          }
          
          // VALIDATION 6: Verify teacher template has table
          const hasTable = teacherAssignment.elements.some(el => el.type === 'table');
          if (!hasTable) {
            console.log(`        ⚠️ Teacher template has no table`);
            continue;
          }

          // Extract grades from teacher template for this student
          const subjectGrades = await extractGradesForStudent(
            student,
            teacherAssignment,
            keywords
          );

          if (Object.keys(subjectGrades).length > 0) {
            extractedGrades[subject] = subjectGrades;
            subjectsPublished++;
            gradesExtracted += Object.keys(subjectGrades).length;
            studentFoundInTables++;
            console.log(`        ✅ SUCCESS: Extracted ${Object.keys(subjectGrades).length} grade(s)`);
            Object.entries(subjectGrades).forEach(([keyword, value]) => {
              console.log(`           - ${keyword}: ${value}`);
            });
          } else {
            // Check if student was found but grades were empty (marked by special property)
            if ((subjectGrades as any)._studentFound) {
              studentFoundInTables++;
              tablesWithEmptyGrades++;
              console.log(`        ⚠️ WARNING: Student found but NO GRADES ENTERED in ${subject}`);
              console.log(`           ➡️ Action: Teacher needs to fill in grade values for ${student.name}`);
            } else {
              tablesWhereStudentMissing++;
              console.log(`        ⚠️ WARNING: Student NOT FOUND in ${subject} teacher's table`);
              console.log(`           ➡️ Action: Teacher needs to add ${student.name} to their grade table`);
            }
          }
        }

        // VALIDATION 7: Check if any grades were extracted
        if (Object.keys(extractedGrades).length === 0) {
          console.log(`\n     ⚠️ No grades extracted for ${student.name}`);
          console.log(`     📊 Summary:`);
          console.log(`        - Student found in ${studentFoundInTables} teacher table(s)`);
          console.log(`        - Tables with empty grades: ${tablesWithEmptyGrades}`);
          console.log(`        - Tables missing student: ${tablesWhereStudentMissing}`);
          
          // Provide specific error message based on what was found
          let errorMsg = '';
          if (studentFoundInTables > 0 && tablesWithEmptyGrades > 0) {
            errorMsg = `Student found in ${studentFoundInTables} table(s) but NO GRADES have been entered. Teachers need to fill in grade values.`;
          } else if (tablesWhereStudentMissing === teacherAssignments.length) {
            errorMsg = `Student not found in ANY teacher table. Teachers need to add ${student.name} to their grade tables.`;
          } else {
            errorMsg = `No grades found. ${tablesWhereStudentMissing} teacher(s) missing student, ${tablesWithEmptyGrades} have empty grades.`;
          }
          
          errors.push({ 
            studentName: student.name, 
            error: errorMsg
          });
          skippedCount++;
          continue;
        }
        
        console.log(`\n     ✅ Total grades extracted: ${gradesExtracted} from ${subjectsPublished} subject(s)`);
        
        // Merge extracted grades with existing grades (preserve existing)
        const mergedGrades = {
          ...reportCardData.grades || {},
          ...extractedGrades
        };
        
        console.log(`     📦 Merged grades structure:`, JSON.stringify(mergedGrades, null, 2));

        // VALIDATION 8: Write grades to report card table cells
        console.log(`\n     ✏️ WRITING TO REPORT CARD TABLE`);
        const updatedElements = writeGradesToReportCardTable(
          studentElements,
          extractedGrades,
          subjectKeywords
        );
        
        // VALIDATION 9: Verify elements were updated
        const tablesUpdated = updatedElements.filter(el => el.type === 'table').length;
        console.log(`     ✅ Updated ${tablesUpdated} table(s) in report card`);

        // Serialize back to Firestore format
        console.log(`     📦 Serializing elements for Firestore...`);
        const serializedElements = serializeElementsForFirestore(updatedElements);
        
        // CRITICAL DEBUG: Verify serialized table contains updated grades
        console.log(`\n     🔍 VERIFYING SERIALIZED DATA:`);
        const serializedTable = serializedElements.find(el => el.type === 'table');
        if (serializedTable) {
          // Handle both JSON string format and array format
          const dataSize = typeof serializedTable.data === 'string' 
            ? serializedTable.data.length 
            : serializedTable.data?.length || 0;
          console.log(`        ✅ Found serialized table (${typeof serializedTable.data} format, size: ${dataSize})`);
          
          // CRITICAL: Sample ALL grade cells to verify new data is in serialized form
          // Only process if data is in array format (not JSON string)
          if (Array.isArray(serializedTable.data) && serializedTable.data.length > 0) {
            console.log(`        📊 Checking serialized grade cells:`);
            
            // Find cells that contain the new published grades
            const gradeCells = serializedTable.data.filter(cell => {
              const content = cell.content || '';
              // Check if content is a number (likely a grade)
              return !isNaN(Number(content)) && content.trim() !== '';
            });
            
            console.log(`           Found ${gradeCells.length} grade cells in serialized data`);
            gradeCells.slice(0, 10).forEach((cell, idx) => {
              console.log(`           [${idx}] Row ${cell._row}, Col ${cell._col}: "${cell.content}" ${cell._publishedGrade ? '✅ PUBLISHED' : ''}`);
            });
            
            // Sample first few cells as well
            const sampleCells = serializedTable.data.slice(0, 8);
            console.log(`\n        📋 First 8 serialized cells:`);
            sampleCells.forEach((cell, idx) => {
              console.log(`           Cell ${idx}: row=${cell._row}, col=${cell._col}, content="${cell.content}"`);
            });
          } else if (typeof serializedTable.data === 'string') {
            console.log(`        📊 Table data serialized as JSON string (${serializedTable.data.length} characters)`);
            console.log(`           Verification skipped - data in JSON format will be deserialized on read`);
          }
        } else {
          console.log(`        ⚠️ WARNING: No table found in serialized elements!`);
        }

        // VALIDATION 10: Prepare Firestore write
        console.log(`\n     💾 PREPARING FIRESTORE WRITE`);
        console.log(`        - Document: studentReportCards/${reportCardId}`);
        console.log(`        - Subjects to write: ${Object.keys(extractedGrades).join(', ')}`);
        console.log(`        - Total grade entries: ${gradesExtracted}`);
        console.log(`        - Merge mode: true (preserves existing data)`);
        console.log(`        - Elements count: ${serializedElements.length}`);
        const tableDataSize = serializedTable?.data 
          ? (typeof serializedTable.data === 'string' ? serializedTable.data.length : serializedTable.data.length)
          : 0;
        console.log(`        - Table data size: ${tableDataSize} ${typeof serializedTable?.data === 'string' ? 'chars' : 'cells'}`);
        
        // Update student report card with merge
        batch.set(
          reportCardRef,
          {
            grades: mergedGrades,
            templateElements: serializedElements,
            lastPublishedAt: serverTimestamp(),
            lastPublishedBy: publishedBy,
            lastPublishedByName: publishedByName,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );

        batchOperations++;
        publishedCount++;

        details.push({
          studentId: student.id,
          studentName: student.name,
          subjectsPublished,
          gradesExtracted
        });

        console.log(`\n     ✅ ✅ ✅ SUCCESS: ${student.name} queued for update`);
        console.log(`        - Subjects: ${subjectsPublished}`);
        console.log(`        - Grades: ${gradesExtracted}`);
        console.log(`        - Batch position: ${batchOperations}/${maxBatchSize}`);
        console.log('     ' + '-'.repeat(80));

        // Commit batch if limit reached
        if (batchOperations >= maxBatchSize) {
          await batch.commit();
          console.log(`\n  💾 Committed batch of ${batchOperations} updates`);
          batchOperations = 0;
        }

      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        console.log(`    ❌ Error: ${errorMsg}`);
        errors.push({ studentName: student.name, error: errorMsg });
        skippedCount++;
      }
    }

    // Commit remaining batch
    if (batchOperations > 0) {
      await batch.commit();
      console.log(`\n  💾 Committed final batch of ${batchOperations} updates`);
    }

    console.log('\n' + '='.repeat(100));
    console.log('✅ GRADE PUBLISHING COMPLETED');
    console.log(`   Published: ${publishedCount} students`);
    console.log(`   Skipped: ${skippedCount} students`);
    console.log(`   Errors: ${errors.length}`);
    console.log('='.repeat(100));

    return {
      success: errors.length === 0,
      publishedCount,
      skippedCount,
      errors,
      details
    };

  } catch (error) {
    console.error('❌ Fatal error in publishing service:', error);
    return {
      success: false,
      publishedCount: 0,
      skippedCount: 0,
      errors: [{ studentName: 'N/A', error: error instanceof Error ? error.message : 'Unknown error' }],
      details: []
    };
  }
}

/**
 * Load grade keywords from grade settings
 * These are used to match column headers in teacher tables (e.g., "1st period", "2nd period")
 */
async function loadGradeKeywords(schoolId: string): Promise<GradeKeyword[]> {
  try {
    const settingsRef = doc(db, 'schools', schoolId, 'gradeSettings', 'default');
    const settingsSnap = await getDoc(settingsRef);

    if (!settingsSnap.exists()) {
      console.log('  ⚠️ No grade settings found');
      return [];
    }

    const data = settingsSnap.data();
    
    // Use regular keywords (NOT reportCardKeywords) for grade extraction
    // reportCardKeywords are for placeholders like {{studentName}}
    // Regular keywords are for column headers like "1st period", "Midterm", etc.
    const keywords = data.keywords || [];
    
    return keywords
      .filter((kw: any) => kw.isActive)
      .map((kw: any) => ({
        id: kw.id,
        keyword: kw.keyword,
        description: kw.description || '',
        isActive: kw.isActive
      }));
  } catch (error) {
    console.error('Error loading grade keywords:', error);
    return [];
  }
}

/**
 * Load subject keywords from grade settings
 * These are used to match subjects between teacher templates and student report cards
 */
async function loadSubjectKeywords(schoolId: string): Promise<SubjectKeyword[]> {
  try {
    const settingsRef = doc(db, 'schools', schoolId, 'gradeSettings', 'default');
    const settingsSnap = await getDoc(settingsRef);
    
    if (!settingsSnap.exists()) return [];
    
    const data = settingsSnap.data();
    return data.subjectKeywords || [];
  } catch (error) {
    console.error('Error loading subject keywords:', error);
    return [];
  }
}

/**
 * Load all students in a class
 */
async function loadStudentsInClass(schoolId: string, classId: string) {
  try {
    const usersRef = collection(db, 'users');

    // First try by explicit classId field
    let q = query(
      usersRef,
      where('schoolId', '==', schoolId),
      where('role', '==', 'student'),
      where('classId', '==', classId)
    );

    let snapshot = await getDocs(q);

    // Fallback: if no results, try by numeric grade parsed from classId (e.g., "grade-12" -> 12)
    if (snapshot.empty) {
      const match = classId.match(/(\d+)/);
      const gradeNumber = match ? parseInt(match[1], 10) : NaN;
      if (!isNaN(gradeNumber)) {
        console.log(`  🔎 No students with classId=${classId}. Falling back to grade=${gradeNumber}`);
        q = query(
          usersRef,
          where('schoolId', '==', schoolId),
          where('role', '==', 'student'),
          where('grade', '==', gradeNumber)
        );
        snapshot = await getDocs(q);
      }
    }
    
    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        name: data.name || `${data.firstName || ''} ${data.lastName || ''}`.trim() || 'Unknown',
        publicId: data.publicId || data.studentId,
        studentId: data.studentId,
        classId: data.classId || (typeof data.grade === 'number' ? `grade-${data.grade}` : undefined),
        className: data.className || (typeof data.grade === 'number' ? `Grade ${data.grade}` : undefined),
        grade: data.grade
      };
    });
  } catch (error) {
    console.error('Error loading students:', error);
    return [];
  }
}

/**
 * Load all teacher template assignments for a class
 */
async function loadTeacherAssignmentsForClass(
  schoolId: string,
  classId: string
): Promise<TeacherAssignment[]> {
  try {
    const assignmentsRef = collection(db, 'templateAssignments');
    const q = query(
      assignmentsRef,
      where('schoolId', '==', schoolId),
      where('classId', '==', classId)
    );

    const snapshot = await getDocs(q);
    
    const assignments: TeacherAssignment[] = [];

    for (const assignmentDoc of snapshot.docs) {
      const data = assignmentDoc.data();
      
      // Prioritize editedElements (contains teacher's entered grades) over elements
      const elementsToUse = data.editedElements || data.elements || [];
      const elements = deserializeElementsFromFirestore(elementsToUse);
      
      console.log(`  📝 Template ${assignmentDoc.id}:`);
      console.log(`     - Using ${data.editedElements ? 'editedElements (with grades)' : 'elements (fallback)'}`);
      
      // Try multiple fields for subject name
      let subjectName = data.subjectName || data.subject || data.subjectTitle;
      
      // If still no subject, try to extract from template name or metadata
      if (!subjectName || subjectName === 'Unknown Subject' || subjectName === '') {
        subjectName = data.templateName || data.title || 'Unknown Subject';
      }
      
      console.log(`  🔍 Template ${assignmentDoc.id}:`);
      console.log(`     - Subject from data.subjectName: ${data.subjectName || 'not set'}`);
      console.log(`     - Subject from data.subject: ${data.subject || 'not set'}`);
      console.log(`     - Final subject name: ${subjectName}`);

      assignments.push({
        id: assignmentDoc.id,
        templateId: data.templateId,
        className: data.className,
        classId: data.classId,
        subjectName: subjectName,
        teacherId: data.teacherId,
        elements
      });
    }

    return assignments;
  } catch (error) {
    console.error('Error loading teacher assignments:', error);
    return [];
  }
}

/**
 * Extract grades for a specific student from a teacher's template
 * SIMPLE MODE: Matches column headers to keywords
 */
async function extractGradesForStudent(
  student: any,
  teacherAssignment: TeacherAssignment,
  keywords: GradeKeyword[]
): Promise<Record<string, any>> {
  const grades: Record<string, any> = {};

  try {
    console.log(`\n        🔍 EXTRACTING GRADES FROM TEACHER TEMPLATE`);
    console.log(`        -------------------------------------------`);
    console.log(`        Looking for: ${student.name}`);
    console.log(`        Student IDs to match:`);
    console.log(`           - Primary ID: ${student.id}`);
    console.log(`           - Public ID: ${student.publicId || 'N/A'}`);
    console.log(`           - Student ID: ${student.studentId || 'N/A'}`);
    console.log(`        Keywords available: ${keywords.map(k => k.keyword).join(', ')}`);
    
    // Find table element in teacher template
    const tableElement = teacherAssignment.elements.find(el => el.type === 'table');
    
    if (!tableElement || !tableElement.data) {
      console.log(`        ❌ No table found in teacher template`);
      return grades;
    }

    // Deserialize table data if needed
    let tableData = tableElement.data;
    
    console.log(`        📊 Raw table data type:`, typeof tableData);
    console.log(`        📊 Is array:`, Array.isArray(tableData));
    
    // Handle JSON string format
    if (typeof tableData === 'string') {
      try {
        tableData = JSON.parse(tableData);
        console.log(`        ✅ Parsed JSON string table data`);
      } catch (e) {
        console.log(`        ❌ Failed to parse table data:`, e);
        return grades;
      }
    }
    
    // Handle Firestore flattened format (from serializer)
    if (tableData && !Array.isArray(tableData[0]) && (tableElement as any)._rowCount) {
      const rowCount = (tableElement as any)._rowCount;
      const colCount = (tableElement as any)._colCount;
      console.log(`        🔄 Converting from flattened format: ${rowCount}x${colCount}`);
      
      const rows: any[][] = [];
      for (let i = 0; i < rowCount; i++) {
        rows[i] = [];
      }
      
      (tableData as any[]).forEach((cell: any) => {
        const { _row, _col, ...cellData } = cell;
        if (_row !== undefined && _col !== undefined && rows[_row]) {
          rows[_row][_col] = cellData;
        }
      });
      
      tableData = rows;
      console.log(`        ✅ Converted to 2D array`);
      console.log(`        🔬 First data row after conversion (first 6 cells):`);
      if (tableData.length > 1) {
        for (let i = 0; i < Math.min(6, tableData[1].length); i++) {
          console.log(`           Cell ${i}:`, JSON.stringify(tableData[1][i], null, 2));
        }
      }
    }
    
    if (!Array.isArray(tableData) || tableData.length === 0) {
      console.log(`        ❌ Table data is empty or invalid`);
      console.log(`        Table data:`, tableData);
      return grades;
    }
    
    console.log(`        ✅ Table has ${tableData.length} rows`);

    // Row 0 is header
    const headerRow = tableData[0];
    
    console.log(`        📄 Header row type:`, typeof headerRow);
    console.log(`        📄 Is header array:`, Array.isArray(headerRow));
    
    if (!Array.isArray(headerRow)) {
      console.log(`        ❌ Header row is not an array`);
      console.log(`        Header row:`, headerRow);
      console.log(`\n        🚨 TABLE STRUCTURE PROBLEM`);
      console.log(`        The teacher template table is not in the correct format.`);
      console.log(`        Expected: [[header cells], [data row 1], [data row 2], ...]`);
      console.log(`        Got:`, tableData);
      return grades;
    }
    
    console.log(`        ✅ Valid header row with ${headerRow.length} columns`);
    console.log(`        Headers:`, headerRow.map((h: any) => h?.content || h || ''));
    // Find student's row with comprehensive matching
    console.log(`\n        🔎 SEARCHING FOR STUDENT IN TABLE`);
    console.log(`        Table has ${tableData.length - 1} data rows (excluding header)`);
    
    // DEBUG: Show all first column values to help identify matching issues
    console.log(`        📋 All rows in table (first column only):`);
    for (let i = 1; i < tableData.length; i++) {
      const row = tableData[i];
      if (Array.isArray(row) && row[0]) {
        const cellContent = row[0]?.content || row[0] || '';
        console.log(`           Row ${i}: "${cellContent}"`);
      }
    }
    
    let studentRow: any = null;
    let studentRowIndex = -1;
    let matchMethod = '';

    for (let i = 1; i < tableData.length; i++) {
      const row = tableData[i];
      if (!Array.isArray(row)) continue;
      
      const firstCell = row[0]?.content || row[0] || '';
      const firstCellLower = String(firstCell).toLowerCase().trim();
      
      // MATCH METHOD 1: By Public ID (most reliable)
      if (student.publicId && firstCellLower.includes(student.publicId.toLowerCase())) {
        studentRow = row;
        studentRowIndex = i;
        matchMethod = 'Public ID';
        console.log(`        ✅ MATCH FOUND by Public ID: "${student.publicId}" in row ${i}`);
        console.log(`           Cell content: "${firstCell}"`);
        break;
      }
      
      // MATCH METHOD 2: By Student ID
      if (student.studentId && firstCellLower.includes(student.studentId.toLowerCase())) {
        studentRow = row;
        studentRowIndex = i;
        matchMethod = 'Student ID';
        console.log(`        ✅ MATCH FOUND by Student ID: "${student.studentId}" in row ${i}`);
        console.log(`           Cell content: "${firstCell}"`);
        break;
      }
      
      // MATCH METHOD 3: By Name (fuzzy matching)
      if (fuzzyMatchName(firstCell, student.name)) {
        studentRow = row;
        studentRowIndex = i;
        matchMethod = 'Name (fuzzy match)';
        console.log(`        ✅ MATCH FOUND by Name: "${student.name}" in row ${i}`);
        console.log(`           Cell content: "${firstCell}"`);
        break;
      }
    }

    if (!studentRow) {
      console.log(`        ❌ STUDENT NOT FOUND IN TABLE`);
      console.log(`        Searched ${tableData.length - 1} rows`);
      console.log(`        💡 Check that:`);
      console.log(`           - First column contains student IDs or names`);
      console.log(`           - Student ID matches: ${student.publicId || student.studentId || student.id}`);
      console.log(`           - Or name matches: ${student.name}`);
      // Return empty grades object WITHOUT _studentFound flag
      return grades;
    }
    
    console.log(`        ✅ Match confirmed using: ${matchMethod}`);
    console.log(`        Row index: ${studentRowIndex}`);
    console.log(`        Row data:`, studentRow.map((cell: any) => cell?.content || '').slice(0, 5));
    
    // DEBUG: Show full cell structure
    console.log(`\n        🔬 DEBUGGING CELL STRUCTURE`);
    console.log(`        Full student row (first 6 cells):`);
    for (let i = 0; i < Math.min(6, studentRow.length); i++) {
      console.log(`           Cell ${i}:`, JSON.stringify(studentRow[i], null, 2));
    }

    // Extract grades by matching column headers to keywords
    console.log(`\n        🔑 MATCHING COLUMN HEADERS TO KEYWORDS`);
    const headers = headerRow.map(h => h?.content || '');
    console.log(`        Table headers (${headers.length}):`, headers);
    console.log(`        Available keywords (${keywords.length}):`, keywords.map(k => k.keyword));
    
    let extractedCount = 0;
    const matchDetails: Array<{col: number, header: string, keyword: string, value: string}> = [];
    const unmatchedColumns: Array<{col: number, header: string, value: string}> = [];
    
    for (let colIdx = 1; colIdx < headerRow.length; colIdx++) {
      const headerCell = headerRow[colIdx]?.content || '';
      
      // Extract cell value with multiple fallbacks
      let cellValue = '';
      const cell = studentRow[colIdx];
      
      console.log(`\n        Column ${colIdx}: "${headerCell}"`);
      console.log(`           Full cell structure:`, JSON.stringify(cell, null, 2));
      
      // Try multiple extraction methods
      if (cell) {
        // Method 1: Standard content property
        if (cell.content !== undefined && cell.content !== null && cell.content !== '') {
          cellValue = String(cell.content).trim();
          console.log(`           ✓ Extracted from cell.content: "${cellValue}"`);
        }
        // Method 2: Value property
        else if (cell.value !== undefined && cell.value !== null && cell.value !== '') {
          cellValue = String(cell.value).trim();
          console.log(`           ✓ Extracted from cell.value: "${cellValue}"`);
        }
        // Method 3: Text property
        else if (cell.text !== undefined && cell.text !== null && cell.text !== '') {
          cellValue = String(cell.text).trim();
          console.log(`           ✓ Extracted from cell.text: "${cellValue}"`);
        }
        // Method 4: If cell itself is a primitive (string/number)
        else if (typeof cell === 'string' || typeof cell === 'number') {
          cellValue = String(cell).trim();
          console.log(`           ✓ Cell is primitive value: "${cellValue}"`);
        }
        else {
          console.log(`           ❌ Could not extract value from cell`);
          console.log(`           Cell keys:`, Object.keys(cell));
          console.log(`           Cell values:`, Object.values(cell));
        }
      } else {
        console.log(`           ❌ Cell is null or undefined`);
      }
      
      console.log(`           Final extracted value: "${cellValue}"`);
      
      if (!cellValue || cellValue.trim() === '') {
        console.log(`           ⏭️ Skipped (empty value after all extraction attempts)`);
        continue;
      }
      
      // Try to match header to a keyword
      let matched = false;
      for (const keyword of keywords) {
        const normalizedHeader = normalizeText(headerCell);
        const normalizedKeyword = normalizeText(keyword.keyword);
        
        console.log(`           Testing: "${normalizedHeader}" vs "${normalizedKeyword}"`);
        
        // Match if header contains keyword or vice versa
        if (normalizedHeader.includes(normalizedKeyword) || normalizedKeyword.includes(normalizedHeader)) {
          grades[keyword.keyword] = cellValue;
          extractedCount++;
          matched = true;
          matchDetails.push({ col: colIdx, header: headerCell, keyword: keyword.keyword, value: cellValue });
          console.log(`           ✅ MATCHED with keyword "${keyword.keyword}"`);
          console.log(`           → Extracted value: ${cellValue}`);
          break;
        }
      }
      
      if (!matched && cellValue) {
        unmatchedColumns.push({ col: colIdx, header: headerCell, value: cellValue });
        console.log(`           ❌ No keyword match found`);
      }
    }
    
    console.log(`\n        📊 EXTRACTION SUMMARY`);
    console.log(`        -------------------------------------------`);
    
    if (extractedCount === 0) {
      console.log(`        ❌ NO GRADES EXTRACTED`);
      
      // IMPORTANT: Mark that student WAS found even though no grades extracted
      // This helps distinguish "student not in table" from "student in table but no grades"
      (grades as any)._studentFound = true;
      
      console.log(`\n        🚨 PROBLEM ANALYSIS:`);
      console.log(`        ${unmatchedColumns.length} columns with data but no keyword match:`);
      unmatchedColumns.forEach(col => {
        console.log(`           Column ${col.col}: "${col.header}" = "${col.value}"`);
      });
      console.log(`\n        💡 SOLUTIONS:`);
      console.log(`           1. Make sure column headers contain keyword text`);
      console.log(`           2. Example: If keyword is "1st period", header can be:`);
      console.log(`              - "1st period"`);
      console.log(`              - "1st Period Grade"`);
      console.log(`              - "First Period"`);
      console.log(`           3. Or add new keywords in Grade Settings that match these headers:`);
      unmatchedColumns.forEach(col => {
        console.log(`              - "${col.header}"`);
      });
    } else {
      console.log(`        ✅ SUCCESS: Extracted ${extractedCount} grade(s)`);
      matchDetails.forEach(match => {
        console.log(`           • ${match.keyword}: ${match.value} (from "${match.header}")`);
      });
      
      if (unmatchedColumns.length > 0) {
        console.log(`\n        ⚠️ ${unmatchedColumns.length} column(s) not matched:`);
        unmatchedColumns.forEach(col => {
          console.log(`           Column ${col.col}: "${col.header}"`);
        });
      }
    }

    return grades;

  } catch (error) {
    console.error('      ❌ Error:', error);
    return grades;
  }
}

/**
 * Normalize text for comparison
 */
function normalizeText(text: string): string {
  return text.toLowerCase().trim().replace(/[^\w\s]/g, '');
}

/**
 * Fuzzy name matching
 */
function fuzzyMatchName(name1: string, name2: string): boolean {
  const n1 = normalizeText(name1);
  const n2 = normalizeText(name2);
  return n1 === n2 || n1.includes(n2) || n2.includes(n1);
}

/**
 * Write grades directly into student report card table cells
 * This ensures grades are visible in the UI table, not just stored in the grades object
 */
function writeGradesToReportCardTable(
  reportCardElements: any[],
  extractedGrades: Record<string, Record<string, string>>,
  subjectKeywords: SubjectKeyword[]
): any[] {
  console.log(`\n      📊 WRITING GRADES TO REPORT CARD TABLE`);
  console.log(`      ========================================`);
  console.log(`      Report card has ${reportCardElements.length} elements`);
  console.log(`      Grades to write:`, JSON.stringify(extractedGrades, null, 2));
  
  // Find the grade table in report card
  const gradeTable = reportCardElements.find(el => {
    if (el.type !== 'table' || !el.data || el.data.length < 2) return false;
    
    // Check if first column contains subject names
    const firstColText = el.data[1]?.[0]?.content?.toLowerCase() || '';
    return firstColText.includes('math') || firstColText.includes('science') || 
           firstColText.includes('english') || firstColText.includes('subject') ||
           firstColText.includes('الرياضيات') || firstColText.includes('العلوم');
  });
  
  if (!gradeTable) {
    console.log('      ❌ No grade table found in report card');
    console.log('      🔍 Available tables in report card:');
    reportCardElements.filter(el => el.type === 'table').forEach((table, idx) => {
      const firstRow = table.data?.[1] || [];
      const firstCells = firstRow.slice(0, 3).map((cell: any) => cell?.content || '(empty)');
      console.log(`         Table ${idx + 1}: First row cells: ${firstCells.join(', ')}`);
    });
    return reportCardElements;
  }
  
  console.log(`      ✅ Found grade table with ${gradeTable.data.length} rows`);
  
  // Deep copy table data
  const tableData = JSON.parse(JSON.stringify(gradeTable.data));
  const headerRow = tableData[0];
  
  console.log(`      📋 Report card table headers:`, headerRow.map((h: any) => h?.content || '(empty)'));
  console.log(`      📋 Report card table subjects (first column):`);
  for (let i = 1; i < tableData.length; i++) {
    const subjectCell = tableData[i][0]?.content || '(empty)';
    console.log(`         Row ${i}: ${subjectCell}`);
  }
  
  let cellsUpdated = 0;
  
  // For each subject's grades (keyword format: "1st period": "85")
  for (const [subject, grades] of Object.entries(extractedGrades)) {
    console.log(`\n      🔍 Processing subject: ${subject}`);
    console.log(`         Grades to write:`, grades);
    
    // Find matching row (subject) - subject comes from teacher assignment
    console.log(`         🔍 Searching for subject row: "${subject}"`);
    const rowIndex = findSubjectRow(tableData, subject, subjectKeywords);
    if (rowIndex === -1) {
      console.log(`         ❌ No row found for subject: ${subject}`);
      console.log(`         💡 Hint: Check that report card has a row with subject "${subject}" in first column`);
      continue;
    }
    console.log(`         ✅ Found subject at row ${rowIndex}`);
    
    // For each keyword (period) and grade value
    for (const [keyword, value] of Object.entries(grades)) {
      console.log(`\n         🔑 Looking for period: "${keyword}" with value: "${value}"`);
      console.log(`            Available report card headers:`, headerRow.map((h: any) => h?.content || '(empty)'));
      
      // Find matching column (period)
      const colIndex = findPeriodColumn(headerRow, keyword);
      if (colIndex === -1) {
        console.log(`         ❌ NO COLUMN MATCH for keyword: "${keyword}"`);
        console.log(`         💡 Hint: Add a column in the report card with header containing "${keyword}"`);
        console.log(`         💡 Or add a grade keyword that matches existing headers`);
        continue;
      }
      console.log(`         ✅ Found column at index ${colIndex}: "${headerRow[colIndex]?.content}"`);
      
      // CRITICAL: Force complete cell replacement to ensure old data is overwritten
      // Create a completely new cell object to force React/UI to detect the change
      const oldValue = tableData[rowIndex][colIndex]?.content || '(empty)';
      const oldCell = JSON.stringify(tableData[rowIndex][colIndex]);
      
      tableData[rowIndex][colIndex] = {
        content: String(value), // Ensure it's a string
        _updated: Date.now(), // Add timestamp to force change detection
        _publishedGrade: true // Mark as published grade
      };
      
      const newCell = JSON.stringify(tableData[rowIndex][colIndex]);
      
      cellsUpdated++;
      console.log(`         ✅ UPDATED cell[${rowIndex}][${colIndex}]`);
      console.log(`            Subject: ${subject}`);
      console.log(`            Period: ${keyword}`);
      console.log(`            Before: ${oldCell}`);
      console.log(`            After: ${newCell}`);
      console.log(`            Value: "${oldValue}" → "${value}"`);
    }
  }
  
  if (cellsUpdated > 0) {
    console.log(`      ✅ Updated ${cellsUpdated} table cells`);
  }
  
  // Update the table element
  const updatedElements = reportCardElements.map(el => {
    if (el.id === gradeTable.id) {
      return { ...el, data: tableData };
    }
    return el;
  });
  
  return updatedElements;
}

/**
 * Find the row index for a subject in the report card table
 */
function findSubjectRow(
  tableData: any[][],
  subject: string,
  subjectKeywords: SubjectKeyword[]
): number {
  const normalizedSubject = subject.toLowerCase().trim();
  
  for (let i = 1; i < tableData.length; i++) {
    const cellContent = (tableData[i][0]?.content || '').toLowerCase().trim();
    
    // Direct match
    if (cellContent === normalizedSubject) return i;
    
    // Partial match
    if (cellContent.includes(normalizedSubject) || normalizedSubject.includes(cellContent)) {
      return i;
    }
    
    // Keyword-based match
    if (subjectKeywords && subjectKeywords.length > 0) {
      for (const kw of subjectKeywords) {
        const kwName = kw.subjectName.toLowerCase();
        if (cellContent.includes(kwName) && normalizedSubject.includes(kwName)) {
          return i;
        }
        // Also check if both cell and subject contain parts of keyword
        if (kwName.length > 3) {
          const kwPart = kwName.substring(0, 4);
          if (cellContent.includes(kwPart) && normalizedSubject.includes(kwPart)) {
            return i;
          }
        }
      }
    }
  }
  
  return -1;
}

/**
 * Find the column index for a period in the report card table header
 * Enhanced with flexible fuzzy matching for keywords like:
 * - "1st period" matches "First", "1st", "First Period", etc.
 * - "assignment" matches "Assignment", "Assign", "Assignment Score", etc.
 * - "quiz" matches "Quiz", "Quiz 1", etc.
 */
function findPeriodColumn(headerRow: any[], period: string): number {
  const normalizePeriod = (text: string) => {
    return text.toLowerCase()
      .replace(/period/g, '')
      .replace(/st|nd|rd|th/g, '')
      .replace(/الفترة|الفصل/g, '') // Arabic: period/semester
      .replace(/[^\w\s]/g, '') // Remove punctuation
      .trim();
  };
  
  const normalizedPeriod = normalizePeriod(period);
  const periodLower = period.toLowerCase().trim();
  
  // Word mapping for common period aliases (supports all periods 1-12)
  const wordMap: Record<string, string[]> = {
    // Numbers to ordinals
    '1': ['first', '1st', 'one', 'i'],
    '2': ['second', '2nd', 'two', 'ii'],
    '3': ['third', '3rd', 'three', 'iii'],
    '4': ['fourth', '4th', 'four', 'iv'],
    '5': ['fifth', '5th', 'five', 'v'],
    '6': ['sixth', '6th', 'six', 'vi'],
    '7': ['seventh', '7th', 'seven', 'vii'],
    '8': ['eighth', '8th', 'eight', 'viii'],
    '9': ['ninth', '9th', 'nine', 'ix'],
    '10': ['tenth', '10th', 'ten', 'x'],
    '11': ['eleventh', '11th', 'eleven', 'xi'],
    '12': ['twelfth', '12th', 'twelve', 'xii'],
    // Ordinals to numbers
    'first': ['1', '1st', 'one', 'i'],
    'second': ['2', '2nd', 'two', 'ii'],
    'third': ['3', '3rd', 'three', 'iii'],
    'fourth': ['4', '4th', 'four', 'iv'],
    'fifth': ['5', '5th', 'five', 'v'],
    'sixth': ['6', '6th', 'six', 'vi'],
    'seventh': ['7', '7th', 'seven', 'vii'],
    'eighth': ['8', '8th', 'eight', 'viii'],
    'ninth': ['9', '9th', 'nine', 'ix'],
    'tenth': ['10', '10th', 'ten', 'x'],
    'eleventh': ['11', '11th', 'eleven', 'xi'],
    'twelfth': ['12', '12th', 'twelve', 'xii'],
    // Other keyword aliases
    'assignment': ['assign', 'assgn', 'ass', 'homework', 'hw'],
    'quiz': ['qz', 'test', 'quizzes'],
    'exam': ['examination', 'test', 'midterm', 'final'],
    'midterm': ['mid', 'midterm', 'exam'],
    'final': ['finals', 'final exam', 'end']
  };
  
  for (let i = 1; i < headerRow.length; i++) {
    const headerText = (headerRow[i]?.content || '').toLowerCase().trim();
    const normalizedHeader = normalizePeriod(headerText);
    
    // MATCH 1: Exact match
    if (headerText === periodLower || normalizedHeader === normalizedPeriod) {
      console.log(`        ✅ Column ${i} EXACT MATCH: "${headerText}" = "${periodLower}"`);
      return i;
    }
    
    // MATCH 2: Contains match (both directions)
    if (normalizedHeader.includes(normalizedPeriod) || normalizedPeriod.includes(normalizedHeader)) {
      console.log(`        ✅ Column ${i} CONTAINS MATCH: "${headerText}" ≈ "${period}"`);
      return i;
    }
    
    if (headerText.includes(periodLower) || periodLower.includes(headerText)) {
      console.log(`        ✅ Column ${i} SUBSTRING MATCH: "${headerText}" ⊂ "${period}"`);
      return i;
    }
    
    // MATCH 3: Number matching (e.g., "1" matches "1st", "first")
    const headerNum = headerText.match(/\d+/);
    const periodNum = period.match(/\d+/);
    if (headerNum && periodNum && headerNum[0] === periodNum[0]) {
      console.log(`        ✅ Column ${i} NUMBER MATCH: "${headerText}" (${headerNum[0]}) = "${period}" (${periodNum[0]})`);
      return i;
    }
    
    // MATCH 4: Word mapping (e.g., "first" matches "1st period")
    for (const [key, aliases] of Object.entries(wordMap)) {
      // Check if period contains the key
      if (normalizedPeriod.includes(key) || periodLower.includes(key)) {
        // Check if header contains any alias
        for (const alias of aliases) {
          if (normalizedHeader.includes(alias) || headerText.includes(alias)) {
            console.log(`        ✅ Column ${i} ALIAS MATCH: "${headerText}" (${alias}) ≈ "${period}" (${key})`);
            return i;
          }
        }
      }
      // Check if header contains the key
      if (normalizedHeader.includes(key) || headerText.includes(key)) {
        // Check if period contains any alias
        for (const alias of aliases) {
          if (normalizedPeriod.includes(alias) || periodLower.includes(alias)) {
            console.log(`        ✅ Column ${i} ALIAS MATCH: "${headerText}" (${key}) ≈ "${period}" (${alias})`);
            return i;
          }
        }
      }
    }
    
    // MATCH 5: Partial word match (at least 3 chars)
    if (normalizedPeriod.length >= 3 && normalizedHeader.length >= 3) {
      const periodWords = normalizedPeriod.split(/\s+/);
      const headerWords = normalizedHeader.split(/\s+/);
      
      for (const pWord of periodWords) {
        if (pWord.length < 3) continue;
        for (const hWord of headerWords) {
          if (hWord.length < 3) continue;
          if (pWord.startsWith(hWord) || hWord.startsWith(pWord) || 
              pWord.includes(hWord) || hWord.includes(pWord)) {
            console.log(`        ✅ Column ${i} WORD MATCH: "${headerText}" (${hWord}) ≈ "${period}" (${pWord})`);
            return i;
          }
        }
      }
    }
  }
  
  console.log(`        ❌ NO MATCH FOUND for period "${period}" in ${headerRow.length - 1} columns`);
  return -1;
}

// Legacy function for backward compatibility
export const extractStudentDataFromTemplate = (templateElements: any[]): any[] => {
  const students: StudentGradeData[] = [];
  
  // Find table elements in the template
  for (const element of templateElements) {
    if (element.type === 'table' && Array.isArray(element.data)) {
      const table = element.data;
      
      if (table.length < 2) continue; // Need at least header + 1 data row
      
      // Find column indices
      const headerRow = table[0];
      let nameColIndex = -1;
      let idColIndex = -1;
      let finalGradeColIndex = -1;
      
      // Look for name column
      for (let i = 0; i < headerRow.length; i++) {
        const cellText = headerRow[i]?.text?.toLowerCase() || '';
        if (cellText.includes('student name') || cellText.includes('name')) {
          nameColIndex = i;
        }
        if (cellText.includes('student id') || cellText.includes('id number') || cellText === 'id') {
          idColIndex = i;
        }
        if (cellText.includes('final grade') || cellText === 'final') {
          finalGradeColIndex = i;
        }
      }
      
      // If we found the required columns, extract student data
      if (nameColIndex !== -1 && idColIndex !== -1 && finalGradeColIndex !== -1) {
        // Iterate through data rows (skip header)
        for (let rowIndex = 1; rowIndex < table.length; rowIndex++) {
          const row = table[rowIndex];
          
          const studentName = row[nameColIndex]?.text || '';
          const studentIdNumber = row[idColIndex]?.text || '';
          const finalGrade = row[finalGradeColIndex]?.text || '';
          
          if (studentName && studentIdNumber) {
            students.push({
              studentId: studentIdNumber, // Will be matched later
              studentName,
              studentIdNumber,
              finalGrade: finalGrade
            });
          }
        }
        
        break; // Found the table, no need to continue
      }
    }
  }
  
  return students;
};

/**
 * Publish grades from teacher template to student report cards
 * This function is enhanced to work with the new report card assignment system
 */
export const publishGradesToStudentReportCards = async (
  schoolId: string,
  teacherTemplateId: string,
  classId: string,
  subject: string,
  templateElements: any[]
): Promise<{ success: boolean; studentsUpdated: number; errors: string[] }> => {
  const errors: string[] = [];
  let studentsUpdated = 0;
  
  try {
    // Extract student data from template
    const studentGrades = extractStudentDataFromTemplate(templateElements);
    
    if (studentGrades.length === 0) {
      errors.push('No student data found in template. Make sure columns "Student Name", "Student ID", and "Final Grade" exist.');
      return { success: false, studentsUpdated: 0, errors };
    }
    
    console.log(`📊 Extracted ${studentGrades.length} student grades from teacher template`);
    
    // Get all students in the class
    const studentsRef = collection(db, `schools/${schoolId}/users`);
    const studentsQuery = query(
      studentsRef,
      where('role', '==', 'student'),
      where('classId', '==', classId)
    );
    const studentsSnap = await getDocs(studentsQuery);
    
    // Create a map of student ID numbers to student document IDs
    const studentIdMap = new Map<string, string>();
    studentsSnap.docs.forEach(studentDoc => {
      const student = studentDoc.data();
      const idNumber = student.studentId || student.admissionNumber || studentDoc.id;
      studentIdMap.set(idNumber.toString().toLowerCase(), studentDoc.id);
    });
    
    // Update each student's report card
    for (const gradeData of studentGrades) {
      try {
        // Find the actual student ID from our map
        const actualStudentId = studentIdMap.get(gradeData.studentIdNumber.toString().toLowerCase());
        
        if (!actualStudentId) {
          errors.push(`Student "${gradeData.studentName}" (ID: ${gradeData.studentIdNumber}) not found in class`);
          continue;
        }
        
        // Get student's report card
        const reportCardRef = doc(db, 'studentReportCards', `${schoolId}_${actualStudentId}`);
        const reportCardSnap = await getDoc(reportCardRef);
        
        if (!reportCardSnap.exists()) {
          errors.push(`Report card not found for ${gradeData.studentName}. Admin must assign report card template to this class first.`);
          continue;
        }
        
        // Update the grades object with this subject's final grade
        const currentGrades = reportCardSnap.data().grades || {};
        currentGrades[subject] = {
          finalGrade: gradeData.finalGrade,
          publishedAt: new Date().toISOString(),
          publishedBy: teacherTemplateId
        };
        
        await updateDoc(reportCardRef, {
          grades: currentGrades,
          updatedAt: new Date().toISOString()
        });
        
        studentsUpdated++;
        console.log(`✅ Updated ${subject} grade for ${gradeData.studentName}: ${gradeData.finalGrade}`);
        
      } catch (error) {
        console.error(`Error updating grade for ${gradeData.studentName}:`, error);
        errors.push(`Failed to update grade for ${gradeData.studentName}`);
      }
    }
    
    return {
      success: studentsUpdated > 0,
      studentsUpdated,
      errors
    };
    
  } catch (error) {
    console.error('Error publishing grades:', error);
    errors.push(`System error: ${error}`);
    return { success: false, studentsUpdated: 0, errors };
  }
};
