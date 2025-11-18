import { useState, useEffect } from 'react';
import { TeacherService } from '../../services/teacher/teacherService';
import type { 
  TeacherAssignment, 
  GradeTemplate, 
  GradeSubmission 
} from '../../types/teacher';

/**
 * Hook to fetch teacher's assigned classes and subjects with real-time updates
 */
export function useTeacherAssignments(teacherId: string | undefined, schoolId: string | undefined) {
  const [assignments, setAssignments] = useState<TeacherAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!teacherId || !schoolId) {
      setLoading(false);
      setAssignments([]);
      return;
    }

    setLoading(true);
    setError(null);

    const unsubscribe = TeacherService.subscribeToAssignments(
      teacherId,
      schoolId,
      (data) => {
        setAssignments(data);
        setLoading(false);
        setError(null);
      }
    );

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [teacherId, schoolId]);

  return { assignments, loading, error };
}

/**
 * Hook to fetch grade templates assigned to teacher with real-time updates
 */
export function useGradeTemplates(teacherId: string | undefined, schoolId: string | undefined) {
  const [templates, setTemplates] = useState<GradeTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!teacherId || !schoolId) {
      setLoading(false);
      setTemplates([]);
      return;
    }

    setLoading(true);
    setError(null);

    const unsubscribe = TeacherService.subscribeToGradeTemplates(
      teacherId,
      schoolId,
      (data) => {
        setTemplates(data);
        setLoading(false);
        setError(null);
      }
    );

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [teacherId, schoolId]);

  return { templates, loading, error };
}

/**
 * Hook to fetch teacher's grade submissions with real-time updates
 */
export function useGradeSubmissions(teacherId: string | undefined, schoolId: string | undefined) {
  const [submissions, setSubmissions] = useState<GradeSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!teacherId || !schoolId) {
      setLoading(false);
      setSubmissions([]);
      return;
    }

    setLoading(true);
    setError(null);

    const unsubscribe = TeacherService.subscribeToGradeSubmissions(
      teacherId,
      schoolId,
      (data) => {
        setSubmissions(data);
        setLoading(false);
        setError(null);
      }
    );

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [teacherId, schoolId]);

  return { submissions, loading, error };
}

/**
 * Hook to manage grade submission operations
 */
export function useGradeSubmission() {
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saveDraft = async (submission: Partial<GradeSubmission>) => {
    try {
      setSaving(true);
      setError(null);
      const submissionId = await TeacherService.saveGradeDraft(submission);
      setSaving(false);
      return submissionId;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save draft';
      setError(errorMessage);
      setSaving(false);
      throw err;
    }
  };

  const submitToAdmin = async (submissionId: string) => {
    try {
      setSubmitting(true);
      setError(null);
      await TeacherService.submitGradesToAdmin(submissionId);
      setSubmitting(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to submit grades';
      setError(errorMessage);
      setSubmitting(false);
      throw err;
    }
  };

  return {
    saveDraft,
    submitToAdmin,
    saving,
    submitting,
    error
  };
}

/**
 * Hook to manage attendance submission operations
 */
export function useAttendanceSubmission() {
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saveDraft = async (attendance: Partial<any>) => {
    try {
      setSaving(true);
      setError(null);
      const submissionId = await TeacherService.saveAttendanceDraft(attendance);
      setSaving(false);
      return submissionId;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save attendance draft';
      setError(errorMessage);
      setSaving(false);
      throw err;
    }
  };

  const submitToAdmin = async (submissionId: string) => {
    try {
      setSubmitting(true);
      setError(null);
      await TeacherService.submitAttendanceToAdmin(submissionId);
      setSubmitting(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to submit attendance';
      setError(errorMessage);
      setSubmitting(false);
      throw err;
    }
  };

  return {
    saveDraft,
    submitToAdmin,
    saving,
    submitting,
    error
  };
}

/**
 * Hook to manage assignment operations
 */
export function useAssignmentOperations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createAssignment = async (assignment: Partial<any>) => {
    try {
      setLoading(true);
      setError(null);
      const assignmentId = await TeacherService.createAssignment(assignment);
      setLoading(false);
      return assignmentId;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create assignment';
      setError(errorMessage);
      setLoading(false);
      throw err;
    }
  };

  const updateAssignment = async (assignmentId: string, data: Partial<any>) => {
    try {
      setLoading(true);
      setError(null);
      await TeacherService.updateAssignment(assignmentId, data);
      setLoading(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update assignment';
      setError(errorMessage);
      setLoading(false);
      throw err;
    }
  };

  const deleteAssignment = async (assignmentId: string) => {
    try {
      setLoading(true);
      setError(null);
      await TeacherService.deleteAssignment(assignmentId);
      setLoading(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete assignment';
      setError(errorMessage);
      setLoading(false);
      throw err;
    }
  };

  return {
    createAssignment,
    updateAssignment,
    deleteAssignment,
    loading,
    error
  };
}

/**
 * Hook to manage communication operations
 */
export function useCommunication() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendAnnouncement = async (announcement: Partial<any>) => {
    try {
      setLoading(true);
      setError(null);
      const announcementId = await TeacherService.sendAnnouncement(announcement);
      setLoading(false);
      return announcementId;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send announcement';
      setError(errorMessage);
      setLoading(false);
      throw err;
    }
  };

  const sendMessage = async (message: Partial<any>) => {
    try {
      setLoading(true);
      setError(null);
      const messageId = await TeacherService.sendMessage(message);
      setLoading(false);
      return messageId;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send message';
      setError(errorMessage);
      setLoading(false);
      throw err;
    }
  };

  return {
    sendAnnouncement,
    sendMessage,
    loading,
    error
  };
}
