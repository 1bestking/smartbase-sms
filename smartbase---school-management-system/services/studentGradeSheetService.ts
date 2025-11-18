import { db } from '../src/config/firebase';
import { 
  collection, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  query, 
  where, 
  getDocs,
  serverTimestamp,
  writeBatch 
} from 'firebase/firestore';

/**
 * Student Grade Sheet Service
 * 
 * Manages the assignment of grade sheet templates to classes for student accounts.
 * When a template is assigned to Grade 5, 6, and 7, all students in those classes
 * will automatically see that template as their grade sheet.
 */

export interface ClassTemplateAssignment {
  id?: string;
  schoolId: string;
  classId: string;
  className: string;
  gradeLevel: number;
  templateId: string;
  templateName: string;
  assignedBy: string;
  assignedByName: string;
  assignedAt: any;
  updatedAt: any;
}

export interface StudentGradeSheet {
  studentId: string;
  classId: string;
  templateId: string;
  templateName: string;
  schoolId: string;
}

/**
 * Assign a grade sheet template to multiple classes
 * @param schoolId - School identifier
 * @param templateId - Template to assign
 * @param templateName - Name of the template
 * @param classIds - Array of class IDs to assign to
 * @param classes - Full class objects with names and grade levels
 * @param assignedBy - User ID who made the assignment
 * @param assignedByName - Name of user who made the assignment
 */
export const assignTemplateToClasses = async (
  schoolId: string,
  templateId: string,
  templateName: string,
  classIds: string[],
  classes: Array<{ id: string; name: string; gradeLevel?: number }>,
  assignedBy: string,
  assignedByName: string
): Promise<void> => {
  try {
    console.log(`📋 Assigning template "${templateName}" to ${classIds.length} classes`);

    // Get the template details to access elements
    const templateDoc = await getDoc(doc(db, 'spreadsheetTemplates', templateId));
    if (!templateDoc.exists()) {
      throw new Error(`Template ${templateId} not found`);
    }
    const templateData = templateDoc.data();
    const templateElements = templateData.elements || [];

    // Use batch write or individual writes for each class
    for (const classId of classIds) {
      const classInfo = classes.find(c => c.id === classId);
      if (!classInfo) {
        console.warn(`⚠️ Class ${classId} not found in classes array, skipping`);
        continue;
      }

      const assignmentData: ClassTemplateAssignment = {
        schoolId,
        classId,
        className: classInfo.name,
        gradeLevel: classInfo.gradeLevel || 0,
        templateId,
        templateName,
        assignedBy,
        assignedByName,
        assignedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      // Save to Firestore: studentGradeSheetAssignments/{schoolId_classId}
      const assignmentRef = doc(db, 'studentGradeSheetAssignments', `${schoolId}_${classId}`);
      await setDoc(assignmentRef, assignmentData, { merge: true });

      console.log(`✅ Template assigned to ${classInfo.name}`);

      // Generate individual report cards for all students in this class
      await generateStudentReportCardsForClass(
        schoolId,
        classId,
        classInfo.name,
        templateId,
        templateName,
        templateElements
      );
    }

    console.log(`🎉 Successfully assigned template to all classes and generated student report cards`);
  } catch (error) {
    console.error('❌ Error assigning template to classes:', error);
    throw error;
  }
};

/**
 * Get the assigned template for a specific class
 * @param schoolId - School identifier
 * @param classId - Class identifier
 * @returns ClassTemplateAssignment or null if none assigned
 */
export const getClassTemplateAssignment = async (
  schoolId: string,
  classId: string
): Promise<ClassTemplateAssignment | null> => {
  try {
    const assignmentRef = doc(db, 'studentGradeSheetAssignments', `${schoolId}_${classId}`);
    const assignmentSnap = await getDoc(assignmentRef);

    if (assignmentSnap.exists()) {
      return { id: assignmentSnap.id, ...assignmentSnap.data() } as ClassTemplateAssignment;
    }

    return null;
  } catch (error) {
    console.error('❌ Error getting class template assignment:', error);
    return null;
  }
};

/**
 * Get all class assignments for a school (useful for admin view)
 * @param schoolId - School identifier
 * @returns Array of all class template assignments
 */
export const getAllClassAssignments = async (
  schoolId: string
): Promise<ClassTemplateAssignment[]> => {
  try {
    const assignmentsRef = collection(db, 'studentGradeSheetAssignments');
    const q = query(assignmentsRef, where('schoolId', '==', schoolId));
    const snapshot = await getDocs(q);

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as ClassTemplateAssignment[];
  } catch (error) {
    console.error('❌ Error getting all class assignments:', error);
    if (error instanceof Error) {
      console.error('Error details:', error.message);
    }
    // Return empty array - this is expected if collection doesn't exist yet
    return [];
  }
};

/**
 * Get the grade sheet template for a specific student based on their class
 * @param schoolId - School identifier
 * @param studentId - Student identifier
 * @param studentClassId - Student's class ID
 * @returns StudentGradeSheet or null if no template assigned
 */
export const getStudentGradeSheet = async (
  schoolId: string,
  studentId: string,
  studentClassId: string
): Promise<StudentGradeSheet | null> => {
  try {
    const assignment = await getClassTemplateAssignment(schoolId, studentClassId);

    if (!assignment) {
      console.log(`ℹ️ No grade sheet template assigned to class ${studentClassId}`);
      return null;
    }

    return {
      studentId,
      classId: studentClassId,
      templateId: assignment.templateId,
      templateName: assignment.templateName,
      schoolId,
    };
  } catch (error) {
    console.error('❌ Error getting student grade sheet:', error);
    return null;
  }
};

/**
 * Remove template assignment from a class
 * @param schoolId - School identifier
 * @param classId - Class identifier
 */
export const removeClassTemplateAssignment = async (
  schoolId: string,
  classId: string
): Promise<void> => {
  try {
    const assignmentRef = doc(db, 'studentGradeSheetAssignments', `${schoolId}_${classId}`);
    await updateDoc(assignmentRef, {
      templateId: null,
      templateName: null,
      updatedAt: serverTimestamp(),
    });

    console.log(`✅ Template assignment removed from class ${classId}`);
  } catch (error) {
    console.error('❌ Error removing class template assignment:', error);
    throw error;
  }
};

/**
 * Get all classes using a specific template (useful for showing which classes use a template)
 * @param schoolId - School identifier
 * @param templateId - Template identifier
 * @returns Array of class assignments using this template
 */
export const getClassesUsingTemplate = async (
  schoolId: string,
  templateId: string
): Promise<ClassTemplateAssignment[]> => {
  try {
    const assignmentsRef = collection(db, 'studentGradeSheetAssignments');
    const q = query(
      assignmentsRef,
      where('schoolId', '==', schoolId),
      where('templateId', '==', templateId)
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as ClassTemplateAssignment[];
  } catch (error) {
    console.error('❌ Error getting classes using template:', error);
    return [];
  }
};

/**
 * Generate individual report cards for all students in a class
 * This creates/updates studentReportCards documents for real-time access
 * @param schoolId - School identifier
 * @param classId - Class identifier
 * @param className - Class name
 * @param templateId - Template identifier
 * @param templateName - Template name
 * @param templateElements - Template canvas elements
 */
export const generateStudentReportCardsForClass = async (
  schoolId: string,
  classId: string,
  className: string,
  templateId: string,
  templateName: string,
  templateElements: any[],
  canvasState?: any
): Promise<void> => {
  try {
    console.log('\n' + '='.repeat(80));
    console.log(`📄 GENERATING STUDENT REPORT CARDS`);
    console.log('='.repeat(80));
    console.log(`🏫 School ID: ${schoolId}`);
    console.log(`📚 Class ID: ${classId}`);
    console.log(`🎯 Class Name: ${className}`);
    console.log(`📄 Template ID: ${templateId}`);
    console.log(`📝 Template Name: ${templateName}`);
    console.log(`📦 Template Elements: ${templateElements?.length || 0}`);
    console.log('='.repeat(80));

    // Try to find students in both possible locations
    let studentsSnap;
    
    // First, try the nested collection: schools/{schoolId}/users
    console.log(`\n🔍 Searching for students in: schools/${schoolId}/users`);
    const nestedStudentsRef = collection(db, `schools/${schoolId}/users`);
    const nestedQuery = query(
      nestedStudentsRef,
      where('role', '==', 'student')
    );
    studentsSnap = await getDocs(nestedQuery);
    
    console.log(`  Found ${studentsSnap.docs.length} students in nested collection`);
    
    // If no students found, try the root users collection
    if (studentsSnap.docs.length === 0) {
      console.log(`\n🔍 No students in nested collection, trying: users (root)`);
      const rootStudentsRef = collection(db, 'users');
      const rootQuery = query(
        rootStudentsRef,
        where('role', '==', 'student'),
        where('schoolId', '==', schoolId)
      );
      studentsSnap = await getDocs(rootQuery);
      console.log(`  Found ${studentsSnap.docs.length} students in root collection`);
    }
    
    console.log(`\n👥 Total students in school: ${studentsSnap.docs.length}`);

    // Debug: Log first few students and their class fields
    console.log('\n🔍 Checking first 5 students for class field formats:');
    studentsSnap.docs.slice(0, 5).forEach((doc, idx) => {
      const data = doc.data();
      console.log(`  Student ${idx + 1}:`, {
        id: doc.id,
        name: data.name || data.displayName,
        classId: data.classId,
        class: data.class,
        className: data.className,
        grade: data.grade,
        schoolId: data.schoolId
      });
    });

    // Filter students by class ID (handle multiple possible field names)
    const studentsInClass = studentsSnap.docs.filter(doc => {
      const data = doc.data();
      // Check multiple possible field names for class
      const matches = data.classId === classId || 
             data.class === classId || 
             data.className === classId ||
             data.classId === className ||
             data.class === className;
      
      if (matches) {
        console.log(`  ✅ Match found: ${data.name || doc.id} (classId: ${data.classId}, class: ${data.class})`);
      }
      
      return matches;
    });
    
    console.log(`\n🎯 Students matched to classId "${classId}" or className "${className}": ${studentsInClass.length}`);

    if (studentsInClass.length === 0) {
      console.error(`\n❌ NO STUDENTS FOUND IN CLASS!`);
      console.error(`🔍 Searched for:`);
      console.error(`  - data.classId === "${classId}"`);
      console.error(`  - data.class === "${classId}"`);
      console.error(`  - data.className === "${classId}"`);
      console.error(`  - data.classId === "${className}"`);
      console.error(`  - data.class === "${className}"`);
      console.error(`\n💡 SOLUTION: Make sure students have one of these fields matching the class.`);
      console.error(`   Example: Set student.classId = "${classId}" or student.class = "${className}"`);
      return;
    }

    console.log(`👥 Found ${studentsInClass.length} students in ${className}`);

    // Use batch writes for efficiency (max 500 per batch)
    const batchSize = 500;
    let batch = writeBatch(db);
    let operationCount = 0;

    for (const studentDoc of studentsInClass) {
      const student = studentDoc.data();
      const firebaseId = studentDoc.id;
      
      // Use publicId if available, otherwise fall back to Firebase ID
      const studentId = student.publicId || student.studentId || firebaseId;
      const studentName = student.name || `${student.firstName || ''} ${student.lastName || ''}`.trim() || 'Unknown Student';
      const studentIdNumber = student.publicId || student.studentId || student.admissionNumber || firebaseId;

      console.log(`  Creating report card for ${studentName} (publicId: ${student.publicId}, firebaseId: ${firebaseId})`);

      // Create personalized report card document using Firebase ID (for lookup)
      const reportCardRef = doc(db, 'studentReportCards', `${schoolId}_${firebaseId}`);
      
      // Check if report card already exists to preserve grades
      const existingReportCard = await getDoc(reportCardRef);
      const existingGrades = existingReportCard.exists() ? existingReportCard.data().grades || {} : {};
      
      const reportCardData = {
        schoolId,
        studentId: firebaseId, // Keep Firebase ID for lookups
        publicId: student.publicId, // Store public ID
        studentName,
        studentIdNumber, // This will be publicId if available
        classId,
        className,
        templateId,
        templateName,
        templateElements, // Full template with canvas elements - this updates in real-time
        canvasState: canvasState || null, // Canvas properties (background, watermark, paper size, etc.)
        canvasSettings: canvasState || null, // Also save as canvasSettings for backwards compatibility
        grades: existingGrades, // Preserve existing grades when updating template
        createdAt: existingReportCard.exists() 
          ? existingReportCard.data().createdAt 
          : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      batch.set(reportCardRef, reportCardData);
      operationCount++;

      // Commit batch if we reach batch size limit
      if (operationCount >= batchSize) {
        await batch.commit();
        console.log(`✅ Committed batch of ${operationCount} report cards`);
        batch = writeBatch(db);
        operationCount = 0;
      }
    }

    // Commit remaining operations
    if (operationCount > 0) {
      await batch.commit();
      console.log(`✅ Committed final batch of ${operationCount} report cards`);
    }

    console.log(`🎉 Successfully generated ${studentsInClass.length} report cards for ${className}`);
  } catch (error) {
    console.error('❌ Error generating student report cards:', error);
    if (error instanceof Error) {
      console.error('Error details:', error.message);
    }
    throw error;
  }
};

/**
 * Update student report cards when a template is modified
 * This syncs template changes to all students who have been assigned that template
 * @param schoolId - School identifier
 * @param templateId - Template identifier that was updated
 * @param templateName - Updated template name
 * @param templateElements - Updated template elements
 * @returns Count of updated report cards
 */
// Helper: sanitize canvas state to avoid nested arrays in Firestore
const sanitizeCanvasState = (cs?: any) => {
  try {
    if (!cs || typeof cs !== 'object') return null;
    const safe = {
      paperSize: cs.paperSize ?? null,
      backgroundColor: cs.backgroundColor ?? null,
      watermarkText: cs.watermarkText ?? '',
      showGrid: typeof cs.showGrid === 'boolean' ? cs.showGrid : !!cs.showGrid,
      gridSize: cs.gridSize ?? null,
      zoom: cs.zoom ?? null,
    } as any;
    return safe;
  } catch {
    return null;
  }
};

export const syncTemplateToStudentReportCards = async (
  schoolId: string,
  templateId: string,
  templateName: string,
  templateElements: any[],
  canvasState?: any
): Promise<{ updated: number; failed: number }> => {
  try {
    console.log(`🔄 Syncing template updates to student report cards for template: ${templateId}`);
    console.log(`📦 Received ${templateElements.length} elements to sync`);
    
    // Ensure elements are properly serialized (double-check serialization)
    const serializedElements = templateElements.map(element => {
      if (element.type === 'table') {
        // If already serialized, return as-is
        if (element._serialized && typeof element.data === 'string') {
          return element;
        }
        // Otherwise, serialize now
        return {
          ...element,
          data: typeof element.data === 'string' ? element.data : JSON.stringify(element.data),
          colWidths: typeof element.colWidths === 'string' ? element.colWidths : JSON.stringify(element.colWidths),
          rowHeights: typeof element.rowHeights === 'string' ? element.rowHeights : JSON.stringify(element.rowHeights),
          _serialized: true
        };
      }
      return element;
    });
    
    const tableElement = serializedElements.find(e => e.type === 'table');
    if (tableElement) {
      console.log(`📦 Table element data type: ${typeof tableElement.data}`);
      console.log(`📦 Table element _serialized flag: ${tableElement._serialized}`);
      console.log(`📦 Table element data (first 100 chars): ${typeof tableElement.data === 'string' ? tableElement.data.substring(0, 100) : 'NOT A STRING'}`);
    }
    
    // Find all student report cards using this template
    const reportCardsRef = collection(db, 'studentReportCards');
    const q = query(
      reportCardsRef,
      where('schoolId', '==', schoolId),
      where('templateId', '==', templateId)
    );
    
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      console.log('ℹ️ No student report cards found for this template');
      return { updated: 0, failed: 0 };
    }
    
    console.log(`📋 Found ${snapshot.docs.length} student report cards to update`);
    
    let updated = 0;
    let failed = 0;
    
    // Use batch writes for efficiency
    const batchSize = 500;
    let batch = writeBatch(db);
    let operationCount = 0;
    
    for (const reportCardDoc of snapshot.docs) {
      try {
        const reportCardData = reportCardDoc.data();
        const reportCardRef = doc(db, 'studentReportCards', reportCardDoc.id);

        // Update the document in place (no delete) to preserve real-time bindings
        const safeCanvas = sanitizeCanvasState(canvasState);
        batch.set(
          reportCardRef,
          {
            schoolId: reportCardData.schoolId,
            studentId: reportCardData.studentId,
            publicId: reportCardData.publicId,
            studentName: reportCardData.studentName,
            studentIdNumber: reportCardData.studentIdNumber,
            classId: reportCardData.classId,
            className: reportCardData.className,
            templateId: reportCardData.templateId,
            templateName,
            templateElements: serializedElements, // Use serialized elements
            canvasState: safeCanvas, // Sanitized canvas state (no nested arrays)
            canvasSettings: safeCanvas, // Backwards compatibility
            grades: reportCardData.grades || {}, // Preserve existing grades
            createdAt: reportCardData.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            templateSyncedAt: new Date().toISOString(),
          },
          { merge: true }
        );

        operationCount++;

        // Commit batch if we reach limit
        if (operationCount >= batchSize) {
          try {
            await batch.commit();
            updated += operationCount;
            console.log(`✅ Committed batch of ${operationCount} report cards`);
          } catch (batchError) {
            console.error('❌ Batch commit error (intermediate):', batchError);
            failed += operationCount;
          }
          batch = writeBatch(db);
          operationCount = 0;
        }
      } catch (error) {
        console.error(`❌ Failed to prepare update for report card ${reportCardDoc.id}:`, error);
        if (error instanceof Error) {
          console.error('  Error details:', error.message);
        }
        failed++;
      }
    }
    
    // Commit remaining operations
    if (operationCount > 0) {
      try {
        await batch.commit();
        updated += operationCount;
        console.log(`✅ Committed final batch of ${operationCount} report cards`);
      } catch (batchError) {
        console.error('❌ Batch commit error:', batchError);
        if (batchError instanceof Error) {
          console.error('Batch error details:', {
            name: batchError.name,
            message: batchError.message,
            stack: batchError.stack
          });
        }
        // Mark all pending operations as failed
        failed += operationCount;
      }
    }
    
    console.log(`✅ Template sync complete: ${updated} updated, ${failed} failed`);
    
    if (failed > 0 && updated === 0) {
      // If all updates failed, throw error with details
      throw new Error(`Failed to update any report cards. ${failed} updates failed. Check Firestore rules and permissions.`);
    }
    
    return { updated, failed };
  } catch (error) {
    console.error('❌ Error syncing template to student report cards:', error);
    if (error instanceof Error) {
      console.error('Error name:', error.name);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    throw error;
  }
};
