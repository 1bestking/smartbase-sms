import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot,
  orderBy 
} from 'firebase/firestore';
import { db } from '../src/config/firebase';
import { ClassGrade, TeacherClassAssignment } from '../types';
import {
  getSchoolClasses,
  getClassById,
  getClassStudents,
  getClassTeachers,
  getTeacherAssignments,
  getClassStatistics,
  getCurrentAcademicYear
} from '../services/classManagement';

/**
 * Hook to get all classes for a school with real-time updates
 */
export const useSchoolClasses = (schoolId: string | undefined) => {
  const [classes, setClasses] = useState<ClassGrade[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!schoolId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const academicYear = getCurrentAcademicYear();
    const classesRef = collection(db, `schools/${schoolId}/classes`);
    const q = query(
      classesRef, 
      where('academicYear', '==', academicYear),
      orderBy('gradeLevel', 'asc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const classList = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as ClassGrade[];
        
        setClasses(classList);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('Error fetching classes:', err);
        setError(err as Error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [schoolId]);

  return { classes, loading, error };
};

/**
 * Hook to get a specific class with real-time updates
 */
export const useClass = (classId: string | undefined, schoolId: string | undefined) => {
  const [classData, setClassData] = useState<ClassGrade | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!classId || !schoolId) {
      setLoading(false);
      return;
    }

    const fetchClass = async () => {
      try {
        setLoading(true);
        const data = await getClassById(classId, schoolId);
        setClassData(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching class:', err);
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchClass();
  }, [classId, schoolId]);

  return { classData, loading, error };
};

/**
 * Hook to get teacher assignments with real-time updates
 */
export const useTeacherAssignments = (teacherId: string | undefined, schoolId: string | undefined) => {
  const [assignments, setAssignments] = useState<TeacherClassAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!teacherId || !schoolId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const assignmentsRef = collection(db, `schools/${schoolId}/teacherClassAssignments`);
    const q = query(
      assignmentsRef,
      where('teacherId', '==', teacherId),
      where('isActive', '==', true),
      orderBy('gradeLevel', 'asc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const assignmentList = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as TeacherClassAssignment[];
        
        setAssignments(assignmentList);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('Error fetching teacher assignments:', err);
        setError(err as Error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [teacherId, schoolId]);

  return { assignments, loading, error };
};

/**
 * Hook to get class teachers with real-time updates
 */
export const useClassTeachers = (classId: string | undefined, schoolId: string | undefined) => {
  const [teachers, setTeachers] = useState<TeacherClassAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!classId || !schoolId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const assignmentsRef = collection(db, `schools/${schoolId}/teacherClassAssignments`);
    const q = query(
      assignmentsRef,
      where('classId', '==', classId),
      where('isActive', '==', true)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const teacherList = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as TeacherClassAssignment[];
        
        setTeachers(teacherList);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('Error fetching class teachers:', err);
        setError(err as Error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [classId, schoolId]);

  return { teachers, loading, error };
};

/**
 * Hook to get class statistics
 */
export const useClassStatistics = (classId: string | undefined, schoolId: string | undefined) => {
  const [statistics, setStatistics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!classId || !schoolId) {
      setLoading(false);
      return;
    }

    const fetchStatistics = async () => {
      try {
        setLoading(true);
        const stats = await getClassStatistics(classId, schoolId);
        setStatistics(stats);
        setError(null);
      } catch (err) {
        console.error('Error fetching class statistics:', err);
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchStatistics();
  }, [classId, schoolId]);

  return { statistics, loading, error };
};

/**
 * Hook to get available grades/classes for selection
 */
export const useAvailableGrades = (schoolId: string | undefined) => {
  const { classes, loading } = useSchoolClasses(schoolId);
  
  const availableGrades = Array.from(new Set(classes.map(c => c.gradeLevel))).sort((a, b) => a - b);
  
  return { availableGrades, loading };
};
