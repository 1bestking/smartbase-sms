import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getTeacherTemplateAssignments, saveTemplateEdits } from '../../../services/teacherTemplateService';
import { TemplateDesigner } from '../dashboard/academics/TemplateDesigner';
import toast from 'react-hot-toast';

interface AssignedTemplateViewProps {
  classId: string;
  className: string;
  subjectName: string;
  onClose: () => void;
}

export const AssignedTemplateView: React.FC<AssignedTemplateViewProps> = ({
  classId,
  className,
  subjectName,
  onClose,
}) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [templateAssignment, setTemplateAssignment] = useState<any>(null);
  const [currentElements, setCurrentElements] = useState<any[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user?.uid && user?.schoolId) {
      loadTemplateAssignment();
    }
  }, [user, classId, subjectName]);

  const loadTemplateAssignment = async () => {
    try {
      setLoading(true);
      const assignments = await getTeacherTemplateAssignments(
        user?.schoolId || '',
        user?.uid || ''
      );

      // Find assignment matching this class and subject
      const matchingAssignment = assignments.find(
        (assignment) =>
          assignment.classId === classId &&
          assignment.subject === subjectName
      );

      if (matchingAssignment) {
        setTemplateAssignment(matchingAssignment);
        // Use edited elements if available, otherwise use original template elements
        setCurrentElements(matchingAssignment.editedElements || matchingAssignment.elements);
      } else {
        toast.error('No template assigned for this subject. Please contact your administrator.');
      }
    } catch (error) {
      console.error('Error loading template assignment:', error);
      toast.error('Failed to load template');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (elements: any[]) => {
    if (!templateAssignment) return;

    try {
      setIsSaving(true);
      await saveTemplateEdits(
        templateAssignment.id,
        elements,
        user?.uid || '',
        user?.displayName || user?.email || 'Teacher'
      );

      setCurrentElements(elements);
      toast.success('Template saved successfully!');
    } catch (error) {
      console.error('Error saving template:', error);
      toast.error('Failed to save template');
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-slate-800 z-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading your template...</p>
        </div>
      </div>
    );
  }

  if (!templateAssignment) {
    return (
      <div className="fixed inset-0 bg-slate-800 z-50 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-neutral-800 rounded-2xl shadow-2xl max-w-md w-full p-8 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full mb-4">
            <svg
              className="w-10 h-10 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-neutral-900 dark:text-white mb-2">
            No Template Assigned
          </h3>
          <p className="text-neutral-600 dark:text-neutral-400 mb-6">
            No grading template has been assigned for {subjectName} in {className}. Please contact
            your administrator to assign a template.
          </p>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-slate-800 z-50">
      <div className="h-full w-full relative">
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-50 bg-slate-900 bg-opacity-95 backdrop-blur-sm border-b border-slate-700 p-4">
          <div className="flex items-center justify-between max-w-7xl mx-auto">
            <div>
              <h2 className="text-xl font-bold text-white">
                {templateAssignment.templateName}
              </h2>
              <p className="text-sm text-slate-300">
                {className} • {subjectName}
                {templateAssignment.status && (
                  <span
                    className={`ml-3 px-2 py-0.5 rounded-full text-xs ${
                      templateAssignment.status === 'completed'
                        ? 'bg-green-500/20 text-green-300'
                        : templateAssignment.status === 'in-progress'
                        ? 'bg-yellow-500/20 text-yellow-300'
                        : 'bg-blue-500/20 text-blue-300'
                    }`}
                  >
                    {templateAssignment.status === 'assigned' && '📋 Assigned'}
                    {templateAssignment.status === 'in-progress' && '✏️ In Progress'}
                    {templateAssignment.status === 'completed' && '✅ Completed'}
                  </span>
                )}
              </p>
            </div>
            <div className="flex items-center space-x-3">
              {isSaving && (
                <span className="text-sm text-slate-300 flex items-center">
                  <svg
                    className="animate-spin h-4 w-4 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Saving...
                </span>
              )}
              <button
                onClick={onClose}
                className="bg-white dark:bg-neutral-700 rounded-full p-2 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-neutral-600 shadow-lg transition-colors"
                title="Close"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Template Designer */}
        <div className="bg-slate-100 dark:bg-slate-900 h-full w-full overflow-auto pt-20">
          <TemplateDesigner
            key={templateAssignment.id}
            initialElements={currentElements}
            onSave={handleSave}
            templateName={templateAssignment.templateName}
            readOnly={false}
          />
        </div>

        {/* Info Box */}
        <div className="absolute bottom-6 left-6 bg-white dark:bg-neutral-800 rounded-xl shadow-2xl p-4 max-w-sm border border-neutral-200 dark:border-neutral-700">
          <h4 className="font-bold text-neutral-900 dark:text-white mb-2">
            📊 Grade Entry Instructions
          </h4>
          <ul className="text-sm text-neutral-600 dark:text-neutral-400 space-y-1">
            <li>• Click on cells to enter student names and grades</li>
            <li>• Changes are auto-saved as you work</li>
            <li>• Use this template to maintain consistent grading</li>
            <li>• Export or print when complete</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AssignedTemplateView;
