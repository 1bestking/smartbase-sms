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

export interface GradeSubmission {
  id: string;
  schoolId: string;
  classId: string;
  className?: string;
  academicYear: string;
  subject: string;
  templateId: string;
  instructorId: string;
  instructorName?: string;
  status: 'submitted' | 'confirmed' | 'rejected' | 'published';
  submittedData?: any[];
  submittedAt: string;
  updatedAt?: string;
  publishedAt?: string;
  rejectionReason?: string;
}

interface UseGradeSubmissionsOptions {
  schoolId?: string | null;
  classId?: string;
  academicYear?: string;
  status?: 'submitted' | 'confirmed' | 'rejected' | 'published';
  instructorId?: string;
  realtime?: boolean;
}

export const useGradeSubmissions = (options: UseGradeSubmissionsOptions = {}) => {
  const [submissions, setSubmissions] = useState<GradeSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!options.schoolId) {
      setSubmissions([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const submissionsRef = collection(db, 'gradeSubmissions');
    let q = query(submissionsRef, where('schoolId', '==', options.schoolId));

    if (options.classId) {
      q = query(q, where('classId', '==', options.classId));
    }

    if (options.academicYear) {
      q = query(q, where('academicYear', '==', options.academicYear));
    }

    if (options.status) {
      q = query(q, where('status', '==', options.status));
    }

    if (options.instructorId) {
      q = query(q, where('instructorId', '==', options.instructorId));
    }

    q = query(q, orderBy('submittedAt', 'desc'));

    if (options.realtime) {
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const submissionsData = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
            submittedAt:
              doc.data().submittedAt instanceof Timestamp
                ? doc.data().submittedAt.toDate().toISOString()
                : doc.data().submittedAt,
            updatedAt:
              doc.data().updatedAt instanceof Timestamp
                ? doc.data().updatedAt.toDate().toISOString()
                : doc.data().updatedAt,
          })) as GradeSubmission[];
          setSubmissions(submissionsData);
          setLoading(false);
        },
        (err) => {
          console.error('Error fetching grade submissions:', err);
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
          
          const submissionsData = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
            submittedAt:
              doc.data().submittedAt instanceof Timestamp
                ? doc.data().submittedAt.toDate().toISOString()
                : doc.data().submittedAt,
            updatedAt:
              doc.data().updatedAt instanceof Timestamp
                ? doc.data().updatedAt.toDate().toISOString()
                : doc.data().updatedAt,
          })) as GradeSubmission[];
          setSubmissions(submissionsData);
          setLoading(false);
        })
        .catch((err) => {
          if (!isMounted) return;
          
          console.error('Error fetching grade submissions:', err);
          setError(err as Error);
          setLoading(false);
        });

      return () => {
        isMounted = false;
      };
    }
  }, [
    options.schoolId,
    options.classId,
    options.academicYear,
    options.status,
    options.instructorId,
    options.realtime,
  ]);

  const createSubmission = async (
    submissionData: Omit<GradeSubmission, 'id' | 'submittedAt' | 'updatedAt'>
  ): Promise<string> => {
    try {
      const submissionsRef = collection(db, 'gradeSubmissions');
      const docRef = await addDoc(submissionsRef, {
        ...submissionData,
        submittedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return docRef.id;
    } catch (err) {
      console.error('Error creating grade submission:', err);
      throw err;
    }
  };

  const updateSubmission = async (
    submissionId: string,
    updates: Partial<GradeSubmission>
  ): Promise<void> => {
    try {
      const submissionRef = doc(db, 'gradeSubmissions', submissionId);
      await updateDoc(submissionRef, {
        ...updates,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error('Error updating grade submission:', err);
      throw err;
    }
  };

  const confirmSubmission = async (submissionId: string): Promise<void> => {
    return updateSubmission(submissionId, { status: 'confirmed' });
  };

  const rejectSubmission = async (
    submissionId: string,
    reason: string
  ): Promise<void> => {
    return updateSubmission(submissionId, {
      status: 'rejected',
      rejectionReason: reason,
    });
  };

  const deleteSubmission = async (submissionId: string): Promise<void> => {
    try {
      const submissionRef = doc(db, 'gradeSubmissions', submissionId);
      await deleteDoc(submissionRef);
    } catch (err) {
      console.error('Error deleting grade submission:', err);
      throw err;
    }
  };

  return {
    submissions,
    loading,
    error,
    createSubmission,
    updateSubmission,
    confirmSubmission,
    rejectSubmission,
    deleteSubmission,
  };
};
