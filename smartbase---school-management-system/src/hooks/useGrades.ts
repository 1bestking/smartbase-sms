import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  doc, 
  setDoc,
  updateDoc, 
  deleteDoc,
  Timestamp,
  orderBy,
  addDoc 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useToast } from '../components/ui/Toast';

interface Grade {
  id: string;
  studentId: string;
  studentName: string;
  subject: string;
  grade: string;
  term: string;
  academicYear: string;
  teacherId: string;
  teacherName: string;
  schoolId: string;
  comments?: string;
  createdAt: any;
  updatedAt: any;
}

interface UseGradesOptions {
  schoolId: string;
  studentId?: string;
  teacherId?: string;
  subject?: string;
  term?: string;
  academicYear?: string;
  realtime?: boolean;
}

export const useGrades = (options: UseGradesOptions) => {
  const { schoolId, studentId, teacherId, subject, term, academicYear, realtime = true } = options;
  const [grades, setGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  useEffect(() => {
    if (!realtime) {
      setLoading(false);
      return;
    }

    // Build query
    const gradesRef = collection(db, 'grades');
    let q = query(
      gradesRef,
      where('schoolId', '==', schoolId),
      orderBy('createdAt', 'desc')
    );

    if (studentId) {
      q = query(q, where('studentId', '==', studentId));
    }

    if (teacherId) {
      q = query(q, where('teacherId', '==', teacherId));
    }

    if (subject) {
      q = query(q, where('subject', '==', subject));
    }

    if (term) {
      q = query(q, where('term', '==', term));
    }

    if (academicYear) {
      q = query(q, where('academicYear', '==', academicYear));
    }

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const gradesData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Grade[];
        setGrades(gradesData);
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching grades:', err);
        setError(err.message);
        setLoading(false);
        toast.error('Failed to load grades');
      }
    );

    return () => unsubscribe();
  }, [schoolId, studentId, teacherId, subject, term, academicYear, realtime]);

  const createGrade = async (gradeData: Omit<Grade, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const gradesRef = collection(db, 'grades');
      const newGrade = {
        ...gradeData,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      const docRef = await addDoc(gradesRef, newGrade);
      toast.success('Grade added successfully');
      return { id: docRef.id, ...newGrade };
    } catch (err: any) {
      console.error('Error creating grade:', err);
      toast.error(err.message || 'Failed to add grade');
      throw err;
    }
  };

  const updateGrade = async (gradeId: string, updates: Partial<Grade>) => {
    try {
      const gradeRef = doc(db, 'grades', gradeId);
      await updateDoc(gradeRef, {
        ...updates,
        updatedAt: Timestamp.now(),
      });

      toast.success('Grade updated successfully');
      
      // Optimistic update
      setGrades((prev) =>
        prev.map((grade) =>
          grade.id === gradeId ? { ...grade, ...updates } : grade
        )
      );
    } catch (err: any) {
      console.error('Error updating grade:', err);
      toast.error(err.message || 'Failed to update grade');
      throw err;
    }
  };

  const deleteGrade = async (gradeId: string) => {
    try {
      const gradeRef = doc(db, 'grades', gradeId);
      await deleteDoc(gradeRef);
      
      toast.success('Grade deleted successfully');
      
      // Optimistic update
      setGrades((prev) => prev.filter((grade) => grade.id !== gradeId));
    } catch (err: any) {
      console.error('Error deleting grade:', err);
      toast.error(err.message || 'Failed to delete grade');
      throw err;
    }
  };

  const batchCreateGrades = async (gradesData: Omit<Grade, 'id' | 'createdAt' | 'updatedAt'>[]) => {
    try {
      const promises = gradesData.map(grade => createGrade(grade));
      await Promise.all(promises);
      toast.success(`${gradesData.length} grades added successfully`);
    } catch (err: any) {
      console.error('Error batch creating grades:', err);
      toast.error(err.message || 'Failed to add grades');
      throw err;
    }
  };

  return {
    grades,
    loading,
    error,
    createGrade,
    updateGrade,
    deleteGrade,
    batchCreateGrades,
  };
};

export default useGrades;
