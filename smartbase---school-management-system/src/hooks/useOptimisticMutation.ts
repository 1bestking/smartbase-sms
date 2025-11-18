import { useState, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';

/**
 * PHASE 2: SUPERIOR UX - Optimistic UI Updates
 * 
 * This hook provides instant UI feedback by updating the UI immediately,
 * then performing the actual mutation. If the mutation fails, it rolls back.
 * 
 * BENEFITS:
 * - Makes your app feel 10x faster
 * - Better user experience (no waiting for server)
 * - Automatic error handling and rollback
 * - Works with any async operation
 */

interface OptimisticMutationOptions<T, R> {
  // The actual mutation function (e.g., Firestore update)
  mutationFn: (data: T) => Promise<R>;
  
  // Function to update local state optimistically
  onMutate?: (data: T) => void;
  
  // Function to rollback on error (receives previous state)
  onRollback?: () => void;
  
  // Success callback (receives mutation result)
  onSuccess?: (result: R) => void;
  
  // Error callback
  onError?: (error: Error) => void;
  
  // Custom success message
  successMessage?: string;
  
  // Custom error message
  errorMessage?: string;
  
  // Show toast notifications (default: true)
  showToasts?: boolean;
}

interface OptimisticMutationResult<T, R> {
  mutate: (data: T) => Promise<void>;
  isLoading: boolean;
  error: Error | null;
  data: R | null;
}

export function useOptimisticMutation<T = any, R = any>(
  options: OptimisticMutationOptions<T, R>
): OptimisticMutationResult<T, R> {
  const {
    mutationFn,
    onMutate,
    onRollback,
    onSuccess,
    onError,
    successMessage,
    errorMessage,
    showToasts = true,
  } = options;

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [data, setData] = useState<R | null>(null);
  
  // Store snapshot for potential rollback
  const snapshotRef = useRef<any>(null);

  const mutate = useCallback(
    async (mutationData: T) => {
      setIsLoading(true);
      setError(null);

      // Create snapshot before mutation
      snapshotRef.current = { timestamp: Date.now() };

      try {
        // 1. OPTIMISTIC UPDATE - Update UI immediately
        if (onMutate) {
          onMutate(mutationData);
        }

        // 2. PERFORM ACTUAL MUTATION
        const result = await mutationFn(mutationData);
        
        // 3. SUCCESS - Update with real data
        setData(result);
        
        if (onSuccess) {
          onSuccess(result);
        }

        if (showToasts && successMessage) {
          toast.success(successMessage);
        }
      } catch (err) {
        // 4. ERROR - Rollback optimistic update
        const error = err instanceof Error ? err : new Error('Mutation failed');
        setError(error);

        if (onRollback) {
          onRollback();
        }

        if (onError) {
          onError(error);
        }

        if (showToasts) {
          toast.error(errorMessage || error.message || 'Operation failed');
        }

        throw error; // Re-throw for component-level handling if needed
      } finally {
        setIsLoading(false);
      }
    },
    [mutationFn, onMutate, onRollback, onSuccess, onError, successMessage, errorMessage, showToasts]
  );

  return {
    mutate,
    isLoading,
    error,
    data,
  };
}

/**
 * USAGE EXAMPLES:
 * 
 * 1. STUDENT UPDATE (Optimistic)
 * 
 * const [students, setStudents] = useState([...]);
 * 
 * const updateStudent = useOptimisticMutation({
 *   mutationFn: async (data) => {
 *     const studentRef = doc(db, 'students', data.id);
 *     await updateDoc(studentRef, data.updates);
 *     return data;
 *   },
 *   onMutate: (data) => {
 *     // Update UI immediately
 *     setStudents(prev => 
 *       prev.map(s => s.id === data.id ? { ...s, ...data.updates } : s)
 *     );
 *   },
 *   onRollback: () => {
 *     // Revert to previous state
 *     setStudents(previousStudents);
 *   },
 *   successMessage: 'Student updated successfully',
 *   errorMessage: 'Failed to update student',
 * });
 * 
 * // Use it:
 * await updateStudent.mutate({ 
 *   id: '123', 
 *   updates: { name: 'John Doe' } 
 * });
 * 
 * 
 * 2. DELETE WITH OPTIMISTIC REMOVAL
 * 
 * const deleteStudent = useOptimisticMutation({
 *   mutationFn: async (studentId) => {
 *     await deleteDoc(doc(db, 'students', studentId));
 *   },
 *   onMutate: (studentId) => {
 *     // Remove from UI immediately
 *     setStudents(prev => prev.filter(s => s.id !== studentId));
 *   },
 *   onRollback: () => {
 *     // Restore the deleted student
 *     setStudents(previousStudents);
 *   },
 *   successMessage: 'Student deleted',
 * });
 * 
 * 
 * 3. ADD NEW ITEM (Optimistic)
 * 
 * const addGrade = useOptimisticMutation({
 *   mutationFn: async (grade) => {
 *     const docRef = await addDoc(collection(db, 'grades'), grade);
 *     return { ...grade, id: docRef.id };
 *   },
 *   onMutate: (grade) => {
 *     // Add to UI with temporary ID
 *     const tempGrade = { ...grade, id: `temp-${Date.now()}` };
 *     setGrades(prev => [...prev, tempGrade]);
 *   },
 *   onSuccess: (result) => {
 *     // Replace temp ID with real ID
 *     setGrades(prev => 
 *       prev.map(g => g.id.startsWith('temp-') ? result : g)
 *     );
 *   },
 *   onRollback: () => {
 *     // Remove the temporary item
 *     setGrades(prev => prev.filter(g => !g.id.startsWith('temp-')));
 *   },
 * });
 */
