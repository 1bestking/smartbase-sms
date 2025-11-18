import { useState, useEffect } from 'react';
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../src/config/firebase';

export interface TemplateAssignment {
  id: string;
  schoolId: string;
  templateId: string;
  templateName?: string;
  templateType?: 'student' | 'master';
  templateElements?: any[]; // Canvas elements from the template
  elements?: any[]; // Alias for templateElements for gradebook compatibility
  instructorId: string;
  instructorName?: string;
  classId: string;
  className?: string;
  grade?: string | number; // Grade level for filtering in gradebook (can be string or number)
  academicYear: string;
  subject?: string;
  status: 'assigned' | 'in-progress' | 'completed';
  assignedBy: string;
  assignedByName?: string;
  assignedAt: string;
  updatedAt?: string;
  notes?: string;
}

interface UseTemplateAssignmentsOptions {
  schoolId?: string | null;
  templateId?: string;
  instructorId?: string;
  classId?: string;
  grade?: string;
  academicYear?: string;
  status?: 'assigned' | 'in-progress' | 'completed';
  realtime?: boolean;
}

export const useTemplateAssignments = (
  options: UseTemplateAssignmentsOptions = {}
) => {
  const [assignments, setAssignments] = useState<TemplateAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!options.schoolId) {
      setAssignments([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const assignmentsRef = collection(db, 'templateAssignments');
    let q = query(assignmentsRef, where('schoolId', '==', options.schoolId));

    if (options.templateId) {
      q = query(q, where('templateId', '==', options.templateId));
    }

    if (options.instructorId) {
      q = query(q, where('instructorId', '==', options.instructorId));
    }

    if (options.classId) {
      q = query(q, where('classId', '==', options.classId));
    }

    if (options.grade) {
      q = query(q, where('grade', '==', options.grade));
    }

    if (options.academicYear) {
      q = query(q, where('academicYear', '==', options.academicYear));
    }

    if (options.status) {
      q = query(q, where('status', '==', options.status));
    }

    q = query(q, orderBy('assignedAt', 'desc'));

    if (options.realtime) {
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const assignmentsData = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
            assignedAt:
              doc.data().assignedAt instanceof Timestamp
                ? doc.data().assignedAt.toDate().toISOString()
                : doc.data().assignedAt,
            updatedAt:
              doc.data().updatedAt instanceof Timestamp
                ? doc.data().updatedAt.toDate().toISOString()
                : doc.data().updatedAt,
          })) as TemplateAssignment[];
          setAssignments(assignmentsData);
          setLoading(false);
        },
        (err) => {
          console.error('Error fetching template assignments:', err);
          setError(err as Error);
          setLoading(false);
        }
      );

      return () => {
        unsubscribe();
      };
    } else {
      let isMounted = true;

      getDocs(q)
        .then((snapshot) => {
          if (!isMounted) return;

          const assignmentsData = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
            assignedAt:
              doc.data().assignedAt instanceof Timestamp
                ? doc.data().assignedAt.toDate().toISOString()
                : doc.data().assignedAt,
            updatedAt:
              doc.data().updatedAt instanceof Timestamp
                ? doc.data().updatedAt.toDate().toISOString()
                : doc.data().updatedAt,
          })) as TemplateAssignment[];
          setAssignments(assignmentsData);
          setLoading(false);
        })
        .catch((err) => {
          if (!isMounted) return;

          console.error('Error fetching template assignments:', err);
          setError(err as Error);
          setLoading(false);
        });

      return () => {
        isMounted = false;
      };
    }
  }, [
    options.schoolId,
    options.templateId,
    options.instructorId,
    options.classId,
    options.grade,
    options.academicYear,
    options.status,
    options.realtime,
  ]);

  const createAssignment = async (
    assignmentData: Omit<TemplateAssignment, 'id' | 'assignedAt' | 'updatedAt'>
  ): Promise<string> => {
    try {
      const assignmentsRef = collection(db, 'templateAssignments');
      const docRef = await addDoc(assignmentsRef, {
        ...assignmentData,
        assignedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return docRef.id;
    } catch (err) {
      console.error('Error creating template assignment:', err);
      throw err;
    }
  };

  const updateAssignment = async (
    assignmentId: string,
    updates: Partial<TemplateAssignment>
  ): Promise<void> => {
    try {
      const assignmentRef = doc(db, 'templateAssignments', assignmentId);
      await updateDoc(assignmentRef, {
        ...updates,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error('Error updating template assignment:', err);
      throw err;
    }
  };

  const deleteAssignment = async (assignmentId: string): Promise<void> => {
    try {
      const assignmentRef = doc(db, 'templateAssignments', assignmentId);
      await deleteDoc(assignmentRef);
    } catch (err) {
      console.error('Error deleting template assignment:', err);
      throw err;
    }
  };

  const markAsInProgress = async (assignmentId: string): Promise<void> => {
    return updateAssignment(assignmentId, { status: 'in-progress' });
  };

  const markAsCompleted = async (assignmentId: string): Promise<void> => {
    return updateAssignment(assignmentId, { status: 'completed' });
  };

  return {
    assignments,
    loading,
    error,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    markAsInProgress,
    markAsCompleted,
  };
};
