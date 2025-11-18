import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc,
  addDoc,
  query, 
  where, 
  arrayUnion, 
  arrayRemove,
  serverTimestamp,
  writeBatch,
  Timestamp
} from 'firebase/firestore';
import { db } from '../src/config/firebase';
import { ClassGrade, TeacherClassAssignment, User } from '../types';

/**
 * Get the current academic year in format "2024-2025"
 */
export const getCurrentAcademicYear = (): string => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  
  // Academic year typically starts in August/September
  if (currentMonth >= 7) { // August or later
    return `${currentYear}-${currentYear + 1}`;
  } else {
    return `${currentYear - 1}-${currentYear}`;
  }
};

/**
 * Get or create a class for a specific grade level
 * This ensures that each grade has at least one default class
 */
export const getOrCreateClassForGrade = async (
  gradeLevel: number,
  schoolId: string,
  section?: string
): Promise<ClassGrade> => {
  const academicYear = getCurrentAcademicYear();
  const className = section ? `Grade ${gradeLevel} ${section}` : `Grade ${gradeLevel}`;
  
  // Try to find existing class
  const classesRef = collection(db, `schools/${schoolId}/classes`);
  const q = query(
    classesRef,
    where('gradeLevel', '==', gradeLevel),
    where('academicYear', '==', academicYear),
    where('section', '==', section || null)
  );
  
  const snapshot = await getDocs(q);
  
  if (!snapshot.empty) {
    const classDoc = snapshot.docs[0];
    return { id: classDoc.id, ...classDoc.data() } as ClassGrade;
  }
  
  // Create new class if doesn't exist
  const newClassRef = doc(collection(db, `schools/${schoolId}/classes`));
  const newClass: Omit<ClassGrade, 'id'> = {
    name: className,
    gradeLevel,
    ...(section && { section }), // Only add section field if it has a value
    schoolId,
    academicYear,
    studentIds: [],
    teacherIds: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    createdBy: 'system' // Will be updated when admin creates it explicitly
  };
  
  await setDoc(newClassRef, newClass);
  
  return { id: newClassRef.id, ...newClass } as ClassGrade;
};

/**
 * Assign a student to a class based on their grade level
 */
export const assignStudentToClass = async (
  studentId: string,
  studentName: string,
  gradeLevel: number,
  schoolId: string,
  section?: string
): Promise<void> => {
  // Get or create the class for this grade
  const classGrade = await getOrCreateClassForGrade(gradeLevel, schoolId, section);
  
  // Add student to class's studentIds array
  const classRef = doc(db, `schools/${schoolId}/classes/${classGrade.id}`);
  await updateDoc(classRef, {
    studentIds: arrayUnion(studentId),
    updatedAt: new Date().toISOString()
  });
  
  // Update student document with classId
  const studentRef = doc(db, `schools/${schoolId}/users/${studentId}`);
  await updateDoc(studentRef, {
    classId: classGrade.id,
    className: classGrade.name,
    grade: gradeLevel
  });
  
  console.log(`✅ Student ${studentName} assigned to ${classGrade.name}`);
};

/**
 * Remove a student from their current class
 */
export const removeStudentFromClass = async (
  studentId: string,
  schoolId: string
): Promise<void> => {
  // Get student's current class
  const studentRef = doc(db, `schools/${schoolId}/users/${studentId}`);
  const studentDoc = await getDoc(studentRef);
  
  if (!studentDoc.exists()) {
    throw new Error('Student not found');
  }
  
  const studentData = studentDoc.data() as User;
  const currentClassId = (studentData as any).classId;
  
  if (currentClassId) {
    // Remove student from class
    const classRef = doc(db, `schools/${schoolId}/classes/${currentClassId}`);
    await updateDoc(classRef, {
      studentIds: arrayRemove(studentId),
      updatedAt: new Date().toISOString()
    });
    
    // Remove classId from student
    await updateDoc(studentRef, {
      classId: null,
      className: null
    });
  }
};

/**
 * Create a teacher-class-subject assignment
 */
export const assignTeacherToClass = async (
  teacherId: string,
  teacherName: string,
  classId: string,
  subjects: string[],
  schoolId: string,
  assignedBy: string
): Promise<string> => {
  // Get class details
  const classRef = doc(db, `schools/${schoolId}/classes/${classId}`);
  const classDoc = await getDoc(classRef);
  
  if (!classDoc.exists()) {
    throw new Error('Class not found');
  }
  
  const classData = classDoc.data() as ClassGrade;
  const academicYear = getCurrentAcademicYear();
  
  // Create assignment
  const assignmentRef = doc(collection(db, `schools/${schoolId}/teacherClassAssignments`));
  const assignment: Omit<TeacherClassAssignment, 'id'> = {
    teacherId,
    teacherName,
    classId,
    className: classData.name,
    gradeLevel: classData.gradeLevel,
    subjects,
    schoolId,
    academicYear,
    isActive: true,
    assignedAt: new Date().toISOString(),
    assignedBy,
    createdAt: new Date().toISOString()
  };
  
  await setDoc(assignmentRef, assignment);
  
  // Add teacher to class's teacherIds array
  await updateDoc(classRef, {
    teacherIds: arrayUnion(teacherId),
    updatedAt: new Date().toISOString()
  });
  
  console.log(`✅ Teacher ${teacherName} assigned to ${classData.name} for subjects: ${subjects.join(', ')}`);
  
  return assignmentRef.id;
};

/**
 * Assign teacher to multiple classes with subjects
 * Creates records in teacherClassSubjects collection for real-time sync
 */
export const assignTeacherToMultipleClasses = async (
  teacherId: string,
  teacherName: string,
  classAssignments: Array<{ classId: string; subjects: string[] }>,
  schoolId: string,
  assignedBy: string
): Promise<string[]> => {
  const assignmentIds: string[] = [];
  
  for (const assignment of classAssignments) {
    // First create the legacy assignment
    const assignmentId = await assignTeacherToClass(
      teacherId,
      teacherName,
      assignment.classId,
      assignment.subjects,
      schoolId,
      assignedBy
    );
    assignmentIds.push(assignmentId);
    
    // Get class details for the new structure
    const classRef = doc(db, `schools/${schoolId}/classes/${assignment.classId}`);
    const classDoc = await getDoc(classRef);
    
    if (classDoc.exists()) {
      const classData = classDoc.data() as ClassGrade;
      
      // Create records in teacherClassSubjects (flat collection) for each subject
      // This is what useTeacherAssignments hook expects
      for (const subject of assignment.subjects) {
        const junctionRef = collection(db, 'teacherClassSubjects');
        await addDoc(junctionRef, {
          teacherId,
          teacherName,
          classId: assignment.classId,
          className: classData.name,
          grade: classData.gradeLevel,
          subjectId: `${assignment.classId}-${subject}`,
          subjectName: subject,
          schoolId,
          isActive: true,
          assignedAt: new Date().toISOString(),
          assignedBy,
          createdAt: new Date().toISOString()
        });
      }
      
      console.log(`✅ Created teacherClassSubjects records for ${classData.name}`);
    }
  }
  
  return assignmentIds;
};

/**
 * Remove a teacher from a class
 */
export const removeTeacherFromClass = async (
  assignmentId: string,
  schoolId: string
): Promise<void> => {
  const assignmentRef = doc(db, `schools/${schoolId}/teacherClassAssignments/${assignmentId}`);
  const assignmentDoc = await getDoc(assignmentRef);
  
  if (!assignmentDoc.exists()) {
    throw new Error('Assignment not found');
  }
  
  const assignmentData = assignmentDoc.data() as TeacherClassAssignment;
  
  // Remove teacher from class's teacherIds
  const classRef = doc(db, `schools/${schoolId}/classes/${assignmentData.classId}`);
  await updateDoc(classRef, {
    teacherIds: arrayRemove(assignmentData.teacherId),
    updatedAt: new Date().toISOString()
  });
  
  // Delete assignment
  await deleteDoc(assignmentRef);
  
  console.log(`✅ Teacher removed from ${assignmentData.className}`);
};

/**
 * Get all classes for a school
 */
export const getSchoolClasses = async (schoolId: string): Promise<ClassGrade[]> => {
  const classesRef = collection(db, `schools/${schoolId}/classes`);
  const academicYear = getCurrentAcademicYear();
  const q = query(classesRef, where('academicYear', '==', academicYear));
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as ClassGrade[];
};

/**
 * Get a specific class by ID
 */
export const getClassById = async (classId: string, schoolId: string): Promise<ClassGrade | null> => {
  const classRef = doc(db, `schools/${schoolId}/classes/${classId}`);
  const classDoc = await getDoc(classRef);
  
  if (!classDoc.exists()) {
    return null;
  }
  
  return { id: classDoc.id, ...classDoc.data() } as ClassGrade;
};

/**
 * Get all students in a class
 */
export const getClassStudents = async (classId: string, schoolId: string): Promise<User[]> => {
  const classData = await getClassById(classId, schoolId);
  
  if (!classData || !classData.studentIds || classData.studentIds.length === 0) {
    return [];
  }
  
  // Fetch all students
  const students: User[] = [];
  for (const studentId of classData.studentIds) {
    const studentRef = doc(db, `schools/${schoolId}/users/${studentId}`);
    const studentDoc = await getDoc(studentRef);
    if (studentDoc.exists()) {
      students.push({ id: studentDoc.id, ...studentDoc.data() } as User);
    }
  }
  
  return students;
};

/**
 * Get all teacher assignments for a specific teacher
 */
export const getTeacherAssignments = async (
  teacherId: string,
  schoolId: string
): Promise<TeacherClassAssignment[]> => {
  const assignmentsRef = collection(db, `schools/${schoolId}/teacherClassAssignments`);
  const q = query(
    assignmentsRef,
    where('teacherId', '==', teacherId),
    where('isActive', '==', true)
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as TeacherClassAssignment[];
};

/**
 * Get all teachers assigned to a specific class
 */
export const getClassTeachers = async (
  classId: string,
  schoolId: string
): Promise<TeacherClassAssignment[]> => {
  const assignmentsRef = collection(db, `schools/${schoolId}/teacherClassAssignments`);
  const q = query(
    assignmentsRef,
    where('classId', '==', classId),
    where('isActive', '==', true)
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as TeacherClassAssignment[];
};

/**
 * Update teacher's subjects for a class
 */
export const updateTeacherSubjects = async (
  assignmentId: string,
  newSubjects: string[],
  schoolId: string
): Promise<void> => {
  const assignmentRef = doc(db, `schools/${schoolId}/teacherClassAssignments/${assignmentId}`);
  await updateDoc(assignmentRef, {
    subjects: newSubjects
  });
  
  console.log(`✅ Updated teacher subjects for assignment ${assignmentId}`);
};

/**
 * Get class statistics
 */
export const getClassStatistics = async (classId: string, schoolId: string) => {
  const classData = await getClassById(classId, schoolId);
  const students = await getClassStudents(classId, schoolId);
  const teachers = await getClassTeachers(classId, schoolId);
  
  return {
    className: classData?.name || '',
    gradeLevel: classData?.gradeLevel || 0,
    totalStudents: students.length,
    totalTeachers: teachers.length,
    subjects: [...new Set(teachers.flatMap(t => t.subjects))],
    capacity: classData?.capacity,
    availableSeats: classData?.capacity ? classData.capacity - students.length : undefined
  };
};

/**
 * Transfer student to different class/grade
 */
export const transferStudent = async (
  studentId: string,
  studentName: string,
  newGradeLevel: number,
  schoolId: string,
  newSection?: string
): Promise<void> => {
  // Remove from current class
  await removeStudentFromClass(studentId, schoolId);
  
  // Assign to new class
  await assignStudentToClass(studentId, studentName, newGradeLevel, schoolId, newSection);
  
  console.log(`✅ Student ${studentName} transferred to Grade ${newGradeLevel}${newSection ? ' ' + newSection : ''}`);
};
