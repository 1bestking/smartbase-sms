import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  Timestamp,
  getDoc
} from 'firebase/firestore';
import { db } from '../src/config/firebase';
import { MasterGradeSheet } from '../types';

interface UseGradeSheetsOptions {
  schoolId?: string | null;
  teacherId?: string;
  classId?: string;
  status?: 'draft' | 'submitted' | 'approved' | 'rejected' | 'published';
}

interface UseGradeSheetsReturn {
  gradeSheets: MasterGradeSheet[];
  loading: boolean;
  error: string | null;
  createGradeSheet: (sheet: Omit<MasterGradeSheet, 'id' | 'createdAt'>) => Promise<string>;
  updateGradeSheet: (id: string, updates: Partial<MasterGradeSheet>) => Promise<void>;
  deleteGradeSheet: (id: string) => Promise<void>;
  submitForApproval: (id: string) => Promise<void>;
  approveGradeSheet: (id: string, approvedBy: string) => Promise<void>;
  rejectGradeSheet: (id: string, reason: string, rejectedBy: string) => Promise<void>;
  publishGradeSheet: (id: string) => Promise<void>;
}

export function useGradeSheets(options: UseGradeSheetsOptions = {}): UseGradeSheetsReturn {
  const { schoolId, teacherId, classId, status } = options;
  const [gradeSheets, setGradeSheets] = useState<MasterGradeSheet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!schoolId) {
      setLoading(false);
      setGradeSheets([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const gradeSheetsRef = collection(db, 'gradeSheets');
      let q = query(
        gradeSheetsRef,
        where('schoolId', '==', schoolId),
        orderBy('createdAt', 'desc')
      );

      // Add additional filters
      if (teacherId) {
        q = query(q, where('teacherId', '==', teacherId));
      }
      if (classId) {
        q = query(q, where('classId', '==', classId));
      }
      if (status) {
        q = query(q, where('status', '==', status));
      }

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const sheetsList: MasterGradeSheet[] = [];
          
          snapshot.forEach((doc) => {
            const data = doc.data();
            sheetsList.push({
              id: doc.id,
              templateId: data.templateId,
              classId: data.classId,
              className: data.className,
              subjectId: data.subjectId,
              subjectName: data.subjectName,
              teacherId: data.teacherId,
              teacherName: data.teacherName,
              academicTerm: data.academicTerm,
              academicYear: data.academicYear,
              status: data.status,
              grades: data.grades || [],
              submittedAt: data.submittedAt,
              approvedAt: data.approvedAt,
              approvedBy: data.approvedBy,
              rejectedAt: data.rejectedAt,
              rejectedBy: data.rejectedBy,
              rejectionReason: data.rejectionReason,
              publishedAt: data.publishedAt,
              createdAt: data.createdAt,
              updatedAt: data.updatedAt
            });
          });

          setGradeSheets(sheetsList);
          setLoading(false);
        },
        (err) => {
          console.error('Error fetching grade sheets:', err);
          setError(err.message);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch (err: any) {
      console.error('Error setting up grade sheets listener:', err);
      setError(err.message);
      setLoading(false);
    }
  }, [schoolId, teacherId, classId, status]);

  const createGradeSheet = async (sheet: Omit<MasterGradeSheet, 'id' | 'createdAt'>): Promise<string> => {
    if (!schoolId) {
      throw new Error('No school ID provided');
    }

    try {
      const docRef = await addDoc(collection(db, 'gradeSheets'), {
        ...sheet,
        schoolId,
        status: sheet.status || 'draft',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      });
      return docRef.id;
    } catch (err: any) {
      console.error('Error creating grade sheet:', err);
      throw err;
    }
  };

  const updateGradeSheet = async (id: string, updates: Partial<MasterGradeSheet>) => {
    try {
      const sheetRef = doc(db, 'gradeSheets', id);
      await updateDoc(sheetRef, {
        ...updates,
        updatedAt: Timestamp.now()
      });
    } catch (err: any) {
      console.error('Error updating grade sheet:', err);
      throw err;
    }
  };

  const deleteGradeSheet = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'gradeSheets', id));
    } catch (err: any) {
      console.error('Error deleting grade sheet:', err);
      throw err;
    }
  };

  const submitForApproval = async (id: string) => {
    try {
      const sheetRef = doc(db, 'gradeSheets', id);
      await updateDoc(sheetRef, {
        status: 'submitted',
        submittedAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      });
    } catch (err: any) {
      console.error('Error submitting grade sheet:', err);
      throw err;
    }
  };

  const approveGradeSheet = async (id: string, approvedBy: string) => {
    try {
      const sheetRef = doc(db, 'gradeSheets', id);
      await updateDoc(sheetRef, {
        status: 'approved',
        approvedAt: Timestamp.now(),
        approvedBy,
        updatedAt: Timestamp.now()
      });
    } catch (err: any) {
      console.error('Error approving grade sheet:', err);
      throw err;
    }
  };

  const rejectGradeSheet = async (id: string, reason: string, rejectedBy: string) => {
    try {
      const sheetRef = doc(db, 'gradeSheets', id);
      await updateDoc(sheetRef, {
        status: 'rejected',
        rejectedAt: Timestamp.now(),
        rejectedBy,
        rejectionReason: reason,
        updatedAt: Timestamp.now()
      });
    } catch (err: any) {
      console.error('Error rejecting grade sheet:', err);
      throw err;
    }
  };

  const publishGradeSheet = async (id: string) => {
    try {
      const sheetRef = doc(db, 'gradeSheets', id);
      await updateDoc(sheetRef, {
        status: 'published',
        publishedAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      });
    } catch (err: any) {
      console.error('Error publishing grade sheet:', err);
      throw err;
    }
  };

  return {
    gradeSheets,
    loading,
    error,
    createGradeSheet,
    updateGradeSheet,
    deleteGradeSheet,
    submitForApproval,
    approveGradeSheet,
    rejectGradeSheet,
    publishGradeSheet
  };
}
