import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  setDoc,
  updateDoc, 
  query, 
  where,
  arrayUnion,
  Timestamp 
} from 'firebase/firestore';
import { db } from '../src/config/firebase';
import { 
  ClassAssignment, 
  SubjectAssignment,
  MasterGradeSheetTemplate,
  TeacherClassSubject 
} from '../types/academics';

/**
 * Get current academic year (e.g., "2024-2025")
 */
export const getCurrentAcademicYear = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  
  // Academic year starts in August (month 7)
  if (month >= 7) {
    return `${year}-${year + 1}`;
  } else {
    return `${year - 1}-${year}`;
  }
};

/**
 * Assign classes and subjects to a teacher
 * 
 * @param teacherId - Teacher's user ID
 * @param teacherName - Teacher's full name
 * @param schoolId - School ID
 * @param assignments - Array of class-subject assignments
 * @param assignedBy - Admin user ID
 */
export const assignTeacherToClasses = async (
  teacherId: string,
  teacherName: string,
  schoolId: string,
  assignments: ClassAssignment[],
  assignedBy: string
): Promise<void> => {
  try {
    const academicYear = getCurrentAcademicYear();
    
    // Extract quick reference arrays
    const gradesAssigned = [...new Set(assignments.map(a => a.grade))];
    const subjects = [...new Set(
      assignments.flatMap(a => a.subjects.map(s => s.subjectName))
    )];
    
    // 1. Update teacher document
    await updateDoc(doc(db, 'users', teacherId), {
      assignedClasses: assignments,
      gradesAssigned: gradesAssigned,
      subjects: subjects,
      updatedAt: new Date().toISOString()
    });
    
    // 2. Create junction table records
    for (const classAssignment of assignments) {
      for (const subject of classAssignment.subjects) {
        if (subject.isActive) {
          await addDoc(collection(db, 'teacherClassSubjects'), {
            schoolId,
            teacherId,
            teacherName,
            classId: classAssignment.classId,
            className: classAssignment.className,
            grade: classAssignment.grade,
            subjectId: subject.subjectId,
            subjectName: subject.subjectName,
            academicYear,
            isActive: true,
            assignedAt: new Date().toISOString(),
            assignedBy
          } as Omit<TeacherClassSubject, 'id'>);
        }
      }
      
      // 3. Update class document to include teacher
      const classRef = doc(db, `schools/${schoolId}/classes`, classAssignment.classId);
      const classDoc = await getDoc(classRef);
      
      if (classDoc.exists()) {
        await updateDoc(classRef, {
          teacherIds: arrayUnion(teacherId),
          updatedAt: new Date().toISOString()
        });
      } else {
        // Create class if it doesn't exist
        await setDoc(classRef, {
          id: classAssignment.classId,
          schoolId,
          name: classAssignment.className,
          gradeLevel: classAssignment.grade,
          academicYear,
          teacherIds: [teacherId],
          studentIds: [],
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      }
    }
    
    console.log(`✅ Successfully assigned teacher ${teacherName} to classes and subjects`);
  } catch (error) {
    console.error('Error assigning teacher to classes:', error);
    throw error;
  }
};

/**
 * Get teacher's assigned classes and subjects
 * 
 * @param teacherId - Teacher's user ID
 * @returns Array of class assignments
 */
export const getTeacherAssignments = async (
  teacherId: string
): Promise<ClassAssignment[]> => {
  try {
    const teacherRef = doc(db, 'users', teacherId);
    const teacherDoc = await getDoc(teacherRef);
    
    if (!teacherDoc.exists()) {
      throw new Error('Teacher not found');
    }
    
    const teacherData = teacherDoc.data();
    return teacherData.assignedClasses || [];
  } catch (error) {
    console.error('Error getting teacher assignments:', error);
    throw error;
  }
};

/**
 * Assign Master Grade Sheet template to teacher for specific class and subject
 * 
 * @param templateData - Template assignment data
 * @returns Created template ID
 */
export const assignMasterGradeSheetTemplate = async (
  templateData: {
    schoolId: string;
    templateName: string;
    elements: any[];
    assignedTeacherId: string;
    teacherName: string;
    classId: string;
    className: string;
    grade: number;
    subjectId: string;
    subjectName: string;
    assignedBy: string;
  }
): Promise<string> => {
  try {
    const academicYear = getCurrentAcademicYear();
    
    const templateDoc = await addDoc(collection(db, 'masterGradeSheetTemplates'), {
      schoolId: templateData.schoolId,
      name: templateData.templateName || `Master Grade Sheet - ${templateData.className} ${templateData.subjectName}`,
      type: 'master',
      elements: templateData.elements,
      assignedTeacherId: templateData.assignedTeacherId,
      teacherName: templateData.teacherName,
      classId: templateData.classId,
      className: templateData.className,
      grade: templateData.grade,
      subjectId: templateData.subjectId,
      subjectName: templateData.subjectName,
      academicYear,
      status: 'assigned',
      assignedAt: new Date().toISOString(),
      assignedBy: templateData.assignedBy,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    } as Omit<MasterGradeSheetTemplate, 'id'>);
    
    console.log(`✅ Assigned Master Grade Sheet template to ${templateData.teacherName} for ${templateData.className} - ${templateData.subjectName}`);
    
    return templateDoc.id;
  } catch (error) {
    console.error('Error assigning template:', error);
    throw error;
  }
};

/**
 * Get Master Grade Sheet templates assigned to a teacher
 * 
 * @param schoolId - School ID
 * @param teacherId - Teacher's user ID
 * @returns Array of assigned templates
 */
export const getTeacherAssignedTemplates = async (
  schoolId: string,
  teacherId: string
): Promise<MasterGradeSheetTemplate[]> => {
  try {
    const templatesQuery = query(
      collection(db, 'masterGradeSheetTemplates'),
      where('schoolId', '==', schoolId),
      where('assignedTeacherId', '==', teacherId),
      where('isActive', '==', true)
    );
    
    const snapshot = await getDocs(templatesQuery);
    const templates: MasterGradeSheetTemplate[] = [];
    
    snapshot.forEach(doc => {
      templates.push({ id: doc.id, ...doc.data() } as MasterGradeSheetTemplate);
    });
    
    return templates;
  } catch (error) {
    console.error('Error getting teacher templates:', error);
    throw error;
  }
};

/**
 * Auto-link student to teachers when student is created/assigned to a class
 * 
 * @param studentId - Student's user ID
 * @param schoolId - School ID
 * @param classId - Class ID (e.g., "grade-7")
 * @param grade - Grade number
 */
export const autoLinkStudentToTeachers = async (
  studentId: string,
  schoolId: string,
  classId: string,
  grade: number
): Promise<void> => {
  try {
    // Find teachers assigned to this class
    const teachersQuery = query(
      collection(db, 'teacherClassSubjects'),
      where('schoolId', '==', schoolId),
      where('classId', '==', classId),
      where('isActive', '==', true)
    );
    
    const snapshot = await getDocs(teachersQuery);
    
    if (snapshot.empty) {
      console.warn(`No teachers found for class ${classId}`);
      return;
    }
    
    // Get primary teacher (first one or the one teaching most subjects)
    const teachers = new Map<string, number>();
    snapshot.forEach(doc => {
      const data = doc.data();
      const count = teachers.get(data.teacherId) || 0;
      teachers.set(data.teacherId, count + 1);
    });
    
    // Find teacher with most subjects in this class
    let primaryTeacherId = '';
    let maxSubjects = 0;
    for (const [teacherId, count] of teachers.entries()) {
      if (count > maxSubjects) {
        maxSubjects = count;
        primaryTeacherId = teacherId;
      }
    }
    
    // Validate inputs before updating
    if (!studentId || typeof studentId !== 'string') {
      throw new Error(`Invalid studentId: ${studentId}`);
    }
    if (!primaryTeacherId) {
      console.warn(`No primary teacher found for class ${classId}`);
      return;
    }
    
    // Update student document with assigned teacher
    // Users are stored at root level in 'users' collection
    await updateDoc(doc(db, 'users', studentId), {
      assignedTeacherId: primaryTeacherId,
      grade: grade,
      classId: classId,
      updatedAt: new Date().toISOString()
    });
    
    console.log(`✅ Auto-linked student ${studentId} to teacher ${primaryTeacherId} in class ${classId}`);
  } catch (error) {
    console.error('Error auto-linking student:', error);
    throw error;
  }
};

/**
 * Get all students in a class
 * 
 * @param schoolId - School ID
 * @param classId - Class ID
 * @returns Array of students
 */
export const getStudentsInClass = async (
  schoolId: string,
  classId: string
): Promise<any[]> => {
  try {
    const studentsQuery = query(
      collection(db, 'users'),
      where('schoolId', '==', schoolId),
      where('role', '==', 'student'),
      where('classId', '==', classId)
    );
    
    const snapshot = await getDocs(studentsQuery);
    const students: any[] = [];
    
    snapshot.forEach(doc => {
      students.push({ id: doc.id, ...doc.data() });
    });
    
    return students;
  } catch (error) {
    console.error('Error getting students:', error);
    throw error;
  }
};

/**
 * Submit grade sheet from teacher
 * 
 * @param submissionData - Grade sheet submission data
 * @returns Submission ID
 */
export const submitGradeSheet = async (
  submissionData: {
    schoolId: string;
    templateId: string;
    teacherId: string;
    teacherName: string;
    classId: string;
    className: string;
    grade: number;
    subjectId: string;
    subjectName: string;
    studentGrades: any[];
  }
): Promise<string> => {
  try {
    const academicYear = getCurrentAcademicYear();
    
    const submissionDoc = await addDoc(collection(db, 'gradeSheetSubmissions'), {
      ...submissionData,
      academicYear,
      status: 'submitted',
      submittedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    
    // Update template status
    await updateDoc(doc(db, 'masterGradeSheetTemplates', submissionData.templateId), {
      status: 'submitted',
      updatedAt: new Date().toISOString()
    });
    
    console.log(`✅ Teacher ${submissionData.teacherName} submitted grades for ${submissionData.className} - ${submissionData.subjectName}`);
    
    return submissionDoc.id;
  } catch (error) {
    console.error('Error submitting grade sheet:', error);
    throw error;
  }
};
