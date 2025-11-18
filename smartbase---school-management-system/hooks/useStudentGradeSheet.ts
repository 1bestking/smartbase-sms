import { useState, useEffect } from 'react';
import { getStudentGradeSheet, StudentGradeSheet } from '../services/studentGradeSheetService';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../src/config/firebase';

/**
 * Hook to load the assigned grade sheet template for a student
 * 
 * @param schoolId - School identifier
 * @param studentId - Student identifier
 * @param studentClassId - Student's class ID
 * @returns Object containing the student's grade sheet data, template, loading state, and error
 */
export const useStudentGradeSheet = (
  schoolId: string | null,
  studentId: string | null,
  studentClassId: string | null
) => {
  const [gradeSheet, setGradeSheet] = useState<StudentGradeSheet | null>(null);
  const [template, setTemplate] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!schoolId || !studentId || !studentClassId) {
      setLoading(false);
      setError('Missing required parameters');
      return;
    }

    const loadGradeSheet = async () => {
      try {
        setLoading(true);
        setError(null);

        // Get the assigned template for the student's class
        const gradeSheetData = await getStudentGradeSheet(schoolId, studentId, studentClassId);

        if (!gradeSheetData) {
          setGradeSheet(null);
          setTemplate(null);
          setLoading(false);
          return;
        }

        setGradeSheet(gradeSheetData);

        // Load the full template details
        if (gradeSheetData.templateId) {
          const templateDoc = await getDoc(doc(db, 'spreadsheetTemplates', gradeSheetData.templateId));
          
          if (templateDoc.exists()) {
            setTemplate({
              id: templateDoc.id,
              ...templateDoc.data(),
            });
          } else {
            console.warn(`Template ${gradeSheetData.templateId} not found`);
            setError('Assigned template not found');
          }
        }
      } catch (err) {
        console.error('Error loading student grade sheet:', err);
        setError(err instanceof Error ? err.message : 'Failed to load grade sheet');
      } finally {
        setLoading(false);
      }
    };

    loadGradeSheet();
  }, [schoolId, studentId, studentClassId]);

  return {
    gradeSheet,
    template,
    loading,
    error,
    hasAssignedTemplate: !!gradeSheet && !!template,
  };
};
