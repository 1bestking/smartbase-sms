import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  query, 
  where,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db } from '../src/config/firebase';
import { CanvasElement, TableElementProps } from '../types/academics';

/**
 * Convert nested arrays in table elements to Firestore-compatible format
 * Firestore doesn't support nested arrays, so we flatten table data
 */
const serializeElementsForFirestore = (elements: CanvasElement[]): any[] => {
  return elements.map(element => {
    if (element.type === 'table') {
      const tableElement = element as TableElementProps;
      
      // Check if already serialized (has _rowCount or data is not a 2D array)
      if ((element as any)._rowCount !== undefined || !Array.isArray(tableElement.data[0])) {
        console.log('⚠️ Table data already serialized, skipping serialization');
        return element; // Already serialized, return as-is
      }
      
      // Flatten the 2D array into a 1D array with row information
      const flattenedData = tableElement.data.flatMap((row, rowIndex) => 
        row.map((cell, colIndex) => ({
          ...cell,
          _row: rowIndex,
          _col: colIndex
        }))
      );
      
      return {
        ...tableElement,
        data: flattenedData,
        _rowCount: tableElement.data.length,
        _colCount: tableElement.data[0]?.length || 0
      };
    }
    return element;
  });
};

/**
 * Convert flattened table data back to nested arrays
 */
const deserializeElementsFromFirestore = (elements: any[]): CanvasElement[] => {
  if (!elements || !Array.isArray(elements)) {
    console.warn('⚠️ deserializeElementsFromFirestore: Invalid elements input', elements);
    return [];
  }
  
  return elements.map(element => {
    if (element.type === 'table' && element._rowCount !== undefined) {
      console.log('🔄 Deserializing table element:', {
        rowCount: element._rowCount,
        colCount: element._colCount,
        dataLength: element.data?.length
      });
      
      // Reconstruct the 2D array from flattened data
      const rows: any[][] = [];
      for (let i = 0; i < element._rowCount; i++) {
        rows[i] = [];
      }
      
      if (Array.isArray(element.data)) {
        element.data.forEach((cell: any) => {
          const { _row, _col, ...cellData } = cell;
          if (_row !== undefined && _col !== undefined && rows[_row]) {
            rows[_row][_col] = cellData;
          }
        });
      }
      
      console.log('✅ Deserialized table rows:', rows.length, 'x', rows[0]?.length);
      
      const { _rowCount, _colCount, ...restElement } = element;
      return {
        ...restElement,
        data: rows
      } as TableElementProps;
    }
    return element as CanvasElement;
  });
};

export interface TeacherTemplateAssignment {
  id: string;
  schoolId: string;
  templateId: string;
  templateName: string;
  teacherId: string;
  teacherName: string;
  classId: string;
  className: string;
  grade: number;
  subject?: string;
  period?: string; // Period/term designation (e.g., "1st", "2nd", "3rd", "Final")
  elements: CanvasElement[]; // The template structure
  editedElements?: CanvasElement[]; // Teacher's edited version
  status: 'assigned' | 'in-progress' | 'completed';
  assignedAt: string;
  lastEditedAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface EditHistory {
  id: string;
  assignmentId: string;
  teacherId: string;
  teacherName: string;
  timestamp: string;
  action: 'edit' | 'save' | 'undo' | 'redo';
  elementId?: string;
  changes?: any;
}

/**
 * Replace placeholder text in template elements with actual teacher/subject data
 */
const replaceTemplatePlaceholders = (
  elements: any[],
  replacements: { teacherName: string; subject: string; className: string }
): any[] => {
  // Safety check: return empty array if elements is undefined or empty
  if (!elements || !Array.isArray(elements) || elements.length === 0) {
    console.warn('⚠️ replaceTemplatePlaceholders: No elements to process');
    return [];
  }
  
  return elements.map(element => {
    if (element.type === 'text') {
      // Replace placeholders in text elements
      let content = element.content || '';
      content = content.replace(/\{\{teacher\}\}/gi, replacements.teacherName);
      content = content.replace(/\{\{teacherName\}\}/gi, replacements.teacherName);
      content = content.replace(/\{\{subject\}\}/gi, replacements.subject);
      content = content.replace(/\{\{class\}\}/gi, replacements.className);
      content = content.replace(/\{\{className\}\}/gi, replacements.className);
      return { ...element, content };
    }
    
    if (element.type === 'table' && Array.isArray(element.data)) {
      // Replace placeholders in table cells
      // Handle both 2D array format (from template designer) and flat format (already serialized)
      
      // Check if it's a 2D array (nested arrays)
      const is2DArray = Array.isArray(element.data[0]);
      
      if (is2DArray) {
        // Handle 2D array format - iterate through rows and cells
        const newData = element.data.map((row: any[]) => {
          if (!Array.isArray(row)) return row;
          return row.map((cell: any) => {
            if (cell && cell.content) {
              let content = cell.content;
              content = content.replace(/\{\{teacher\}\}/gi, replacements.teacherName);
              content = content.replace(/\{\{teacherName\}\}/gi, replacements.teacherName);
              content = content.replace(/\{\{subject\}\}/gi, replacements.subject);
              content = content.replace(/\{\{class\}\}/gi, replacements.className);
              content = content.replace(/\{\{className\}\}/gi, replacements.className);
              return { ...cell, content };
            }
            return cell;
          });
        });
        return { ...element, data: newData };
      } else {
        // Handle flat array format - iterate through flat cells
        const newData = element.data.map((cell: any) => {
          if (cell && cell.content) {
            let content = cell.content;
            content = content.replace(/\{\{teacher\}\}/gi, replacements.teacherName);
            content = content.replace(/\{\{teacherName\}\}/gi, replacements.teacherName);
            content = content.replace(/\{\{subject\}\}/gi, replacements.subject);
            content = content.replace(/\{\{class\}\}/gi, replacements.className);
            content = content.replace(/\{\{className\}\}/gi, replacements.className);
            return { ...cell, content };
          }
          return cell;
        });
        return { ...element, data: newData };
      }
    }
    
    return element;
  });
};

/**
 * Assign a template to a specific class for a teacher
 */
export const assignTemplateToClass = async (
  schoolId: string,
  templateId: string,
  templateName: string,
  teacherId: string,
  teacherName: string,
  classId: string,
  className: string,
  grade: number,
  subject: string | undefined,
  period: string | undefined, // Add period parameter
  elements: CanvasElement[]
): Promise<string> => {
  try {
    // Validation
    if (!schoolId || !templateId || !teacherId || !classId) {
      throw new Error('Missing required fields for template assignment');
    }
    
    // CRITICAL: Check if subject is undefined
    if (!subject) {
      console.error('⚠️ CRITICAL: subject is undefined or empty!');
      console.error('This will prevent the gradebook from finding this assignment.');
      throw new Error('Subject is required for template assignment');
    }
    
    if (!elements || elements.length === 0) {
      console.warn('⚠️ Template has no elements, but proceeding with assignment');
    }
    
    console.log('📥 assignTemplateToClass called with:', {
      schoolId,
      templateId,
      templateName,
      teacherId,
      teacherName,
      classId,
      className,
      grade,
      subject,
      elementsCount: elements?.length || 0
    });
    
    // Replace placeholders with actual teacher/subject data
    const elementsWithReplacements = replaceTemplatePlaceholders(elements, {
      teacherName,
      subject: subject || '',
      className
    });
    
    console.log('🔄 Applied placeholder replacements for teacher:', teacherName, 'subject:', subject);
    
    // Serialize elements to be Firestore-compatible (flatten nested arrays)
    const serializedElements = serializeElementsForFirestore(elementsWithReplacements);
    
    const assignmentData: Omit<TeacherTemplateAssignment, 'id'> = {
      schoolId,
      templateId,
      templateName,
      teacherId,
      teacherName,
      classId,
      className,
      grade,
      subject,
      period, // Include period in assignment data
      elements: serializedElements as any,
      status: 'assigned',
      assignedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    console.log('💾 Saving to Firebase collection: templateAssignments (for gradebook compatibility)');
    console.log('📊 Serialized elements (Firestore-compatible):', serializedElements.length, 'elements');
    
    // CRITICAL: Save to 'templateAssignments' collection which is what EnhancedGradebook listens to
    // This ensures real-time updates when admin assigns templates
    const docRef = await addDoc(collection(db, 'templateAssignments'), {
      ...assignmentData,
      // Add fields that gradebook expects
      instructorId: teacherId,
      instructorName: teacherName,
      templateElements: serializedElements, // Gradebook looks for this field
      academicYear: new Date().getFullYear().toString(),
      assignedBy: schoolId, // Admin/school ID
      assignedByName: 'Admin',
      assignedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    console.log(`✅ Template "${templateName}" assigned to class ${className} (${subject || 'no subject'})`);
    console.log(`🆔 Firebase Document ID: ${docRef.id}`);
    console.log('📊 Assignment data saved:', {
      id: docRef.id,
      teacher: teacherName,
      class: className,
      subject: subject,
      template: templateName,
      elementsCount: elements?.length || 0
    });
    console.log('🔍 CRITICAL - Verify these fields match gradebook query:');
    console.log('   - instructorId:', teacherId);
    console.log('   - subject:', subject);
    console.log('   - classId:', classId);
    console.log('   - schoolId:', schoolId);
    
    return docRef.id;
  } catch (error) {
    console.error('❌ Error assigning template to class:', error);
    console.error('🐛 Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      teacherId,
      classId,
      subject
    });
    throw error;
  }
};

/**
 * Get all template assignments for a teacher
 */
export const getTeacherTemplateAssignments = async (
  schoolId: string,
  teacherId: string
): Promise<TeacherTemplateAssignment[]> => {
  try {
    // Query the templateAssignments collection (used by gradebook)
    const q = query(
      collection(db, 'templateAssignments'),
      where('schoolId', '==', schoolId),
      where('instructorId', '==', teacherId)
    );

    const snapshot = await getDocs(q);
    const assignments: TeacherTemplateAssignment[] = [];

    snapshot.forEach(doc => {
      const data = doc.data();
      // Deserialize elements from Firestore format
      const elements = data.elements ? deserializeElementsFromFirestore(data.elements) : [];
      const editedElements = data.editedElements ? deserializeElementsFromFirestore(data.editedElements) : undefined;
      
      assignments.push({
        id: doc.id,
        ...data,
        elements,
        editedElements,
        createdAt: data.createdAt instanceof Timestamp 
          ? data.createdAt.toDate().toISOString() 
          : data.createdAt,
        updatedAt: data.updatedAt instanceof Timestamp 
          ? data.updatedAt.toDate().toISOString() 
          : data.updatedAt,
      } as TeacherTemplateAssignment);
    });

    return assignments;
  } catch (error) {
    console.error('Error fetching teacher template assignments:', error);
    throw error;
  }
};

/**
 * Save teacher's edits to a template assignment
 */
export const saveTemplateEdits = async (
  assignmentId: string,
  editedElements: CanvasElement[],
  teacherId: string,
  teacherName: string
): Promise<void> => {
  try {
    // Use templateAssignments collection
    const assignmentRef = doc(db, 'templateAssignments', assignmentId);
    
    // Serialize edited elements for Firestore
    const serializedEditedElements = serializeElementsForFirestore(editedElements);
    
    await updateDoc(assignmentRef, {
      editedElements: serializedEditedElements,
      status: 'in-progress',
      lastEditedAt: new Date().toISOString(),
      updatedAt: serverTimestamp(),
    });

    // Log edit history
    await addDoc(collection(db, 'templateEditHistory'), {
      assignmentId,
      teacherId,
      teacherName,
      timestamp: new Date().toISOString(),
      action: 'save',
      createdAt: serverTimestamp(),
    });

    console.log(`✅ Saved edits for assignment ${assignmentId}`);
  } catch (error) {
    console.error('Error saving template edits:', error);
    throw error;
  }
};

/**
 * Mark a template assignment as completed
 */
export const completeTemplateAssignment = async (
  assignmentId: string,
  finalElements: CanvasElement[]
): Promise<void> => {
  try {
    // Use templateAssignments collection
    const assignmentRef = doc(db, 'templateAssignments', assignmentId);
    
    // Serialize final elements for Firestore
    const serializedFinalElements = serializeElementsForFirestore(finalElements);
    
    await updateDoc(assignmentRef, {
      editedElements: serializedFinalElements,
      status: 'completed',
      lastEditedAt: new Date().toISOString(),
      updatedAt: serverTimestamp(),
    });

    console.log(`✅ Completed assignment ${assignmentId}`);
  } catch (error) {
    console.error('Error completing template assignment:', error);
    throw error;
  }
};

/**
 * Get edit history for an assignment
 */
export const getEditHistory = async (
  assignmentId: string
): Promise<EditHistory[]> => {
  try {
    const q = query(
      collection(db, 'templateEditHistory'),
      where('assignmentId', '==', assignmentId)
    );

    const snapshot = await getDocs(q);
    const history: EditHistory[] = [];

    snapshot.forEach(doc => {
      const data = doc.data();
      history.push({
        id: doc.id,
        ...data,
        timestamp: data.timestamp instanceof Timestamp 
          ? data.timestamp.toDate().toISOString() 
          : data.timestamp,
      } as EditHistory);
    });

    return history.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  } catch (error) {
    console.error('Error fetching edit history:', error);
    throw error;
  }
};

/**
 * Check if a template is already assigned to a specific class
 */
export const checkTemplateExistsForClass = async (
  schoolId: string,
  classId: string,
  templateId: string
): Promise<boolean> => {
  try {
    // Query templateAssignments collection
    const q = query(
      collection(db, 'templateAssignments'),
      where('schoolId', '==', schoolId),
      where('classId', '==', classId),
      where('templateId', '==', templateId)
    );

    const snapshot = await getDocs(q);
    return !snapshot.empty;
  } catch (error) {
    console.error('Error checking template existence:', error);
    throw error;
  }
};

/**
 * Get all template assignments for a specific class
 */
export const getClassTemplateAssignments = async (
  schoolId: string,
  classId: string
): Promise<TeacherTemplateAssignment[]> => {
  try {
    // Query templateAssignments collection
    const q = query(
      collection(db, 'templateAssignments'),
      where('schoolId', '==', schoolId),
      where('classId', '==', classId)
    );

    const snapshot = await getDocs(q);
    const assignments: TeacherTemplateAssignment[] = [];

    snapshot.forEach(doc => {
      const data = doc.data();
      // Deserialize elements from Firestore format
      const elements = data.elements ? deserializeElementsFromFirestore(data.elements) : [];
      const editedElements = data.editedElements ? deserializeElementsFromFirestore(data.editedElements) : undefined;
      
      assignments.push({
        id: doc.id,
        ...data,
        elements,
        editedElements,
        createdAt: data.createdAt instanceof Timestamp 
          ? data.createdAt.toDate().toISOString() 
          : data.createdAt,
        updatedAt: data.updatedAt instanceof Timestamp 
          ? data.updatedAt.toDate().toISOString() 
          : data.updatedAt,
      } as TeacherTemplateAssignment);
    });

    return assignments;
  } catch (error) {
    console.error('Error fetching class template assignments:', error);
    throw error;
  }
};

/**
 * Log an edit action (for undo/redo tracking)
 */
export const logEditAction = async (
  assignmentId: string,
  teacherId: string,
  teacherName: string,
  action: 'edit' | 'undo' | 'redo',
  elementId?: string,
  changes?: any
): Promise<void> => {
  try {
    await addDoc(collection(db, 'templateEditHistory'), {
      assignmentId,
      teacherId,
      teacherName,
      timestamp: new Date().toISOString(),
      action,
      elementId,
      changes,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error logging edit action:', error);
    // Don't throw - logging is not critical
  }
};

/**
 * Sync template updates to all teacher assignments
 * When admin updates a template in the designer, this function updates all related assignments
 * Preserves teacher edits (editedElements) while updating the base template (elements)
 */
export const syncTemplateUpdatesToAssignments = async (
  templateId: string,
  updatedElements: CanvasElement[],
  schoolId: string
): Promise<{ updated: number; failed: number }> => {
  try {
    console.log(`🔄 ========================================`);
    console.log(`🔄 SYNCING TEMPLATE TO TEACHER ASSIGNMENTS`);
    console.log(`🔄 ========================================`);
    console.log(`🎯 Looking for assignments with:`);
    console.log(`   - templateId: "${templateId}"`);
    console.log(`   - schoolId: "${schoolId}"`);
    console.log(`   - collection: "templateAssignments"`);
    
    // Find all assignments using this template from templateAssignments collection
    const q = query(
      collection(db, 'templateAssignments'),
      where('templateId', '==', templateId),
      where('schoolId', '==', schoolId)
    );
    
    console.log(`🔍 Executing Firestore query...`);
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      console.log('⚠️ ========================================');
      console.log('⚠️ NO ASSIGNMENTS FOUND!');
      console.log('⚠️ ========================================');
      console.log('⚠️ This means either:');
      console.log('   1. Template has not been assigned to any teachers yet');
      console.log('   2. templateId doesn\'t match any assignment records');
      console.log('   3. schoolId doesn\'t match');
      console.log('\n📝 Action needed:');
      console.log('   → Go to Academics page');
      console.log('   → Assign this template to a teacher\'s class');
      console.log('   → Then click "Update Assignments" again');
      console.log('⚠️ ========================================\n');
      return { updated: 0, failed: 0 };
    }
    
    console.log(`✅ ========================================`);
    console.log(`✅ FOUND ${snapshot.docs.length} ASSIGNMENT(S) TO UPDATE`);
    console.log(`✅ ========================================`);
    
    // Log details of each assignment found
    snapshot.docs.forEach((doc, index) => {
      const data = doc.data();
      console.log(`\n📝 Assignment ${index + 1}:`);
      console.log(`   - Document ID: ${doc.id}`);
      console.log(`   - Teacher: ${data.teacherName || data.instructorName || 'Unknown'}`);
      console.log(`   - Class: ${data.className}`);
      console.log(`   - Subject: ${data.subject}`);
      console.log(`   - Template ID in assignment: "${data.templateId}"`);
      console.log(`   - Has edited elements: ${!!data.editedElements}`);
    });
    console.log(`\n🔄 Proceeding to update all assignments...\n`);
    
    // Check if elements are already serialized (avoid double serialization)
    // If they have _rowCount or the first table's data is not a 2D array, they're already serialized
    const firstTableElement = updatedElements.find(e => e.type === 'table') as any;
    const alreadySerialized = firstTableElement && 
      (firstTableElement._rowCount !== undefined || !Array.isArray(firstTableElement.data?.[0]));
    
    console.log(`🔍 Elements serialization check:`, {
      alreadySerialized,
      hasTableElement: !!firstTableElement,
      hasRowCount: firstTableElement?._rowCount !== undefined,
      dataIsArray: Array.isArray(firstTableElement?.data),
      firstDataIsArray: Array.isArray(firstTableElement?.data?.[0])
    });
    
    // Only serialize if not already serialized
    const serializedUpdatedElements = alreadySerialized 
      ? updatedElements 
      : serializeElementsForFirestore(updatedElements);
    
    let updated = 0;
    let failed = 0;
    
    // Update each assignment
    const updatePromises = snapshot.docs.map(async (assignmentDoc) => {
      try {
        const assignmentData = assignmentDoc.data();
        console.log(`📝 Processing assignment ${assignmentDoc.id}:`, {
          teacherName: assignmentData.teacherName,
          subject: assignmentData.subject,
          className: assignmentData.className,
          hasEditedElements: !!assignmentData.editedElements
        });
        
        // Use templateAssignments collection
        const assignmentRef = doc(db, 'templateAssignments', assignmentDoc.id);
        
        // Apply placeholder replacements to updated elements
        console.log(`🔄 Applying placeholder replacements...`);
        const elementsWithReplacements = replaceTemplatePlaceholders(serializedUpdatedElements, {
          teacherName: assignmentData.teacherName || '',
          subject: assignmentData.subject || '',
          className: assignmentData.className || ''
        });
        
        console.log(`💾 Updating Firestore document ${assignmentDoc.id}...`);
        console.log(`   - Elements to update: ${elementsWithReplacements.length}`);
        console.log(`   - Preserving teacher edits: ${assignmentData.editedElements ? 'Yes' : 'No'}`);
        
        // Update the base template (elements) while preserving teacher edits (editedElements)
        // IMPORTANT: Also update templateElements for gradebook compatibility
        // NOTE: We do NOT overwrite editedElements - teacher's grades are preserved
        await updateDoc(assignmentRef, {
          elements: elementsWithReplacements,
          templateElements: elementsWithReplacements, // Gradebook looks for this field
          templateSyncedAt: serverTimestamp(), // Timestamp for comparison with lastModified
          updatedAt: serverTimestamp(),
        });
        
        console.log(`✅ Successfully updated assignment ${assignmentDoc.id} for teacher ${assignmentData.teacherName}`);
        console.log(`   - Template will be visible in teacher's gradebook immediately via real-time listener`);
        updated++;
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error);
        console.error(`❌ Failed to update assignment ${assignmentDoc.id}:`, errorMsg);
        console.error('Error details:', error);
        failed++;
      }
    });
    
    await Promise.all(updatePromises);
    
    console.log(`✅ Sync complete: ${updated} updated, ${failed} failed`);
    return { updated, failed };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    console.error('❌ Error syncing template updates:', errorMessage);
    console.error('Full error details:', error);
    throw new Error(`Failed to sync template updates: ${errorMessage}`);
  }
};
