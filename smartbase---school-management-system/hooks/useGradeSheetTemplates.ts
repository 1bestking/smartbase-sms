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

export interface GradeSheetTemplate {
  id: string;
  schoolId: string;
  name: string;
  type: 'student' | 'master';
  description?: string;
  academicYear: string;
  columns: GradeColumn[];
  createdBy: string;
  createdByName?: string;
  createdAt: string;
  updatedAt?: string;
  isActive: boolean;
}

export interface GradeColumn {
  id: string;
  name: string;
  weight: number;
  maxValue: number;
  minValue: number;
  isAutoCalculated: boolean;
  formula?: string;
}

export interface TemplateAssignment {
  id: string;
  schoolId: string;
  templateId: string;
  templateName?: string;
  teacherId: string;
  teacherName?: string;
  classId: string;
  className?: string;
  subject: string;
  academicYear: string;
  academicTerm: string;
  dueDate?: string;
  status: 'assigned' | 'in_progress' | 'submitted' | 'completed';
  assignedBy: string;
  assignedByName?: string;
  assignedAt: string;
  updatedAt?: string;
}

interface UseGradeSheetTemplatesOptions {
  schoolId?: string | null;
  type?: 'student' | 'master';
  academicYear?: string;
  isActive?: boolean;
  realtime?: boolean;
}

export const useGradeSheetTemplates = (options: UseGradeSheetTemplatesOptions = {}) => {
  const [templates, setTemplates] = useState<GradeSheetTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!options.schoolId) {
      setLoading(false);
      return;
    }

    const templatesRef = collection(db, 'gradeSheetTemplates');
    let q = query(templatesRef, where('schoolId', '==', options.schoolId));

    if (options.type) {
      q = query(q, where('type', '==', options.type));
    }

    if (options.academicYear) {
      q = query(q, where('academicYear', '==', options.academicYear));
    }

    if (options.isActive !== undefined) {
      q = query(q, where('isActive', '==', options.isActive));
    }

    q = query(q, orderBy('createdAt', 'desc'));

    if (options.realtime) {
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const templatesData = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
            createdAt:
              doc.data().createdAt instanceof Timestamp
                ? doc.data().createdAt.toDate().toISOString()
                : doc.data().createdAt,
            updatedAt:
              doc.data().updatedAt instanceof Timestamp
                ? doc.data().updatedAt.toDate().toISOString()
                : doc.data().updatedAt,
          })) as GradeSheetTemplate[];
          setTemplates(templatesData);
          setLoading(false);
        },
        (err) => {
          console.error('Error fetching templates:', err);
          setError(err as Error);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } else {
      getDocs(q)
        .then((snapshot) => {
          const templatesData = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
            createdAt:
              doc.data().createdAt instanceof Timestamp
                ? doc.data().createdAt.toDate().toISOString()
                : doc.data().createdAt,
            updatedAt:
              doc.data().updatedAt instanceof Timestamp
                ? doc.data().updatedAt.toDate().toISOString()
                : doc.data().updatedAt,
          })) as GradeSheetTemplate[];
          setTemplates(templatesData);
          setLoading(false);
        })
        .catch((err) => {
          console.error('Error fetching templates:', err);
          setError(err as Error);
          setLoading(false);
        });
    }
  }, [
    options.schoolId,
    options.type,
    options.academicYear,
    options.isActive,
    options.realtime,
  ]);

  const createTemplate = async (
    templateData: Omit<GradeSheetTemplate, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<string> => {
    try {
      const templatesRef = collection(db, 'gradeSheetTemplates');
      const docRef = await addDoc(templatesRef, {
        ...templateData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return docRef.id;
    } catch (err) {
      console.error('Error creating template:', err);
      throw err;
    }
  };

  const updateTemplate = async (
    templateId: string,
    updates: Partial<GradeSheetTemplate>
  ): Promise<void> => {
    try {
      const templateRef = doc(db, 'gradeSheetTemplates', templateId);
      await updateDoc(templateRef, {
        ...updates,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error('Error updating template:', err);
      throw err;
    }
  };

  const deleteTemplate = async (templateId: string): Promise<void> => {
    try {
      const templateRef = doc(db, 'gradeSheetTemplates', templateId);
      await deleteDoc(templateRef);
    } catch (err) {
      console.error('Error deleting template:', err);
      throw err;
    }
  };

  const deactivateTemplate = async (templateId: string): Promise<void> => {
    return updateTemplate(templateId, { isActive: false });
  };

  const activateTemplate = async (templateId: string): Promise<void> => {
    return updateTemplate(templateId, { isActive: true });
  };

  return {
    templates,
    loading,
    error,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    deactivateTemplate,
    activateTemplate,
  };
};

// Hook for template assignments
interface UseTemplateAssignmentsOptions {
  schoolId?: string | null;
  teacherId?: string;
  classId?: string;
  status?: 'assigned' | 'in_progress' | 'submitted' | 'completed';
  academicYear?: string;
  realtime?: boolean;
}

export const useTemplateAssignments = (options: UseTemplateAssignmentsOptions = {}) => {
  const [assignments, setAssignments] = useState<TemplateAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!options.schoolId) {
      setLoading(false);
      return;
    }

    const assignmentsRef = collection(db, 'templateAssignments');
    let q = query(assignmentsRef, where('schoolId', '==', options.schoolId));

    if (options.teacherId) {
      q = query(q, where('teacherId', '==', options.teacherId));
    }

    if (options.classId) {
      q = query(q, where('classId', '==', options.classId));
    }

    if (options.status) {
      q = query(q, where('status', '==', options.status));
    }

    if (options.academicYear) {
      q = query(q, where('academicYear', '==', options.academicYear));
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
            dueDate:
              doc.data().dueDate instanceof Timestamp
                ? doc.data().dueDate.toDate().toISOString()
                : doc.data().dueDate,
          })) as TemplateAssignment[];
          setAssignments(assignmentsData);
          setLoading(false);
        },
        (err) => {
          console.error('Error fetching assignments:', err);
          setError(err as Error);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } else {
      getDocs(q)
        .then((snapshot) => {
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
            dueDate:
              doc.data().dueDate instanceof Timestamp
                ? doc.data().dueDate.toDate().toISOString()
                : doc.data().dueDate,
          })) as TemplateAssignment[];
          setAssignments(assignmentsData);
          setLoading(false);
        })
        .catch((err) => {
          console.error('Error fetching assignments:', err);
          setError(err as Error);
          setLoading(false);
        });
    }
  }, [
    options.schoolId,
    options.teacherId,
    options.classId,
    options.status,
    options.academicYear,
    options.realtime,
  ]);

  const assignTemplate = async (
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
      console.error('Error assigning template:', err);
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
      console.error('Error updating assignment:', err);
      throw err;
    }
  };

  const deleteAssignment = async (assignmentId: string): Promise<void> => {
    try {
      const assignmentRef = doc(db, 'templateAssignments', assignmentId);
      await deleteDoc(assignmentRef);
    } catch (err) {
      console.error('Error deleting assignment:', err);
      throw err;
    }
  };

  return {
    assignments,
    loading,
    error,
    assignTemplate,
    updateAssignment,
    deleteAssignment,
  };
};
