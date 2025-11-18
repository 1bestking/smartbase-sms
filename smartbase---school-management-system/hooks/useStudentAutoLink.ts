import { useCallback } from 'react';
import { autoLinkStudentToTeachers } from '../services/academicManagementService';
import toast from 'react-hot-toast';

/**
 * Hook to automatically link students to teachers when they are created/assigned to a class
 */
export const useStudentAutoLink = () => {
  const linkStudentToTeacher = useCallback(async (
    studentId: string,
    schoolId: string,
    grade: number
  ): Promise<boolean> => {
    try {
      const classId = `grade-${grade}`;
      
      await autoLinkStudentToTeachers(
        studentId,
        schoolId,
        classId,
        grade
      );
      
      console.log(`✅ Student ${studentId} auto-linked to teachers in ${classId}`);
      return true;
    } catch (error) {
      console.error('Error auto-linking student:', error);
      // Don't throw error - auto-linking is optional
      // Just log the warning
      console.warn('Student was created but could not be auto-linked to teachers. Admin can manually assign later.');
      return false;
    }
  }, []);

  return {
    linkStudentToTeacher
  };
};
