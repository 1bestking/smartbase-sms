import React, { useState, useEffect } from 'react';
import { ClassAssignment } from '../../types/academics';
import { getTeacherAssignments, assignMasterGradeSheetTemplate } from '../../services/academicManagementService';
import toast from 'react-hot-toast';

interface AssignTemplateFormProps {
  schoolId: string;
  adminId: string;
  teachers: Array<{ id: string; name: string }>;
  templateElements: any[];  // The grade sheet template design
  onSuccess?: () => void;
  onCancel?: () => void;
}

const AssignTemplateForm: React.FC<AssignTemplateFormProps> = ({
  schoolId,
  adminId,
  teachers,
  templateElements,
  onSuccess,
  onCancel
}) => {
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [selectedTeacherName, setSelectedTeacherName] = useState('');
  const [teacherAssignments, setTeacherAssignments] = useState<ClassAssignment[]>([]);
  const [selectedClassIndex, setSelectedClassIndex] = useState<number>(-1);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Load teacher assignments when teacher is selected
  useEffect(() => {
    if (selectedTeacherId) {
      loadTeacherAssignments();
    } else {
      setTeacherAssignments([]);
      setSelectedClassIndex(-1);
      setSelectedSubjectId('');
    }
  }, [selectedTeacherId]);

  const loadTeacherAssignments = async () => {
    setLoading(true);
    try {
      const assignments = await getTeacherAssignments(selectedTeacherId);
      setTeacherAssignments(assignments);
      
      if (assignments.length === 0) {
        toast.error('This teacher has no class assignments yet. Please assign classes first.');
      }
    } catch (error) {
      console.error('Error loading teacher assignments:', error);
      toast.error('Failed to load teacher assignments');
    } finally {
      setLoading(false);
    }
  };

  const handleTeacherChange = (teacherId: string) => {
    const teacher = teachers.find(t => t.id === teacherId);
    setSelectedTeacherId(teacherId);
    setSelectedTeacherName(teacher?.name || '');
    setSelectedClassIndex(-1);
    setSelectedSubjectId('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!selectedTeacherId) {
      toast.error('Please select a teacher');
      return;
    }
    if (selectedClassIndex === -1) {
      toast.error('Please select a class');
      return;
    }
    if (!selectedSubjectId) {
      toast.error('Please select a subject');
      return;
    }

    const selectedClass = teacherAssignments[selectedClassIndex];
    const selectedSubject = selectedClass.subjects.find(s => s.subjectId === selectedSubjectId);

    if (!selectedSubject) {
      toast.error('Invalid subject selection');
      return;
    }

    setSubmitting(true);
    try {
      await assignMasterGradeSheetTemplate({
        schoolId,
        templateName: `Master Grade Sheet - ${selectedClass.className} ${selectedSubject.subjectName}`,
        elements: templateElements,
        assignedTeacherId: selectedTeacherId,
        teacherName: selectedTeacherName,
        classId: selectedClass.classId,
        className: selectedClass.className,
        grade: selectedClass.grade,
        subjectId: selectedSubject.subjectId,
        subjectName: selectedSubject.subjectName,
        assignedBy: adminId
      });

      toast.success(
        `Successfully assigned template to ${selectedTeacherName} for ${selectedClass.className} - ${selectedSubject.subjectName}`
      );
      onSuccess?.();
    } catch (error) {
      console.error('Error assigning template:', error);
      toast.error('Failed to assign template. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedClass = selectedClassIndex >= 0 ? teacherAssignments[selectedClassIndex] : null;

  return (
    <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-lg p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
          Assign Master Grade Sheet Template
        </h2>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
          Select teacher, class, and subject to assign the template
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Teacher Selection */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
            Select Teacher <span className="text-red-500">*</span>
          </label>
          <select
            value={selectedTeacherId}
            onChange={(e) => handleTeacherChange(e.target.value)}
            className="w-full px-4 py-2 border border-neutral-300 dark:border-neutral-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-neutral-700 dark:text-white"
            required
          >
            <option value="">-- Select a Teacher --</option>
            {teachers.map((teacher) => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.name}
              </option>
            ))}
          </select>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-4">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-2">
              Loading teacher assignments...
            </p>
          </div>
        )}

        {/* Class Selection */}
        {!loading && teacherAssignments.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
              Select Class <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedClassIndex}
              onChange={(e) => {
                setSelectedClassIndex(Number(e.target.value));
                setSelectedSubjectId('');
              }}
              className="w-full px-4 py-2 border border-neutral-300 dark:border-neutral-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-neutral-700 dark:text-white"
              required
            >
              <option value={-1}>-- Select a Class --</option>
              {teacherAssignments.map((assignment, index) => (
                <option key={index} value={index}>
                  {assignment.className} ({assignment.subjects.length} subjects)
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Subject Selection */}
        {selectedClass && selectedClass.subjects.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
              Select Subject <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {selectedClass.subjects.map((subject) => (
                <button
                  key={subject.subjectId}
                  type="button"
                  onClick={() => setSelectedSubjectId(subject.subjectId)}
                  className={`px-4 py-3 rounded-lg text-sm font-medium transition-colors text-left ${
                    selectedSubjectId === subject.subjectId
                      ? 'bg-primary-500 text-white'
                      : 'bg-neutral-100 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-600'
                  }`}
                >
                  {subject.subjectName}
                  {selectedSubjectId === subject.subjectId && ' ✓'}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Summary */}
        {selectedClass && selectedSubjectId && (
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
              Assignment Summary
            </h4>
            <dl className="space-y-1 text-sm">
              <div className="flex justify-between">
                <dt className="text-blue-700 dark:text-blue-300">Teacher:</dt>
                <dd className="font-medium text-blue-900 dark:text-blue-100">
                  {selectedTeacherName}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-blue-700 dark:text-blue-300">Class:</dt>
                <dd className="font-medium text-blue-900 dark:text-blue-100">
                  {selectedClass.className}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-blue-700 dark:text-blue-300">Subject:</dt>
                <dd className="font-medium text-blue-900 dark:text-blue-100">
                  {selectedClass.subjects.find(s => s.subjectId === selectedSubjectId)?.subjectName}
                </dd>
              </div>
            </dl>
          </div>
        )}

        {/* Form Actions */}
        <div className="flex items-center justify-end space-x-3 pt-4 border-t border-neutral-200 dark:border-neutral-700">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="px-6 py-2 border border-neutral-300 dark:border-neutral-600 rounded-lg text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-700 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={submitting || !selectedTeacherId || selectedClassIndex === -1 || !selectedSubjectId}
            className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Assigning Template...' : 'Assign Template'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AssignTemplateForm;
