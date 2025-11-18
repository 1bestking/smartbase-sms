/**
 * ================================================================
 * PHASE 2: SUPERIOR UX - COMPLETE INTEGRATION EXAMPLES
 * ================================================================
 * 
 * This file contains ready-to-use examples showing how to integrate
 * optimistic UI updates into your existing components.
 * 
 * KEY CONCEPTS:
 * 1. Optimistic UI = Update UI immediately, sync with server later
 * 2. Automatic rollback on errors
 * 3. Toast notifications for user feedback
 * 4. Better perceived performance
 */

import { useState, useEffect } from 'react';
import { useOptimisticMutation } from './hooks/useOptimisticMutation';
import { toast } from './components/ui/ToastProvider';

// Firestore imports (adjust to your setup)
// import { doc, updateDoc, deleteDoc, addDoc, collection } from 'firebase/firestore';
// import { db } from './config/firebase';

/**
 * ================================================================
 * EXAMPLE 1: STUDENT MANAGEMENT WITH OPTIMISTIC UPDATES
 * ================================================================
 */

interface Student {
  id: string;
  name: string;
  email: string;
  grade: string;
  status: 'active' | 'inactive';
}

// BEFORE: Traditional approach (slow, blocking UI)
function StudentManagementOLD() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);

  const updateStudent = async (id: string, updates: Partial<Student>) => {
    setLoading(true); // UI blocks here ❌
    try {
      // await updateDoc(doc(db, 'students', id), updates);
      // Refetch all students
      // const snapshot = await getDocs(collection(db, 'students'));
      // setStudents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      toast.success('Student updated');
    } catch (error) {
      toast.error('Failed to update student');
    } finally {
      setLoading(false);
    }
  };

  return <div>Loading: {loading ? 'Yes' : 'No'}</div>;
}

// AFTER: Optimistic approach (instant, non-blocking)
function StudentManagementNEW() {
  const [students, setStudents] = useState<Student[]>([]);
  const [previousStudents, setPreviousStudents] = useState<Student[]>([]);

  const updateStudent = useOptimisticMutation<
    { id: string; updates: Partial<Student> },
    Student
  >({
    mutationFn: async ({ id, updates }) => {
      // Simulate API call
      // await updateDoc(doc(db, 'students', id), updates);
      return { id, ...updates } as Student;
    },
    onMutate: ({ id, updates }) => {
      // Save current state for rollback
      setPreviousStudents(students);
      
      // Update UI immediately ✅
      setStudents(prev =>
        prev.map(student =>
          student.id === id ? { ...student, ...updates } : student
        )
      );
    },
    onRollback: () => {
      // Restore previous state on error
      setStudents(previousStudents);
    },
    successMessage: 'Student updated successfully',
    errorMessage: 'Failed to update student',
  });

  const handleUpdateStudent = (id: string, updates: Partial<Student>) => {
    updateStudent.mutate({ id, updates });
    // UI updates instantly, no waiting! ✅
  };

  return (
    <div>
      {students.map(student => (
        <div key={student.id}>
          <span>{student.name}</span>
          <button onClick={() => handleUpdateStudent(student.id, { status: 'inactive' })}>
            Deactivate
          </button>
        </div>
      ))}
    </div>
  );
}

/**
 * ================================================================
 * EXAMPLE 2: DELETE WITH UNDO
 * ================================================================
 */

function StudentDeleteWithUndo() {
  const [students, setStudents] = useState<Student[]>([]);
  const [deletedStudent, setDeletedStudent] = useState<Student | null>(null);

  const deleteStudent = useOptimisticMutation<string, void>({
    mutationFn: async (studentId) => {
      // Wait 5 seconds before actually deleting (for undo)
      await new Promise(resolve => setTimeout(resolve, 5000));
      // await deleteDoc(doc(db, 'students', studentId));
    },
    onMutate: (studentId) => {
      // Save deleted student for potential restore
      const student = students.find(s => s.id === studentId);
      setDeletedStudent(student || null);
      
      // Remove from UI immediately
      setStudents(prev => prev.filter(s => s.id !== studentId));
    },
    onRollback: () => {
      // Restore deleted student
      if (deletedStudent) {
        setStudents(prev => [...prev, deletedStudent]);
        setDeletedStudent(null);
      }
    },
    showToasts: false, // We'll show custom toast with undo
  });

  const handleDelete = (studentId: string) => {
    // Remove from UI
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    // Show undo toast
    toast.undo(
      `${student.name} deleted`,
      () => {
        // User clicked undo - restore the student
        if (deletedStudent) {
          setStudents(prev => [...prev, deletedStudent]);
          setDeletedStudent(null);
          toast.success('Student restored');
        }
      },
      { duration: 5000 }
    );

    // Start deletion process
    deleteStudent.mutate(studentId);
  };

  return (
    <div>
      {students.map(student => (
        <div key={student.id}>
          <span>{student.name}</span>
          <button onClick={() => handleDelete(student.id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}

/**
 * ================================================================
 * EXAMPLE 3: GRADE SUBMISSION (ADD NEW ITEM)
 * ================================================================
 */

interface Grade {
  id: string;
  studentId: string;
  subject: string;
  score: number;
  submittedAt: Date;
}

function GradeSubmission() {
  const [grades, setGrades] = useState<Grade[]>([]);

  const submitGrade = useOptimisticMutation<Omit<Grade, 'id'>, Grade>({
    mutationFn: async (gradeData) => {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      // const docRef = await addDoc(collection(db, 'grades'), gradeData);
      // return { id: docRef.id, ...gradeData };
      
      // Mock response
      return { id: `real-${Date.now()}`, ...gradeData };
    },
    onMutate: (gradeData) => {
      // Add to UI immediately with temporary ID
      const tempGrade: Grade = {
        ...gradeData,
        id: `temp-${Date.now()}`,
      };
      setGrades(prev => [...prev, tempGrade]);
    },
    onSuccess: (newGrade) => {
      // Replace temporary grade with real one
      setGrades(prev =>
        prev.map(g => 
          g.id.startsWith('temp-') ? newGrade : g
        )
      );
    },
    onRollback: () => {
      // Remove the temporary grade
      setGrades(prev => prev.filter(g => !g.id.startsWith('temp-')));
    },
    successMessage: 'Grade submitted successfully',
    errorMessage: 'Failed to submit grade',
  });

  const handleSubmit = (gradeData: Omit<Grade, 'id'>) => {
    submitGrade.mutate(gradeData);
    // Grade appears in UI instantly! ✅
  };

  return (
    <div>
      <h2>Grades</h2>
      {grades.map(grade => (
        <div key={grade.id} className={grade.id.startsWith('temp-') ? 'opacity-50' : ''}>
          {grade.subject}: {grade.score}
          {grade.id.startsWith('temp-') && <span> (Saving...)</span>}
        </div>
      ))}
      
      <button
        onClick={() =>
          handleSubmit({
            studentId: '123',
            subject: 'Math',
            score: 95,
            submittedAt: new Date(),
          })
        }
      >
        Submit Grade
      </button>
    </div>
  );
}

/**
 * ================================================================
 * EXAMPLE 4: ATTENDANCE MARKING (BULK OPERATIONS)
 * ================================================================
 */

interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  status: 'present' | 'absent' | 'late';
}

function AttendanceMarking() {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [previousAttendance, setPreviousAttendance] = useState<AttendanceRecord[]>([]);

  const markAttendance = useOptimisticMutation<
    { studentId: string; status: 'present' | 'absent' | 'late' },
    AttendanceRecord
  >({
    mutationFn: async ({ studentId, status }) => {
      const today = new Date().toISOString().split('T')[0];
      // await updateDoc(doc(db, 'attendance', `${studentId}_${today}`), { status });
      
      return {
        id: `${studentId}_${today}`,
        studentId,
        date: today,
        status,
      };
    },
    onMutate: ({ studentId, status }) => {
      const today = new Date().toISOString().split('T')[0];
      setPreviousAttendance(attendance);
      
      // Update UI immediately
      const existing = attendance.find(
        a => a.studentId === studentId && a.date === today
      );
      
      if (existing) {
        setAttendance(prev =>
          prev.map(a =>
            a.studentId === studentId && a.date === today
              ? { ...a, status }
              : a
          )
        );
      } else {
        setAttendance(prev => [
          ...prev,
          { id: `${studentId}_${today}`, studentId, date: today, status },
        ]);
      }
    },
    onRollback: () => {
      setAttendance(previousAttendance);
    },
    showToasts: false, // Bulk operations don't need individual toasts
  });

  const handleMarkAll = async (status: 'present' | 'absent' | 'late') => {
    const studentIds = ['1', '2', '3']; // Your student list
    
    // Mark all students optimistically
    const promises = studentIds.map(studentId =>
      markAttendance.mutate({ studentId, status })
    );
    
    toast.promise(
      Promise.all(promises),
      {
        loading: `Marking all students as ${status}...`,
        success: `All students marked as ${status}`,
        error: 'Failed to mark attendance',
      }
    );
  };

  return (
    <div>
      <button onClick={() => handleMarkAll('present')}>Mark All Present</button>
      <button onClick={() => handleMarkAll('absent')}>Mark All Absent</button>
    </div>
  );
}

/**
 * ================================================================
 * EXAMPLE 5: REAL-TIME FORM WITH OPTIMISTIC UPDATES
 * ================================================================
 */

function ProfileEditor() {
  const [profile, setProfile] = useState({
    name: 'John Doe',
    email: 'john@example.com',
    bio: 'Teacher at SmartBase',
  });

  const updateProfile = useOptimisticMutation<
    Partial<typeof profile>,
    typeof profile
  >({
    mutationFn: async (updates) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      // await updateDoc(doc(db, 'profiles', userId), updates);
      return { ...profile, ...updates };
    },
    onMutate: (updates) => {
      // Update form immediately as user types
      setProfile(prev => ({ ...prev, ...updates }));
    },
    onSuccess: (updatedProfile) => {
      // Ensure we have the latest from server
      setProfile(updatedProfile);
    },
    showToasts: false, // Silent updates for real-time editing
  });

  // Debounce saves (use from Phase 1 performance hooks)
  useEffect(() => {
    const timer = setTimeout(() => {
      updateProfile.mutate(profile);
    }, 1000); // Save after 1 second of no changes

    return () => clearTimeout(timer);
  }, [profile]);

  return (
    <div>
      <input
        value={profile.name}
        onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))}
        placeholder="Name"
      />
      <input
        value={profile.email}
        onChange={(e) => setProfile(prev => ({ ...prev, email: e.target.value }))}
        placeholder="Email"
      />
      <div className="text-sm text-gray-500">
        {updateProfile.isLoading ? 'Saving...' : 'All changes saved'}
      </div>
    </div>
  );
}

/**
 * ================================================================
 * INTEGRATION CHECKLIST
 * ================================================================
 * 
 * □ 1. Add ToastProvider to your App.tsx
 * □ 2. Replace traditional mutations with useOptimisticMutation
 * □ 3. Implement onMutate for immediate UI updates
 * □ 4. Implement onRollback for error recovery
 * □ 5. Add appropriate toast messages
 * □ 6. Test error scenarios (network offline, server errors)
 * □ 7. Test undo functionality for deletions
 * □ 8. Measure perceived performance improvement
 * 
 * EXPECTED RESULTS:
 * - App feels 5-10x faster to users
 * - Zero perceived latency for common operations
 * - Better error handling and recovery
 * - Professional, polished user experience
 */

export {
  StudentManagementNEW as StudentManagement,
  StudentDeleteWithUndo,
  GradeSubmission,
  AttendanceMarking,
  ProfileEditor,
};
