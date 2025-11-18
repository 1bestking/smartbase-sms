import React, { useState, useEffect } from 'react';
import { MasterGradeSheetTemplate } from '../../types/academics';
import { getTeacherAssignedTemplates, getStudentsInClass, submitGradeSheet } from '../../services/academicManagementService';
import Spinner from '../ui/Spinner';
import toast from 'react-hot-toast';

interface TeacherAssignedTemplatesViewProps {
  schoolId: string;
  teacherId: string;
  teacherName: string;
}

interface StudentGrade {
  studentId: string;
  studentName: string;
  grades: { [key: string]: number | string };
}

const TeacherAssignedTemplatesView: React.FC<TeacherAssignedTemplatesViewProps> = ({
  schoolId,
  teacherId,
  teacherName
}) => {
  const [templates, setTemplates] = useState<MasterGradeSheetTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState<MasterGradeSheetTemplate | null>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [studentGrades, setStudentGrades] = useState<StudentGrade[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // Grade columns (simplified for demo - in production, extract from template)
  const gradeColumns = [
    { id: 'quiz1', name: 'Quiz 1', maxValue: 10 },
    { id: 'quiz2', name: 'Quiz 2', maxValue: 10 },
    { id: 'midterm', name: 'Midterm', maxValue: 30 },
    { id: 'final', name: 'Final Exam', maxValue: 50 }
  ];

  useEffect(() => {
    loadTemplates();
  }, [schoolId, teacherId]);

  useEffect(() => {
    if (selectedTemplate) {
      loadStudents();
    }
  }, [selectedTemplate]);

  const loadTemplates = async () => {
    setLoading(true);
    try {
      const assignedTemplates = await getTeacherAssignedTemplates(schoolId, teacherId);
      setTemplates(assignedTemplates);
      
      if (assignedTemplates.length > 0 && !selectedTemplate) {
        setSelectedTemplate(assignedTemplates[0]);
      }
    } catch (error) {
      console.error('Error loading templates:', error);
      toast.error('Failed to load assigned templates');
    } finally {
      setLoading(false);
    }
  };

  const loadStudents = async () => {
    if (!selectedTemplate) return;

    try {
      const classStudents = await getStudentsInClass(schoolId, selectedTemplate.classId);
      setStudents(classStudents);

      // Initialize grade data
      const initialGrades: StudentGrade[] = classStudents.map(student => ({
        studentId: student.id,
        studentName: student.name || `${student.firstName} ${student.lastName}`,
        grades: {}
      }));
      setStudentGrades(initialGrades);
    } catch (error) {
      console.error('Error loading students:', error);
      toast.error('Failed to load students');
    }
  };

  const updateGrade = (studentId: string, columnId: string, value: string) => {
    setStudentGrades(prev =>
      prev.map(sg =>
        sg.studentId === studentId
          ? { ...sg, grades: { ...sg.grades, [columnId]: value } }
          : sg
      )
    );
  };

  const calculateTotal = (grades: { [key: string]: number | string }): number => {
    return gradeColumns.reduce((sum, col) => {
      const value = parseFloat(grades[col.id] as string) || 0;
      return sum + value;
    }, 0);
  };

  const handleSubmit = async () => {
    if (!selectedTemplate) return;

    // Validation
    let hasEmptyGrades = false;
    for (const sg of studentGrades) {
      for (const col of gradeColumns) {
        if (!sg.grades[col.id]) {
          hasEmptyGrades = true;
          break;
        }
      }
      if (hasEmptyGrades) break;
    }

    if (hasEmptyGrades) {
      const proceed = window.confirm(
        'Some grades are missing. Do you want to submit anyway?'
      );
      if (!proceed) return;
    }

    setSubmitting(true);
    try {
      // Calculate totals
      const gradesWithTotals = studentGrades.map(sg => ({
        ...sg,
        total: calculateTotal(sg.grades),
        average: calculateTotal(sg.grades) / gradeColumns.reduce((sum, col) => sum + col.maxValue, 0) * 100
      }));

      await submitGradeSheet({
        schoolId,
        templateId: selectedTemplate.id,
        teacherId,
        teacherName,
        classId: selectedTemplate.classId,
        className: selectedTemplate.className,
        grade: selectedTemplate.grade,
        subjectId: selectedTemplate.subjectId,
        subjectName: selectedTemplate.subjectName,
        studentGrades: gradesWithTotals
      });

      toast.success('Grades submitted successfully!');
      loadTemplates(); // Reload to update status
    } catch (error) {
      console.error('Error submitting grades:', error);
      toast.error('Failed to submit grades');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (templates.length === 0) {
    return (
      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow p-8 text-center">
        <div className="text-6xl mb-4">📋</div>
        <h3 className="text-xl font-semibold text-neutral-900 dark:text-white mb-2">
          No Templates Assigned
        </h3>
        <p className="text-neutral-600 dark:text-neutral-400">
          You don't have any Master Grade Sheet templates assigned yet.
        </p>
        <p className="text-sm text-neutral-500 dark:text-neutral-500 mt-2">
          Please contact your administrator to assign templates to your classes.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Template Selector */}
      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow p-6">
        <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
          Select Template
        </label>
        <select
          value={selectedTemplate?.id || ''}
          onChange={(e) => {
            const template = templates.find(t => t.id === e.target.value);
            setSelectedTemplate(template || null);
          }}
          className="w-full px-4 py-2 border border-neutral-300 dark:border-neutral-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-neutral-700 dark:text-white"
        >
          {templates.map((template) => (
            <option key={template.id} value={template.id}>
              {template.className} - {template.subjectName} ({template.status})
            </option>
          ))}
        </select>
      </div>

      {/* Template Info */}
      {selectedTemplate && (
        <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg shadow p-6 text-white">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="text-sm opacity-90">Class</div>
              <div className="text-xl font-bold">{selectedTemplate.className}</div>
            </div>
            <div>
              <div className="text-sm opacity-90">Subject</div>
              <div className="text-xl font-bold">{selectedTemplate.subjectName}</div>
            </div>
            <div>
              <div className="text-sm opacity-90">Status</div>
              <div className="text-xl font-bold capitalize">{selectedTemplate.status}</div>
            </div>
          </div>
        </div>
      )}

      {/* Grade Entry Table */}
      {selectedTemplate && students.length > 0 && (
        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-neutral-100 dark:bg-neutral-700">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-neutral-900 dark:text-white">
                    Student Name
                  </th>
                  {gradeColumns.map(col => (
                    <th key={col.id} className="px-4 py-3 text-center text-sm font-semibold text-neutral-900 dark:text-white">
                      {col.name}
                      <div className="text-xs font-normal text-neutral-600 dark:text-neutral-400">
                        (Max: {col.maxValue})
                      </div>
                    </th>
                  ))}
                  <th className="px-4 py-3 text-center text-sm font-semibold text-neutral-900 dark:text-white">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-700">
                {studentGrades.map((studentGrade, index) => (
                  <tr key={studentGrade.studentId} className={index % 2 === 0 ? 'bg-white dark:bg-neutral-800' : 'bg-neutral-50 dark:bg-neutral-750'}>
                    <td className="px-4 py-3 text-sm text-neutral-900 dark:text-white font-medium">
                      {studentGrade.studentName}
                    </td>
                    {gradeColumns.map(col => (
                      <td key={col.id} className="px-4 py-3">
                        <input
                          type="number"
                          min="0"
                          max={col.maxValue}
                          value={studentGrade.grades[col.id] || ''}
                          onChange={(e) => updateGrade(studentGrade.studentId, col.id, e.target.value)}
                          disabled={selectedTemplate.status === 'submitted'}
                          className="w-20 px-2 py-1 border border-neutral-300 dark:border-neutral-600 rounded text-center focus:ring-2 focus:ring-primary-500 dark:bg-neutral-700 dark:text-white disabled:bg-neutral-100 dark:disabled:bg-neutral-600 disabled:cursor-not-allowed"
                          placeholder="0"
                        />
                      </td>
                    ))}
                    <td className="px-4 py-3 text-center text-sm font-bold text-primary-600 dark:text-primary-400">
                      {calculateTotal(studentGrade.grades).toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Submit Button */}
          {selectedTemplate.status !== 'submitted' && (
            <div className="p-6 bg-neutral-50 dark:bg-neutral-750 border-t border-neutral-200 dark:border-neutral-700">
              <div className="flex items-center justify-between">
                <div className="text-sm text-neutral-600 dark:text-neutral-400">
                  <p>{students.length} student(s)</p>
                  <p className="text-xs mt-1">Fill in all grades and click submit when ready</p>
                </div>
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  {submitting ? 'Submitting...' : 'Submit Grades'}
                </button>
              </div>
            </div>
          )}

          {selectedTemplate.status === 'submitted' && (
            <div className="p-6 bg-green-50 dark:bg-green-900/20 border-t border-green-200 dark:border-green-800">
              <div className="flex items-center text-green-800 dark:text-green-200">
                <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="font-semibold">Grades Submitted</p>
                  <p className="text-sm">This grade sheet has been submitted to the admin for review.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TeacherAssignedTemplatesView;
