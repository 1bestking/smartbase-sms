import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  doc, 
  updateDoc, 
  deleteDoc,
  Timestamp,
  orderBy,
  addDoc 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useToast } from '../components/ui/Toast';

interface Assignment {
  id: string;
  title: string;
  description: string;
  subject: string;
  dueDate: string;
  grade: number;
  teacherId: string;
  teacherName: string;
  schoolId: string;
  status: 'pending' | 'graded' | 'overdue';
  totalPoints?: number;
  attachments?: string[];
  createdAt: any;
  updatedAt: any;
}

interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  content: string;
  attachments?: string[];
  submittedAt: any;
  grade?: number;
  feedback?: string;
  status: 'submitted' | 'graded' | 'late';
}

interface UseAssignmentsOptions {
  schoolId: string;
  teacherId?: string;
  studentId?: string;
  subject?: string;
  grade?: number;
  realtime?: boolean;
}

export const useAssignments = (options: UseAssignmentsOptions) => {
  const { schoolId, teacherId, studentId, subject, grade, realtime = true } = options;
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  useEffect(() => {
    if (!realtime) {
      setLoading(false);
      return;
    }

    // Query assignments
    const assignmentsRef = collection(db, 'assignments');
    let q = query(
      assignmentsRef,
      where('schoolId', '==', schoolId),
      orderBy('createdAt', 'desc')
    );

    if (teacherId) {
      q = query(q, where('teacherId', '==', teacherId));
    }

    if (subject) {
      q = query(q, where('subject', '==', subject));
    }

    if (grade) {
      q = query(q, where('grade', '==', grade));
    }

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const assignmentsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Assignment[];
        setAssignments(assignmentsData);
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching assignments:', err);
        setError(err.message);
        setLoading(false);
        toast.error('Failed to load assignments');
      }
    );

    return () => unsubscribe();
  }, [schoolId, teacherId, subject, grade, realtime]);

  // Query submissions if studentId is provided
  useEffect(() => {
    if (!realtime || !studentId) return;

    const submissionsRef = collection(db, 'submissions');
    const q = query(
      submissionsRef,
      where('studentId', '==', studentId),
      orderBy('submittedAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const submissionsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Submission[];
        setSubmissions(submissionsData);
      },
      (err) => {
        console.error('Error fetching submissions:', err);
        toast.error('Failed to load submissions');
      }
    );

    return () => unsubscribe();
  }, [studentId, realtime]);

  const createAssignment = async (assignmentData: Omit<Assignment, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const assignmentsRef = collection(db, 'assignments');
      const newAssignment = {
        ...assignmentData,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      const docRef = await addDoc(assignmentsRef, newAssignment);
      toast.success('Assignment created successfully');
      return { id: docRef.id, ...newAssignment };
    } catch (err: any) {
      console.error('Error creating assignment:', err);
      toast.error(err.message || 'Failed to create assignment');
      throw err;
    }
  };

  const updateAssignment = async (assignmentId: string, updates: Partial<Assignment>) => {
    try {
      const assignmentRef = doc(db, 'assignments', assignmentId);
      await updateDoc(assignmentRef, {
        ...updates,
        updatedAt: Timestamp.now(),
      });

      toast.success('Assignment updated successfully');
      
      setAssignments((prev) =>
        prev.map((assignment) =>
          assignment.id === assignmentId ? { ...assignment, ...updates } : assignment
        )
      );
    } catch (err: any) {
      console.error('Error updating assignment:', err);
      toast.error(err.message || 'Failed to update assignment');
      throw err;
    }
  };

  const deleteAssignment = async (assignmentId: string) => {
    try {
      const assignmentRef = doc(db, 'assignments', assignmentId);
      await deleteDoc(assignmentRef);
      
      toast.success('Assignment deleted successfully');
      setAssignments((prev) => prev.filter((assignment) => assignment.id !== assignmentId));
    } catch (err: any) {
      console.error('Error deleting assignment:', err);
      toast.error(err.message || 'Failed to delete assignment');
      throw err;
    }
  };

  const submitAssignment = async (submissionData: Omit<Submission, 'id' | 'submittedAt'>) => {
    try {
      const submissionsRef = collection(db, 'submissions');
      const newSubmission = {
        ...submissionData,
        submittedAt: Timestamp.now(),
      };

      const docRef = await addDoc(submissionsRef, newSubmission);
      toast.success('Assignment submitted successfully');
      return { id: docRef.id, ...newSubmission };
    } catch (err: any) {
      console.error('Error submitting assignment:', err);
      toast.error(err.message || 'Failed to submit assignment');
      throw err;
    }
  };

  const gradeSubmission = async (submissionId: string, grade: number, feedback: string) => {
    try {
      const submissionRef = doc(db, 'submissions', submissionId);
      await updateDoc(submissionRef, {
        grade,
        feedback,
        status: 'graded',
        gradedAt: Timestamp.now(),
      });

      toast.success('Submission graded successfully');
      
      setSubmissions((prev) =>
        prev.map((submission) =>
          submission.id === submissionId 
            ? { ...submission, grade, feedback, status: 'graded' as const } 
            : submission
        )
      );
    } catch (err: any) {
      console.error('Error grading submission:', err);
      toast.error(err.message || 'Failed to grade submission');
      throw err;
    }
  };

  return {
    assignments,
    submissions,
    loading,
    error,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    submitAssignment,
    gradeSubmission,
  };
};

export default useAssignments;
