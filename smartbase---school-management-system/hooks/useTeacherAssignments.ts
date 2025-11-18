import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot,
  doc,
  getDoc
} from 'firebase/firestore';
import { db } from '../src/config/firebase';
import { ClassAssignment, TeacherClassSubject } from '../types/academics';

interface TeacherAssignmentData {
  assignedClasses: ClassAssignment[];
  gradesAssigned: number[];
  subjects: string[];
  classSubjectMappings: TeacherClassSubject[];
}

/**
 * Hook to fetch teacher's class and subject assignments from Firebase
 * @param teacherId - The teacher's user ID
 * @param schoolId - The school ID
 * @returns Teacher assignment data with loading and error states
 */
export const useTeacherAssignments = (teacherId: string | undefined, schoolId: string | undefined) => {
  const [assignmentData, setAssignmentData] = useState<TeacherAssignmentData>({
    assignedClasses: [],
    gradesAssigned: [],
    subjects: [],
    classSubjectMappings: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!teacherId || !schoolId) {
      console.log('⚠️ useTeacherAssignments: Missing teacherId or schoolId', { teacherId, schoolId });
      setLoading(false);
      return;
    }

    console.log('🔍 useTeacherAssignments: Starting fetch', { teacherId, schoolId });
    setLoading(true);

    // Set up real-time listener for teacher-class-subject junction table
    const junctionRef = collection(db, 'teacherClassSubjects');
    const junctionQuery = query(
      junctionRef,
      where('schoolId', '==', schoolId),
      where('teacherId', '==', teacherId),
      where('isActive', '==', true)
    );

    // Also set up real-time listener for user document (for assignedClasses fallback)
    const userRef = doc(db, 'users', teacherId);
    let cachedUserData: any = null;
    
    const unsubscribeUser = onSnapshot(
      userRef,
      (userSnapshot) => {
        if (userSnapshot.exists()) {
          cachedUserData = userSnapshot.data();
          console.log('👤 User data updated:', cachedUserData);
        }
      },
      (err) => {
        console.error('❌ Error listening to user document:', err);
      }
    );

    const unsubscribe = onSnapshot(
      junctionQuery,
      async (snapshot) => {
        try {
          console.log(`📊 teacherClassSubjects found: ${snapshot.docs.length} records`);
          
          const mappings = snapshot.docs.map(doc => {
            const data = doc.data();
            console.log('📝 Junction record:', data);
            return {
              id: doc.id,
              ...data
            };
          }) as TeacherClassSubject[];

          // Use cached user data from real-time listener
          const userData = cachedUserData;
          
          console.log('👤 User data:', userData);
          console.log('📚 User assignedClasses:', userData?.assignedClasses);

          // Build ClassAssignment array from junction table
          const classMap = new Map<string, ClassAssignment>();
          
          mappings.forEach(mapping => {
            if (!classMap.has(mapping.classId)) {
              classMap.set(mapping.classId, {
                classId: mapping.classId,
                className: mapping.className,
                grade: mapping.grade,
                subjects: []
              });
            }
            
            const classAssignment = classMap.get(mapping.classId)!;
            classAssignment.subjects.push({
              subjectId: mapping.subjectId,
              subjectName: mapping.subjectName,
              isActive: mapping.isActive
            });
          });

          let assignedClasses = Array.from(classMap.values());
          
          // FALLBACK: If no data from junction table, try to get from user's assignedClasses field
          if (assignedClasses.length === 0 && userData?.assignedClasses) {
            console.log('⚠️ No junction table data, using user.assignedClasses fallback');
            assignedClasses = userData.assignedClasses.map((cls: any) => ({
              classId: cls.classId || cls.id,
              className: cls.className || cls.name,
              grade: cls.grade,
              subjects: cls.subjects || []
            }));
          }
          
          console.log(`✅ Final assignedClasses count: ${assignedClasses.length}`);
          console.log('📋 Assigned classes:', assignedClasses);

          // Extract unique grades and subjects
          const gradesSet = new Set<number>();
          const subjectsSet = new Set<string>();
          
          if (mappings.length > 0) {
            mappings.forEach(mapping => {
              gradesSet.add(mapping.grade);
              subjectsSet.add(mapping.subjectName);
            });
          } else if (assignedClasses.length > 0) {
            // Extract from assignedClasses fallback
            assignedClasses.forEach(cls => {
              gradesSet.add(cls.grade);
              cls.subjects?.forEach((subj: any) => {
                subjectsSet.add(subj.subjectName || subj.name);
              });
            });
          }

          const gradesAssigned = Array.from(gradesSet).sort((a, b) => a - b);
          const subjects = Array.from(subjectsSet).sort();
          
          console.log('📊 Summary:', {
            assignedClasses: assignedClasses.length,
            gradesAssigned,
            subjects,
            mappingsCount: mappings.length
          });

          setAssignmentData({
            assignedClasses,
            gradesAssigned,
            subjects,
            classSubjectMappings: mappings
          });
          
          setError(null);
        } catch (err) {
          console.error('❌ Error processing teacher assignments:', err);
          setError(err as Error);
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        console.error('❌ Error fetching teacher assignments:', err);
        setError(err as Error);
        setLoading(false);
      }
    );

    return () => {
      unsubscribe();
      unsubscribeUser();
    };
  }, [teacherId, schoolId]);

  return { ...assignmentData, loading, error };
};

/**
 * Hook to get classes assigned to a teacher with real-time updates
 */
export const useTeacherClasses = (teacherId: string | undefined, schoolId: string | undefined) => {
  const { assignedClasses, loading, error } = useTeacherAssignments(teacherId, schoolId);
  return { classes: assignedClasses, loading, error };
};

/**
 * Hook to get subjects assigned to a teacher with real-time updates
 */
export const useTeacherSubjects = (teacherId: string | undefined, schoolId: string | undefined) => {
  const { subjects, loading, error } = useTeacherAssignments(teacherId, schoolId);
  return { subjects, loading, error };
};

/**
 * Hook to get students in teacher's assigned classes
 */
export const useTeacherStudents = (teacherId: string | undefined, schoolId: string | undefined) => {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { gradesAssigned } = useTeacherAssignments(teacherId, schoolId);

  useEffect(() => {
    if (!schoolId || !gradesAssigned || gradesAssigned.length === 0) {
      setLoading(false);
      setStudents([]);
      return;
    }

    setLoading(true);

    // Query students in assigned grades
    const studentsRef = collection(db, 'users');
    const studentsQuery = query(
      studentsRef,
      where('schoolId', '==', schoolId),
      where('role', '==', 'student'),
      where('grade', 'in', gradesAssigned)
    );

    console.log('📡 Setting up REAL-TIME student listener for grades:', gradesAssigned);
    
    const unsubscribe = onSnapshot(
      studentsQuery,
      (snapshot) => {
        const studentList = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        console.log(`👨‍🏫 REAL-TIME UPDATE: Found ${studentList.length} students in assigned grades`);
        
        // Log breakdown by grade
        const byGrade = gradesAssigned.map(grade => ({
          grade,
          count: studentList.filter((s: any) => s.grade === grade).length
        }));
        console.log('📊 Student count by grade:', byGrade);
        
        setStudents(studentList);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('Error fetching teacher students:', err);
        setError(err as Error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [schoolId, gradesAssigned]);

  return { students, loading, error };
};
