import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { collection, query, where, getDocs, doc, getDoc, onSnapshot, updateDoc, serverTimestamp, addDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import { gradeSubmissionService, StudentGrade } from '../../src/services/gradeSubmission.service';
import { useTeacherAssignments } from '../../hooks/useTeacherAssignments';
import toast from 'react-hot-toast';
import TemplateGradeView from './TemplateGradeView';
import { CanvasElement, TableElementProps, TableCell, GradeSettings } from '../../types/academics';
import { materializeCalculatedValues } from './academics/TableRenderer';
import TemplateAssignmentDiagnostic from './TemplateAssignmentDiagnostic';
import { deserializeElementsFromFirestore } from '../../utils/firestoreElementSerializer';

/**
 * Deserialize table elements from Firestore (reconstruct 2D arrays)
 * Now uses the utility function which handles _serialized flag properly
 */
const deserializeTableElements = (elements: any[]): CanvasElement[] => {
  if (!elements || !Array.isArray(elements)) {
    console.warn('[Deserialize] No elements or invalid elements array');
    return [];
  }
  
  // First, try using the utility function (handles _serialized flag)
  const deserializedWithUtil = deserializeElementsFromFirestore(elements);
  
  // Then, check for legacy formats (_rowCount metadata)
  return deserializedWithUtil.map(element => {
    if (element.type === 'table') {
      const tableEl = element as TableElementProps;
      
      // If data is already a proper 2D array, we're good
      if (Array.isArray(tableEl.data) && tableEl.data.length > 0 && Array.isArray(tableEl.data[0])) {
        console.log('[Deserialize] Data is proper 2D array:', tableEl.data.length, 'rows');
        return tableEl;
      }
      
      // Check if element has _rowCount metadata (legacy flattened format)
      const rawElement = elements.find(e => e.id === tableEl.id);
      if (rawElement && rawElement._rowCount !== undefined) {
        console.log('[Deserialize] Legacy format with _rowCount:', rawElement._rowCount);
        const rows: TableCell[][] = [];
        for (let i = 0; i < rawElement._rowCount; i++) {
          rows[i] = [];
        }
        
        if (Array.isArray(rawElement.data)) {
          rawElement.data.forEach((cell: any) => {
            const { _row, _col, ...cellData } = cell;
            if (_row !== undefined && _col !== undefined && rows[_row]) {
              rows[_row][_col] = cellData;
            }
          });
        }
        
        const { _rowCount, _colCount, ...restElement } = rawElement;
        return { ...restElement, data: rows } as TableElementProps;
      }
      
      // If we got here, data is malformed
      console.error('[Deserialize] Malformed table data:', {
        hasData: !!tableEl.data,
        isArray: Array.isArray(tableEl.data),
        dataType: typeof tableEl.data,
        dataLength: Array.isArray(tableEl.data) ? tableEl.data.length : 'N/A'
      });
      
      return createFallbackTable(element);
    }
    return element;
  });
};

/**
 * Create a valid fallback table structure to prevent crashes
 */
const createFallbackTable = (element: any): TableElementProps => {
  console.warn('[Deserialize] Creating fallback table structure');
  return {
    ...element,
    type: 'table',
    data: [
      [{ content: 'Name' }, { content: 'Error: Invalid Data' }],
      [{ content: 'Please contact admin' }, { content: '-' }]
    ],
    colWidths: [150, 150],
    rowHeights: [40, 40],
    headerColor: '#ef4444',
    headerTextColor: '#ffffff',
    borderColor: '#d1d5db',
    fontSize: 14
  } as TableElementProps;
};


interface EnhancedGradebookProps {
  currentUser: User;
}

interface ClassAssignmentLocal {
  id: string;
  className: string;
  classId: string;
  grade: number;
  section?: string;
  subjects: Array<{subjectId?: string; subjectName: string; isActive?: boolean} | string>;
}

interface Template {
  id: string;
  name: string;
  elements: CanvasElement[];
  subjects: string[];
  grades: number[];
}

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  rollNumber?: string;
}

const EnhancedGradebook: React.FC<EnhancedGradebookProps> = ({ currentUser }) => {
  const [submitting, setSubmitting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [classes, setClasses] = useState<ClassAssignmentLocal[]>([]);
  const [selectedClass, setSelectedClass] = useState<ClassAssignmentLocal | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [template, setTemplate] = useState<Template | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [gradeData, setGradeData] = useState<Record<string, Record<string, any>>>({});
  const [submissionStatus, setSubmissionStatus] = useState<string>('');
  const [loadingTemplate, setLoadingTemplate] = useState(false);
  const [templateAssignmentId, setTemplateAssignmentId] = useState<string | null>(null);
  const [localElements, setLocalElements] = useState<CanvasElement[]>([]);
  const [existingSubmissionId, setExistingSubmissionId] = useState<string | null>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true); // Track if this is the first load

  // Use the same hook as the dashboard
  const { assignedClasses, loading, error } = useTeacherAssignments(currentUser.id, currentUser.schoolId);

  // Convert assignedClasses to local format and set up state
  useEffect(() => {
    if (assignedClasses && assignedClasses.length > 0) {
      console.log('📚 EnhancedGradebook: Received classes from hook:', assignedClasses);
      
      // Convert to local format
      const convertedClasses: ClassAssignmentLocal[] = assignedClasses.map(cls => ({
        id: cls.classId,
        className: cls.className,
        classId: cls.classId,
        grade: cls.grade,
        section: undefined, // Not available in this structure
        subjects: cls.subjects || []
      }));
      
      setClasses(convertedClasses);
      
      if (convertedClasses.length > 0 && !selectedClass) {
        setSelectedClass(convertedClasses[0]);
      }
    }
  }, [assignedClasses]);

  // Fetch template when class and subject are selected - Real-time listener for instant updates
  useEffect(() => {
    // Reset state when selection changes
    if (!selectedClass || !selectedSubject) {
      setTemplate(null);
      setLoadingTemplate(false);
      setIsInitialLoad(true); // Reset initial load flag
      return;
    }
    
    // Mark as initial load for new class/subject combination
    setIsInitialLoad(true);
    
    if (!currentUser.schoolId) {
      toast.error('School ID not found');
      return;
    }

    setLoadingTemplate(true);
    
    console.log('🔍 Setting up REAL-TIME listener for template:', {
      classId: selectedClass.classId,
      className: selectedClass.className,
      subject: selectedSubject,
      teacherId: currentUser.id,
      schoolId: currentUser.schoolId,
      grade: selectedClass.grade
    });

    // Set up REAL-TIME listener for template assignments
    // Query the 'templateAssignments' collection which is used by admin
    // NOTE: We query by instructorId (teacher's ID) and subject
    // ClassId matching is more flexible to handle different formats
    const teacherAssignmentsQuery = query(
      collection(db, 'templateAssignments'),
      where('schoolId', '==', currentUser.schoolId),
      where('instructorId', '==', currentUser.id),
      where('subject', '==', selectedSubject)
    );

    // Real-time listener - updates instantly when admin assigns template
    const unsubscribe = onSnapshot(
      teacherAssignmentsQuery,
      (snapshot) => {
        console.log(`📡 Real-time update received: ${snapshot.docs.length} template assignment(s) found`);
        console.log('🔍 Query parameters used:');
        console.log('   - schoolId:', currentUser.schoolId);
        console.log('   - instructorId:', currentUser.id);
        console.log('   - subject:', selectedSubject);
        
        // Log all docs found (before filtering)
        if (snapshot.docs.length > 0) {
          console.log('📚 All assignments found (before classId filtering):');
          snapshot.docs.forEach((doc, idx) => {
            const data = doc.data();
            console.log(`   ${idx + 1}. classId: "${data.classId}", subject: "${data.subject}", teacher: "${data.teacherName}"`);
          });
        }
        
        // Filter by classId client-side to handle different formats
        const matchingDocs = snapshot.docs.filter(doc => {
          const data = doc.data();
          const assignmentClassId = data.classId || '';
          const selectedClassId = selectedClass.classId || '';
          
          // Try exact match first
          if (assignmentClassId === selectedClassId) return true;
          
          // Try case-insensitive match
          if (assignmentClassId.toLowerCase() === selectedClassId.toLowerCase()) return true;
          
          // Try grade-based match (if classId contains the grade)
          if (assignmentClassId.includes(String(selectedClass.grade)) && 
              selectedClassId.includes(String(selectedClass.grade))) {
            return true;
          }
          
          return false;
        });
        
        console.log(`🔍 After client-side filtering: ${matchingDocs.length} matching assignment(s)`);
        if (matchingDocs.length > 0) {
          console.log('📋 Assignment classIds:', matchingDocs.map(d => d.data().classId));
          console.log('🎯 Selected classId:', selectedClass.classId);
        }
        
        if (matchingDocs.length > 0) {
          // Get the first matching assignment
          const assignment = matchingDocs[0].data();
          const assignmentId = matchingDocs[0].id;
          
          console.log('\n✅ ========================================');
          console.log('✅ TEMPLATE ASSIGNMENT LOADED');
          console.log('✅ ========================================');
          console.log('🎯 Template Name:', assignment.templateName);
          console.log('🎯 Template ID:', assignment.templateId);
          console.log('🎯 Assignment ID:', assignmentId);
          console.log('\n📊 Available Data:');
          console.log('   - elements:', assignment.elements?.length || 0, 'items');
          console.log('   - templateElements:', assignment.templateElements?.length || 0, 'items');
          console.log('   - editedElements:', assignment.editedElements?.length || 0, 'items');
          console.log('   - templateSyncedAt:', assignment.templateSyncedAt ? 'YES' : 'NO');
          console.log('   - lastModified:', assignment.lastModified ? 'YES' : 'NO');
          
          // Log detailed structure of each field
          if (assignment.templateElements && assignment.templateElements.length > 0) {
            console.log('\n📝 templateElements structure:');
            assignment.templateElements.forEach((el: any, idx: number) => {
              console.log(`   [${idx}] type: ${el.type}, has _rowCount: ${!!el._rowCount}`);
              if (el.type === 'table') {
                console.log(`       ↳ data type: ${typeof el.data}, is array: ${Array.isArray(el.data)}`);
                if (Array.isArray(el.data)) {
                  console.log(`       ↳ data length: ${el.data.length}`);
                }
              }
            });
          }
          console.log('✅ ========================================\n');
          
          // Store assignment ID for saving later
          setTemplateAssignmentId(assignmentId);
          
          // Determine which elements to display:
          // SIMPLIFIED LOGIC: Always prefer templateElements (latest admin update) when available
          // This ensures teachers always see the most recent template from admin
          let rawElements;
          let notifyAdminUpdate = false;
          
          console.log('🔍 Template selection logic:');
          console.log('   - Has templateElements:', !!assignment.templateElements);
          console.log('   - Has editedElements:', !!assignment.editedElements);
          console.log('   - Has elements:', !!assignment.elements);
          console.log('   - Has templateSyncedAt:', !!assignment.templateSyncedAt);
          console.log('   - Has lastModified:', !!assignment.lastModified);
          
          const hasTemplateElements = assignment.templateElements && assignment.templateElements.length > 0;
          const hasEditedElements = assignment.editedElements && assignment.editedElements.length > 0;
          const hasTemplateSync = assignment.templateSyncedAt;
          
          // PRIORITY LOGIC:
          // 1. If teacher has saved edits (editedElements), check timestamps:
          //    - If teacher's lastModified is NEWER than admin's templateSyncedAt, use editedElements
          //    - If admin's templateSyncedAt is NEWER, use templateElements and notify teacher
          // 2. If no editedElements but templateElements exist, use templateElements
          // 3. Fallback to elements
          
          if (hasEditedElements && hasTemplateSync && hasTemplateElements) {
            // Both teacher edits AND admin template exist - compare timestamps
            const syncedAt = assignment.templateSyncedAt?.toDate?.() || new Date(assignment.templateSyncedAt);
            const lastEditedAt = assignment.lastModified?.toDate?.() || new Date(assignment.lastModified || 0);
            const lastEditedBy = assignment.lastModifiedBy;
            
            console.log('🔍 Comparing timestamps:');
            console.log('   - Admin templateSyncedAt:', syncedAt);
            console.log('   - Teacher lastModified:', lastEditedAt);
            console.log('   - lastEditedBy:', lastEditedBy);
            console.log('   - currentUser.id:', currentUser.id);
            
            if (lastEditedAt > syncedAt) {
              // Teacher's edits are NEWER than admin's last sync - use teacher's work
              console.log('✅ Teacher edits are NEWER - using editedElements');
              rawElements = assignment.editedElements;
            } else if (syncedAt > lastEditedAt && lastEditedBy !== currentUser.id) {
              // Admin updated AFTER teacher's edits AND last editor wasn't current teacher
              console.log('⚠️ Admin updated AFTER teacher edits - using templateElements and notifying');
              rawElements = assignment.templateElements;
              notifyAdminUpdate = true;
            } else {
              // Same timestamp or teacher just saved - use teacher's work
              console.log('✅ Using teacher\'s editedElements (same time or teacher\'s own save)');
              rawElements = assignment.editedElements;
            }
          } else if (hasEditedElements) {
            // Teacher has edits but no admin sync comparison needed
            console.log('📝 Using teacher\'s edited elements (no template sync to compare)');
            rawElements = assignment.editedElements;
          } else if (hasTemplateElements) {
            // No teacher edits, use admin template
            console.log('📋 Using templateElements (no teacher edits yet)');
            rawElements = assignment.templateElements;
          } else {
            // Fallback to base elements
            console.log('📋 Using fallback elements');
            rawElements = assignment.elements || [];
          }
          
          // Show notification if admin updated after teacher edits
          if (notifyAdminUpdate) {
            toast(
              '🔄 Template updated by admin! New structure loaded. Please re-enter your grades.',
              {
                icon: '🔄',
                duration: 7000,
                position: 'top-center'
              }
            );
          }
          
          // IMPORTANT: Deserialize elements from Firestore format (reconstruct 2D arrays)
          console.log('\n🔄 ========================================');
          console.log('🔄 DESERIALIZING ELEMENTS');
          console.log('🔄 ========================================');
          console.log('📦 Raw elements before deserialization:', rawElements.length);
          
          const elementsToUse = deserializeTableElements(rawElements);
          
          console.log('✅ Deserialized elements:', elementsToUse.length);
          
          // Log deserialized structure
          if (elementsToUse.length > 0) {
            console.log('\n📝 Deserialized structure:');
            elementsToUse.forEach((el, idx) => {
              console.log(`   [${idx}] type: ${el.type}`);
              if (el.type === 'table') {
                const tableEl = el as TableElementProps;
                console.log(`       ↳ data is 2D array: ${Array.isArray(tableEl.data) && Array.isArray(tableEl.data[0])}`);
                console.log(`       ↳ rows: ${tableEl.data?.length || 0}`);
                console.log(`       ↳ cols: ${tableEl.data?.[0]?.length || 0}`);
                
                // CRITICAL: Log actual cell content to verify grades are preserved
                if (tableEl.data && tableEl.data.length > 1) {
                  console.log(`       ↳ Row 0 (header):`, tableEl.data[0]?.map(c => c.content).slice(0, 5));
                  console.log(`       ↳ Row 1 (data):`, tableEl.data[1]?.map(c => c.content).slice(0, 5));
                  if (tableEl.data.length > 2) {
                    console.log(`       ↳ Row 2 (data):`, tableEl.data[2]?.map(c => c.content).slice(0, 5));
                  }
                }
              }
            });
          }
          console.log('🔄 ========================================\n');
          
          if (elementsToUse.length === 0) {
            console.error('❌ ERROR: Template has no elements after deserialization!');
            console.error('🐛 This could mean:');
            console.error('   1. rawElements was empty');
            console.error('   2. Deserialization failed');
            console.error('   3. Elements are in unexpected format');
            toast.error('Template structure is empty. Contact admin.');
            setTemplate(null);
            setLocalElements([]);
          } else {
            console.log('✅ Setting template state with', elementsToUse.length, 'elements');
            setTemplate({
              id: assignment.templateId,
              name: assignment.templateName,
              elements: elementsToUse,
              subjects: [selectedSubject],
              grades: [selectedClass.grade]
            });
            
            // CRITICAL: Always update localElements when template loads
            // The real-time listener ensures we always have the latest saved data
            console.log('✅ Updating localElements with deserialized data');
            setLocalElements(elementsToUse);
            
            if (isInitialLoad) {
              setIsInitialLoad(false); // Mark that initial load is complete
            }
            
            console.log('✅ Template state updated successfully!');
            
            // Only show toast on initial load, not on every real-time update
            if (isInitialLoad) {
              toast.success(`Template "${assignment.templateName}" loaded!`, {
                duration: 2000,
                icon: '✅'
              });
            }
          }
        } else {
          console.warn('⚠️ No template assigned for this class-subject combination');
          console.log('🔎 Checked Firebase with query:', {
            teacherId: currentUser.id,
            classId: selectedClass.classId,
            subject: selectedSubject,
            schoolId: currentUser.schoolId
          });
          setTemplate(null);
          toast.error(
            `No template assigned for ${selectedClass.className} - ${selectedSubject}`,
            { duration: 4000 }
          );
        }
        
        setLoadingTemplate(false);
      },
      (error) => {
        console.error('❌ Error in real-time listener:', error);
        setTemplate(null);
        setLoadingTemplate(false);
        toast.error('Failed to load template. Please try again.');
      }
    );

    // Cleanup listener when component unmounts or selection changes
    return () => {
      console.log('🧽 Cleaning up real-time listener');
      unsubscribe();
    };
  }, [selectedClass, selectedSubject, currentUser]);

  // Fetch students when class is selected
  useEffect(() => {
    const fetchStudents = async () => {
      if (!selectedClass || !currentUser.schoolId) return;

      try {
        // Query students by grade only (since section might not be in our data structure)
        const studentsQuery = query(
          collection(db, 'users'),
          where('schoolId', '==', currentUser.schoolId),
          where('role', '==', 'student'),
          where('grade', '==', selectedClass.grade)
        );

        const snapshot = await getDocs(studentsQuery);
        const studentData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as Student));

        console.log(`👨‍🎓 Found ${studentData.length} students for grade ${selectedClass.grade}`);
        setStudents(studentData);
        
        // Initialize grade data for all students
        const initialGradeData: Record<string, Record<string, any>> = {};
        studentData.forEach(student => {
          initialGradeData[student.id] = {};
        });
        setGradeData(initialGradeData);
      } catch (error) {
        console.error('Error fetching students:', error);
        toast.error('Failed to load students');
      }
    };

    fetchStudents();
  }, [selectedClass, currentUser]);

  // Check for existing submission and load approved grades if any
  useEffect(() => {
    const checkExistingSubmission = async () => {
      if (!selectedClass || !selectedSubject || !currentUser.schoolId || !template) return;

      try {
        // Check if there's already a submission for this template/class/subject
        const submissionsRef = collection(db, 'gradeSubmissions');
        const existingQuery = query(
          submissionsRef,
          where('schoolId', '==', currentUser.schoolId),
          where('templateId', '==', template.id),
          where('instructorId', '==', currentUser.id),
          where('classId', '==', selectedClass.classId),
          where('subject', '==', selectedSubject)
        );
        const existingSnap = await getDocs(existingQuery);

        if (!existingSnap.empty) {
          const submission = existingSnap.docs[0].data();
          setExistingSubmissionId(existingSnap.docs[0].id);
          
          if (submission.status === 'confirmed') {
            setSubmissionStatus('Approved by Admin');
          } else if (submission.status === 'rejected') {
            setSubmissionStatus(`Rejected: ${submission.rejectionNote || 'No reason provided'}`);
          } else {
            setSubmissionStatus('Pending Admin Review');
          }
          
          console.log('📝 Found existing submission:', existingSnap.docs[0].id);
        } else {
          setExistingSubmissionId(null);
          setSubmissionStatus('');
        }

        // Also load approved grades if any
        const approved = await gradeSubmissionService.getApprovedGrades(
          currentUser.schoolId,
          selectedClass.classId,
          selectedSubject
        );

        if (approved && approved.studentGrades) {
          const loadedGrades: Record<string, Record<string, any>> = {};
          approved.studentGrades.forEach(sg => {
            loadedGrades[sg.studentId] = sg.grades;
          });
          setGradeData(loadedGrades);
        }
      } catch (error) {
        console.error('Error checking submission status:', error);
      }
    };

    checkExistingSubmission();
  }, [selectedClass, selectedSubject, currentUser, template]);

  const handleGradeChange = (studentId: string, field: string, value: any) => {
    setGradeData(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: value
      }
    }));
  };

  const handleElementUpdate = (id: string, updates: Partial<CanvasElement>) => {
    console.log('🔄 handleElementUpdate called:', { id, hasUpdates: !!updates });
    if (updates.type === 'table') {
      const tableUpdate = updates as any;
      console.log('   Table update - rows:', tableUpdate.data?.length || 0);
    }
    
    setLocalElements(prev => {
      const updated = prev.map(el => {
        if (el.id === id) {
          const merged = { ...el, ...updates } as CanvasElement;
          console.log('   ✅ Updated element:', id);
          return merged;
        }
        return el;
      });
      console.log('   📋 Total elements after update:', updated.length);
      return updated;
    });
  };

  /**
   * Serialize elements for Firestore storage
   * Converts 2D arrays back to flat structure
   * ALSO materializes calculated values so they're persisted
   */
  const serializeElements = async (elements: CanvasElement[]): Promise<any[]> => {
    // Load grade settings for the current school
    let gradeSettings: GradeSettings | null = null;
    try {
      const settingsRef = doc(db, 'schools', currentUser.schoolId!, 'gradeSettings', 'default');
      const settingsSnap = await getDoc(settingsRef);
      if (settingsSnap.exists()) {
        gradeSettings = settingsSnap.data() as GradeSettings;
        console.log('✅ Loaded grade settings for materialization:', {
          hasKeywords: !!gradeSettings.keywords,
          hasFormulas: !!gradeSettings.formulas,
          formulaCount: gradeSettings.formulas?.length || 0
        });
      }
    } catch (error) {
      console.warn('⚠️ Could not load grade settings for materialization:', error);
    }
    
    return elements.map(element => {
      if (element.type === 'table') {
        const tableEl = element as TableElementProps;
        
        // First, check if data is already flat and needs reconstruction to 2D
        let tableDataAs2D = tableEl.data;
        if (tableEl.data && Array.isArray(tableEl.data) && tableEl.data.length > 0) {
          const isFlat = typeof tableEl.data[0] === 'object' && 
                         '_row' in tableEl.data[0] && 
                         '_col' in tableEl.data[0];
          
          if (isFlat) {
            // Reconstruct 2D array from flat format for materialization
            const flatData = tableEl.data as any[];
            const maxRow = Math.max(...flatData.map((cell: any) => cell._row)) + 1;
            const maxCol = Math.max(...flatData.map((cell: any) => cell._col)) + 1;
            
            tableDataAs2D = Array.from({ length: maxRow }, () => 
              Array.from({ length: maxCol }, () => ({ content: '' }))
            );
            
            flatData.forEach((cell: any) => {
              const { _row, _col, ...cellData } = cell;
              tableDataAs2D[_row][_col] = cellData;
            });
          }
        }
        
        // CRITICAL: Materialize calculated values before serializing
        // This ensures that averages and formula-driven values are persisted
        let tableDataToSave = tableDataAs2D;
        
        // Check if we have the required data for materialization
        const hasGradeSettings = !!gradeSettings;
        const hasKeywords = !!gradeSettings?.keywords;
        const hasFormulas = !!gradeSettings?.formulas;
        const hasReadOnlyKeywords = !!gradeSettings?.readOnlyKeywords && gradeSettings.readOnlyKeywords.length > 0;
        const hasTableData = !!tableEl.data;
        
        console.log('🔍 Materialization check:', {
          hasGradeSettings,
          hasKeywords,
          hasFormulas,
          hasReadOnlyKeywords,
          hasTableData,
          readOnlyKeywords: gradeSettings?.readOnlyKeywords
        });
        
        if (gradeSettings && hasTableData && (hasReadOnlyKeywords || hasKeywords)) {
          // Use readOnlyKeywords if available, otherwise extract from formulas
          const keywordsToUse = hasReadOnlyKeywords 
            ? gradeSettings.readOnlyKeywords 
            : (gradeSettings.formulas?.filter(f => f.isActive).map(f => f.name.toLowerCase()) || []);
          
          console.log('🧠 Materializing calculated values for table element');
          console.log('   Using keywords:', keywordsToUse);
          console.log('   Input data type:', Array.isArray(tableDataAs2D) ? '2D array' : typeof tableDataAs2D);
          console.log('   Input data rows:', Array.isArray(tableDataAs2D) ? tableDataAs2D.length : 'N/A');
          
          // CRITICAL: Use the reconstructed 2D array, not the original flat data
          tableDataToSave = materializeCalculatedValues(
            tableDataAs2D, // Use the 2D array, not tableEl.data!
            gradeSettings,
            keywordsToUse,
            [] // No protected columns during save
          );
          console.log('✅ Calculated values materialized into table data');
          console.log('   Output data rows:', Array.isArray(tableDataToSave) ? tableDataToSave.length : 'N/A');
        } else {
          console.warn('⚠️ Skipping materialization - missing required data');
        }
        
        const flatData: any[] = [];
        
        if (tableDataToSave && Array.isArray(tableDataToSave)) {
          // Check if data is already flat (has _row and _col) or 2D array
          const isAlreadyFlat = tableDataToSave.length > 0 && 
                                 typeof tableDataToSave[0] === 'object' && 
                                 '_row' in tableDataToSave[0] && 
                                 '_col' in tableDataToSave[0];
          
          if (isAlreadyFlat) {
            // Data is already flat, just copy it
            tableDataToSave.forEach((cell: any) => {
              flatData.push({ ...cell });
            });
          } else {
            // Data is 2D array, flatten it
            tableDataToSave.forEach((row, rowIdx) => {
              if (Array.isArray(row)) {
                row.forEach((cell, colIdx) => {
                  flatData.push({
                    _row: rowIdx,
                    _col: colIdx,
                    ...cell
                  });
                });
              }
            });
          }
        }
        
        return {
          ...element,
          _rowCount: tableDataToSave?.length || 0,
          _colCount: tableDataToSave?.[0]?.length || 0,
          data: flatData
        };
      }
      return element;
    });
  };

  const handleSaveGrades = async () => {
    if (!selectedClass || !selectedSubject || !template || !templateAssignmentId) {
      toast.error('Please select a class and subject with a valid template');
      return;
    }

    setSaving(true);

    try {
      console.log('💾 Saving grades to Firestore...');
      console.log('Assignment ID:', templateAssignmentId);
      console.log('Local elements to save:', localElements.length);
      
      // CRITICAL: Ensure we're using the absolute latest state
      // Get fresh copy of localElements from state
      const elementsToSave = localElements.length > 0 ? localElements : (template?.elements || []);
      
      console.log('⚠️ Using elements:', elementsToSave.length, 'elements');
      
      // Debug: Log what's in the elements we're about to save
      console.log('🔍 Inspecting elements to save:');
      elementsToSave.forEach((el, idx) => {
        if (el.type === 'table') {
          const tableEl = el as any;
          console.log(`   Table ${idx}: ${tableEl.data?.length || 0} rows, ${tableEl.data?.[0]?.length || 0} cols`);
          if (tableEl.data && tableEl.data.length > 1) {
            console.log(`   Row 1 (data):`, JSON.stringify(tableEl.data[1]));
          }
          if (tableEl.data && tableEl.data.length > 2) {
            console.log(`   Row 2 (data):`, JSON.stringify(tableEl.data[2]));
          }
        }
      });
      
      // Serialize elements for Firestore (with calculated values materialized)
      const serializedElements = await serializeElements(elementsToSave);
      console.log('📦 Serialized', serializedElements.length, 'elements (with calculated values)');
      console.log('📦 Serialized data sample:', JSON.stringify(serializedElements[0], null, 2));
      
      // Get reference to the template assignment (using templateAssignments collection)
      const assignmentRef = doc(db, 'templateAssignments', templateAssignmentId);
      
      console.log('🔐 Permission check before update:');
      console.log('   - Current user ID:', currentUser.id);
      console.log('   - Assignment ID:', templateAssignmentId);
      console.log('   - User role:', currentUser.role);
      
      // Log detailed info about what we're saving
      console.log('📦 About to save to Firestore:');
      console.log('   - Number of elements:', serializedElements.length);
      if (serializedElements.length > 0 && serializedElements[0].type === 'table') {
        console.log('   - First table _rowCount:', serializedElements[0]._rowCount);
        console.log('   - First table data length:', serializedElements[0].data?.length);
        console.log('   - First 5 data cells:', serializedElements[0].data?.slice(0, 5));
      }
      
      // Update with editedElements and lastModified timestamp
      await updateDoc(assignmentRef, {
        editedElements: serializedElements,
        lastModified: serverTimestamp(),
        lastModifiedBy: currentUser.id,
        lastModifiedByName: `${currentUser.firstName} ${currentUser.lastName}`
      });
      
      console.log('✅ Successfully saved to Firestore');
      console.log('🔄 Real-time listener should reload the data now...');
      
      // Also save to localStorage as backup
      const saveKey = `grades_${currentUser.schoolId}_${selectedClass.classId}_${selectedSubject}`;
      localStorage.setItem(saveKey, JSON.stringify({
        gradeData,
        timestamp: new Date().toISOString()
      }));
      
      toast.success('✅ Grades saved successfully!', {
        duration: 3000,
        icon: '💾'
      });
    } catch (error) {
      console.error('❌ Error saving grades:', error);
      console.error('Error name:', error instanceof Error ? error.name : 'Unknown');
      console.error('Error message:', error instanceof Error ? error.message : JSON.stringify(error));
      console.error('Error stack:', error instanceof Error ? error.stack : 'No stack');
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      if (errorMessage.includes('permission') || errorMessage.includes('insufficient')) {
        toast.error('Permission denied. Please ensure Firestore rules are deployed.');
      } else {
        toast.error(`Failed to save grades: ${errorMessage}`);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitGrades = async () => {
    if (!selectedClass || !selectedSubject || !template || !templateAssignmentId) {
      toast.error('Please select a class and subject with a valid template');
      return;
    }

    // First, save the current state before submitting
    await handleSaveGrades();

    setSubmitting(true);

    try {
      console.log('📤 Submitting grades to admin...');
      console.log('Template ID:', template.id);
      
      // CRITICAL: Re-fetch the LATEST editedElements from Firestore after save
      // This ensures we submit what was just saved
      const assignmentRef = doc(db, 'templateAssignments', templateAssignmentId);
      const assignmentSnap = await getDoc(assignmentRef);
      const latestAssignment = assignmentSnap.data();
      
      console.log('🔄 Fetched latest assignment data');
      console.log('   Has editedElements:', !!latestAssignment?.editedElements);
      console.log('   editedElements count:', latestAssignment?.editedElements?.length || 0);
      
      // Use the editedElements from Firestore (what we just saved)
      let elementsToSubmit = latestAssignment?.editedElements || localElements;
      
      // CRITICAL: ALWAYS serialize to ensure proper format
      // The serializeElements function handles both 2D arrays and already-flat data
      // It also materializes calculated values
      console.log('📦 Elements to submit count:', elementsToSubmit.length);
      
      // Check the format before serialization for debugging
      console.log('Elements count:', elementsToSubmit.length);
      elementsToSubmit.forEach((el: any, idx: number) => {
        if (el.type === 'table') {
          console.log(`📊 Sample table element:`);
          console.log(`   _rowCount: ${el._rowCount}`);
          console.log(`   _colCount: ${el._colCount}`);
          console.log(`   data.length: ${el.data?.length || 0}`);
          if (el.data && el.data.length > 0) {
            console.log(`   First 3 cells:`, el.data.slice(0, 3));
          }
        }
      });
      
      // ALWAYS serialize - this ensures flat format and materializes values
      const serializedElements = await serializeElements(elementsToSubmit);
      console.log('📦 Serialized elements for submission:', JSON.stringify(serializedElements, null, 2));
      
      // Debug: Check if table data has actual grade values
      serializedElements.forEach((el, idx) => {
        if (el.type === 'table') {
          console.log(`📊 Table ${idx} in submission:`);
          console.log(`   - Row count: ${el._rowCount}`);
          console.log(`   - Col count: ${el._colCount}`);
          console.log(`   - Data cells: ${el.data?.length || 0}`);
          if (el.data && el.data.length > 0) {
            console.log(`   - First 5 cells:`, el.data.slice(0, 5));
          }
        }
      });
      
      // Create submission data
      const submissionData = {
        schoolId: currentUser.schoolId!,
        templateId: template.id,
        templateName: template.name,
        instructorId: currentUser.id,
        instructorName: `${currentUser.firstName} ${currentUser.lastName}`,
        classId: selectedClass.classId,
        className: selectedClass.className,
        grade: selectedClass.grade,
        gradeLevel: typeof selectedClass.grade === 'number' ? selectedClass.grade : parseInt(selectedClass.grade) || 0,
        subject: selectedSubject,
        academicYear: new Date().getFullYear().toString(),
        templateElements: serializedElements, // Include the filled template
        studentCount: students.length,
        status: 'submitted' as const,
      } as const;
      
      // Check for existing submission to UPDATE instead of creating duplicates
      const submissionsRef = collection(db, 'gradeSubmissions');
      const existingQuery = query(
        submissionsRef,
        where('schoolId', '==', currentUser.schoolId!),
        where('templateId', '==', template.id),
        where('instructorId', '==', currentUser.id),
        where('classId', '==', selectedClass.classId),
        where('subject', '==', selectedSubject)
      );
      const existingSnap = await getDocs(existingQuery);

      let submissionId: string | null = null;
      if (!existingSnap.empty) {
        // Check all existing submissions to find the most recent one
        const existingSubmissions = existingSnap.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        // Sort by submittedAt (most recent first)
        existingSubmissions.sort((a: any, b: any) => {
          const aTime = a.submittedAt?.toMillis() || 0;
          const bTime = b.submittedAt?.toMillis() || 0;
          return bTime - aTime;
        });
        
        const mostRecent = existingSubmissions[0];
        console.log('📋 Most recent submission:', {
          id: mostRecent.id,
          status: mostRecent.status,
          submittedAt: mostRecent.submittedAt?.toDate?.()?.toISOString(),
        });
        
        // CRITICAL FIX: Different behavior based on status
        if (mostRecent.status === 'published' || mostRecent.status === 'confirmed') {
          // Published/confirmed submissions cannot be modified
          // Create a NEW submission instead
          console.log('🔄 Published submission exists - creating NEW submission');
          console.log('   Previous status:', mostRecent.status);
          console.log('   Will create new submission with status: submitted');
          toast('📝 Updating published grades. Admin will need to re-approve.', { icon: '🔄', duration: 5000 });
          
          // Leave submissionId as null to create a new one below
          submissionId = null;
        } else if (mostRecent.status === 'submitted' || mostRecent.status === 'draft') {
          // For draft or submitted (not yet published), we can safely update
          submissionId = mostRecent.id;
          const existingRef = doc(db, 'gradeSubmissions', submissionId);
          const updateData = {
            templateElements: serializedElements,
            studentCount: students.length,
            templateName: template.name,
            className: selectedClass.className,
            grade: selectedClass.grade,
            gradeLevel: typeof selectedClass.grade === 'number' ? selectedClass.grade : parseInt(selectedClass.grade) || 0,
            status: 'submitted',
            updatedAt: serverTimestamp(),
          };
          console.log('📝 Update data being sent:', updateData);
          await updateDoc(existingRef, updateData);
          console.log('🔁 Updated existing draft/submitted submission:', submissionId);
          toast('🔄 Updated existing submission with latest grades', { icon: '🔄' });
        }
      }
      
      if (!submissionId) {
        // Create new submission
        const newDocRef = await addDoc(submissionsRef, {
          ...submissionData,
          submittedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        submissionId = newDocRef.id;
        console.log('✅ Submission created with ID:', submissionId);
      }
      
      // Update state to reflect the submission exists now
      setExistingSubmissionId(submissionId);
      
      // Update the template assignment to link to this submission and mark as submitted
      if (templateAssignmentId && submissionId) {
        const assignmentRef = doc(db, 'templateAssignments', templateAssignmentId);
        await updateDoc(assignmentRef, {
          submissionId,
          submissionStatus: 'submitted',
          submittedAt: serverTimestamp(),
        });
      }
      
      toast.success('✅ Grades submitted to admin successfully!', {
        duration: 4000,
        icon: '🎉'
      });
      setSubmissionStatus('Submitted - Awaiting Admin Review');
    } catch (error) {
      console.error('❌ Error submitting grades:', error);
      toast.error('Failed to submit grades. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };


  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-gray-600">Loading gradebook...</div>
        </div>
      </Card>
    );
  }

  if (classes.length === 0) {
    return (
      <Card className="p-6">
        <div className="text-center py-12">
          <p className="text-gray-600">No classes assigned to you yet.</p>
          <p className="text-gray-500 text-sm mt-2">Contact your admin to get assigned to classes.</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Diagnostic Tool */}
      <TemplateAssignmentDiagnostic currentUser={currentUser} />
      
      {/* Header with Selection */}
      <Card className="p-6">
        <h2 className="text-2xl font-bold mb-6">Gradebook - Template-Based Entry</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* Class Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Class
            </label>
            <select
              value={selectedClass?.id || ''}
              onChange={(e) => {
                const cls = classes.find(c => c.id === e.target.value);
                setSelectedClass(cls || null);
                setSelectedSubject('');
                setTemplate(null);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {classes.map(cls => (
                <option key={cls.id} value={cls.id}>
                  {cls.className} (Grade {cls.grade})
                </option>
              ))}
            </select>
          </div>

          {/* Subject Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Subject
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => {
                const newSubject = e.target.value;
                console.log('🎯 Subject selected in gradebook:', newSubject);
                setSelectedSubject(newSubject);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={!selectedClass}
            >
              <option value="">-- Select Subject --</option>
              {selectedClass?.subjects.map((subject, idx) => {
                const subjectName = typeof subject === 'string' ? subject : subject.subjectName;
                console.log('📚 Available subject option:', subjectName);
                return (
                  <option key={idx} value={subjectName}>
                    {subjectName}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* Loading Indicator */}
        {loadingTemplate && selectedSubject && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <div>
                <p className="text-gray-700 font-medium">Loading template...</p>
                <p className="text-sm text-gray-500">Fetching {selectedSubject} grading template</p>
              </div>
            </div>
          </div>
        )}
        
        {/* Template Info */}
        {template && !loadingTemplate && (
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <div>
                  <h3 className="font-bold text-green-900 text-lg">✅ {template.name}</h3>
                  <p className="text-sm text-green-700 mt-0.5">
                    Template loaded • {selectedClass?.className} • {selectedSubject}
                  </p>
                </div>
              </div>
              {submissionStatus && (
                <span className={`px-4 py-2 rounded-full text-sm font-semibold shadow-sm ${
                  submissionStatus.startsWith('Rejected')
                    ? 'bg-red-100 text-red-800 border border-red-300'
                    : submissionStatus === 'Pending Admin Review'
                    ? 'bg-yellow-100 text-yellow-800 border border-yellow-300'
                    : 'bg-green-100 text-green-800 border border-green-300'
                }`}>
                  {submissionStatus.startsWith('Rejected') ? '❌' : submissionStatus === 'Pending Admin Review' ? '⏳' : '✓'} {submissionStatus}
                </span>
              )}
            </div>
          </div>
        )}
      </Card>

      {/* Rejection Notice - Show if submission was rejected */}
      {selectedSubject && template && submissionStatus.startsWith('Rejected') && (
        <Card className="p-4 bg-gradient-to-r from-red-50 to-pink-50 border-2 border-red-400 shadow-lg">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <svg className="w-12 h-12 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-red-900 mb-2">❌ Submission Rejected by Admin</h3>
              <div className="bg-white border border-red-200 rounded-lg p-4 mb-3">
                <p className="text-sm font-medium text-red-800 mb-1">Reason for Rejection:</p>
                <p className="text-sm text-red-900 whitespace-pre-wrap">{submissionStatus.replace('Rejected: ', '')}</p>
              </div>
              <p className="text-sm text-red-700">
                📝 Please review the feedback above, make the necessary corrections, and resubmit your grades.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Save and Submit Buttons - Always visible when template is loaded */}
      {selectedSubject && template && (
        <Card className="p-4 sticky top-0 z-20 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-300 shadow-lg">
          <div className="flex justify-between items-center">
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800">
                {selectedClass?.className} - {selectedSubject}
              </p>
              <p className="text-xs text-gray-600 mt-0.5">
                {students.length} students • {template.elements.length} elements
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={handleSaveGrades}
                disabled={saving}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 font-semibold shadow-md transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? '⏳ Saving...' : '💾 Save Grades'}
              </Button>
              <Button
                onClick={handleSubmitGrades}
                disabled={submitting}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 font-semibold shadow-md transition-all hover:scale-105"
              >
                {submitting 
                  ? `⏳ ${existingSubmissionId ? 'Updating' : 'Submitting'}...`
                  : existingSubmissionId 
                    ? '🔄 Update Submission' 
                    : '📤 Submit to Admin'
                }
              </Button>
            </div>
          </div>
          {submissionStatus && (
            <div className="mt-3 pt-3 border-t border-blue-200">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                submissionStatus === 'Pending approval'
                  ? 'bg-yellow-100 text-yellow-800 border border-yellow-300'
                  : 'bg-green-100 text-green-800 border border-green-300'
              }`}>
                {submissionStatus === 'Pending approval' ? '⏳' : '✓'} {submissionStatus}
              </span>
            </div>
          )}
        </Card>
      )}

      {/* Template View - Exact as designed by admin */}
      {selectedSubject && template && (
        <div>
          <TemplateGradeView
            template={{
              id: template.id,
              name: template.name,
              elements: localElements.length > 0 ? localElements : template.elements
            }}
            students={students}
            gradeData={gradeData}
            onGradeChange={handleGradeChange}
            onElementUpdate={handleElementUpdate}
            readOnly={false}
            designerMode={false}
            gradeLevel={selectedClass?.grade}
            schoolId={currentUser.schoolId}
          />
          
          {/* Submit Button - Only show if there are students */}
          {students.length > 0 && (
            <Card className="p-6 mt-6">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-600">
                    Review all grades before submitting to admin for approval.
                  </p>
                  {submissionStatus && (
                    <p className="text-sm font-medium mt-1 text-blue-600">
                      Status: {submissionStatus}
                    </p>
                  )}
                </div>
                <Button
                  onClick={handleSubmitGrades}
                  disabled={submitting}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 text-lg"
                >
                  {submitting 
                    ? `⏳ ${existingSubmissionId ? 'Updating' : 'Submitting'}...` 
                    : existingSubmissionId 
                      ? '🔄 Update Submission' 
                      : '✓ Submit for Approval'
                  }
                </Button>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* No Template Message - Only show if not loading */}
      {selectedSubject && !template && !loadingTemplate && (
        <Card className="p-6">
          <div className="text-center py-12">
            <div className="mb-4">
              <svg className="w-16 h-16 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No Template Assigned
            </h3>
            <p className="text-gray-600 mb-1">
              No grading template found for <span className="font-semibold">{selectedClass?.className} - {selectedSubject}</span>
            </p>
            <p className="text-gray-500 text-sm mt-3">
              📞 Contact your admin to assign a template for this subject.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
};

export default EnhancedGradebook;
