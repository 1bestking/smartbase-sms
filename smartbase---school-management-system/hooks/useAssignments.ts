import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Assignment } from '../types';

interface UseAssignmentsOptions {
  studentId?: string;
  teacherId?: string;
  subjectId?: string;
  status?: Assignment['status'];
}

interface UseAssignmentsReturn {
  assignments: Assignment[];
  loading: boolean;
  error: string | null;
}

/**
 * Real-time Assignments Hook
 * 
 * Manages assignment data with real-time Firestore synchronization
 */
export function useAssignments(options: UseAssignmentsOptions = {}): UseAssignmentsReturn {
  const { studentId, teacherId, subjectId, status } = options;
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!studentId && !teacherId && !subjectId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const assignmentsRef = collection(db, 'assignments');
      let q;

      // Build query based on options
      if (studentId) {
        q = query(
          assignmentsRef,
          where('studentId', '==', studentId),
          orderBy('dueDate', 'desc')
        );
      } else if (teacherId) {
        q = query(
          assignmentsRef,
          where('teacherId', '==', teacherId),
          orderBy('dueDate', 'desc')
        );
      } else if (subjectId) {
        q = query(
          assignmentsRef,
          where('subjectId', '==', subjectId),
          orderBy('dueDate', 'desc')
        );
      } else {
        q = query(assignmentsRef, orderBy('dueDate', 'desc'));
      }

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const assignmentsList: Assignment[] = [];
          
          snapshot.forEach((doc) => {
            const data = doc.data();
            const assignment: Assignment = {
              id: doc.id,
              title: data.title,
              description: data.description,
              subject: data.subject,
              subjectId: data.subjectId,
              teacherId: data.teacherId,
              studentId: data.studentId,
              dueDate: data.dueDate,
              status: data.status || 'Pending',
              grade: data.grade,
              feedback: data.feedback,
              submittedAt: data.submittedAt,
              submissionUrl: data.submissionUrl,
              submissionText: data.submissionText,
              maxScore: data.maxScore || 100
            };

            // Filter by status if specified
            if (!status || assignment.status === status) {
              assignmentsList.push(assignment);
            }
          });

          setAssignments(assignmentsList);
          setLoading(false);
        },
        (err) => {
          console.error('Error fetching assignments:', err);
          setError(err.message);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch (err: any) {
      console.error('Error setting up assignments listener:', err);
      setError(err.message);
      setLoading(false);
    }
  }, [studentId, teacherId, subjectId, status]);

  return {
    assignments,
    loading,
    error
  };
}
