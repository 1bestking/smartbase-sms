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

export interface PublishedGradeSheet {
  id: string;
  schoolId: string;
  studentId: string;
  studentName?: string;
  classId: string;
  className?: string;
  academicYear: string;
  title: string;
  sheetData: any;
  publishedAt: string;
  verificationCode?: string;
  checksum?: string;
}

interface UsePublishedGradeSheetsOptions {
  schoolId?: string | null;
  studentId?: string;
  classId?: string;
  academicYear?: string;
  verificationCode?: string;
  realtime?: boolean;
}

export const usePublishedGradeSheets = (
  options: UsePublishedGradeSheetsOptions = {}
) => {
  const [publishedSheets, setPublishedSheets] = useState<PublishedGradeSheet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!options.schoolId && !options.verificationCode) {
      setPublishedSheets([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const sheetsRef = collection(db, 'publishedGradeSheets');
    let q = query(sheetsRef);

    if (options.verificationCode) {
      q = query(sheetsRef, where('verificationCode', '==', options.verificationCode));
    } else {
      if (options.schoolId) {
        q = query(q, where('schoolId', '==', options.schoolId));
      }

      if (options.studentId) {
        q = query(q, where('studentId', '==', options.studentId));
      }

      if (options.classId) {
        q = query(q, where('classId', '==', options.classId));
      }

      if (options.academicYear) {
        q = query(q, where('academicYear', '==', options.academicYear));
      }

      q = query(q, orderBy('publishedAt', 'desc'));
    }

    if (options.realtime) {
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const sheetsData = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
            publishedAt:
              doc.data().publishedAt instanceof Timestamp
                ? doc.data().publishedAt.toDate().toISOString()
                : doc.data().publishedAt,
          })) as PublishedGradeSheet[];
          setPublishedSheets(sheetsData);
          setLoading(false);
        },
        (err) => {
          console.error('Error fetching published grade sheets:', err);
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

          const sheetsData = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
            publishedAt:
              doc.data().publishedAt instanceof Timestamp
                ? doc.data().publishedAt.toDate().toISOString()
                : doc.data().publishedAt,
          })) as PublishedGradeSheet[];
          setPublishedSheets(sheetsData);
          setLoading(false);
        })
        .catch((err) => {
          if (!isMounted) return;

          console.error('Error fetching published grade sheets:', err);
          setError(err as Error);
          setLoading(false);
        });

      return () => {
        isMounted = false;
      };
    }
  }, [
    options.schoolId,
    options.studentId,
    options.classId,
    options.academicYear,
    options.verificationCode,
    options.realtime,
  ]);

  const publishGradeSheet = async (
    sheetData: Omit<PublishedGradeSheet, 'id' | 'publishedAt'>
  ): Promise<string> => {
    try {
      const sheetsRef = collection(db, 'publishedGradeSheets');
      const docRef = await addDoc(sheetsRef, {
        ...sheetData,
        publishedAt: serverTimestamp(),
      });
      return docRef.id;
    } catch (err) {
      console.error('Error publishing grade sheet:', err);
      throw err;
    }
  };

  const updatePublishedSheet = async (
    sheetId: string,
    updates: Partial<PublishedGradeSheet>
  ): Promise<void> => {
    try {
      const sheetRef = doc(db, 'publishedGradeSheets', sheetId);
      await updateDoc(sheetRef, updates);
    } catch (err) {
      console.error('Error updating published grade sheet:', err);
      throw err;
    }
  };

  const deletePublishedSheet = async (sheetId: string): Promise<void> => {
    try {
      const sheetRef = doc(db, 'publishedGradeSheets', sheetId);
      await deleteDoc(sheetRef);
    } catch (err) {
      console.error('Error deleting published grade sheet:', err);
      throw err;
    }
  };

  const generateVerificationCode = (): string => {
    // Generate a unique 8-character verification code
    return Math.random().toString(36).substring(2, 10).toUpperCase();
  };

  return {
    publishedSheets,
    loading,
    error,
    publishGradeSheet,
    updatePublishedSheet,
    deletePublishedSheet,
    generateVerificationCode,
  };
};
