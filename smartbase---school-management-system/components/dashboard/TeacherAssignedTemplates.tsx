import React, { useState, useEffect } from 'react';
import { useAuth } from '../../src/context/AuthContext';
import { useTemplateAssignments, TemplateAssignment } from '../../hooks/useTemplateAssignments';
import { useSpreadsheetTemplates } from '../../hooks/useSpreadsheetTemplates';
import { useUsers } from '../../hooks/useUsers';
import { useGradeSubmissions } from '../../hooks/useGradeSubmissions';
import { TemplateDesigner } from './academics/TemplateDesigner';
import { CanvasElement } from '../../types/academics';
import toast from 'react-hot-toast';

export const TeacherAssignedTemplates: React.FC = () => {
  const { user } = useAuth();
  const schoolId = user?.schoolId || null;
  const teacherId = user?.uid || null;

  const { assignments, loading: assignmentsLoading, updateAssignment } = useTemplateAssignments({
    schoolId,
    instructorId: teacherId,
    realtime: true,
  });
  const { templates } = useSpreadsheetTemplates({ schoolId, isActive: true, realtime: true });
  const { users } = useUsers({ schoolId });
  const { submissions } = useGradeSubmissions({ schoolId, instructorId: teacherId, realtime: true });

  const [selectedAssignment, setSelectedAssignment] = useState<TemplateAssignment | null>(null);
  const [templateElements, setTemplateElements] = useState<CanvasElement[]>([]);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    // @ts-ignore
    if (window.feather) {
      // @ts-ignore
      window.feather.replace();
    }
  }, [selectedAssignment]);

  const handleOpenAssignment = async (assignment: TemplateAssignment) => {
    console.log('📂 Opening assignment:', assignment);
    console.log('🎨 Template elements in assignment:', assignment.templateElements);
    
    // First, try to get elements from the assignment itself (preferred)
    let elements: CanvasElement[] = [];
    
    if (assignment.templateElements && Array.isArray(assignment.templateElements)) {
      elements = assignment.templateElements;
      console.log('✅ Using template elements from assignment:', elements.length, 'elements');
    } else {
      // Fallback: load from template library
      const template = templates.find(t => t.id === assignment.templateId);
      if (template && template.elements) {
        elements = template.elements;
        console.log('ℹ️ Loaded template elements from library:', elements.length, 'elements');
      } else {
        console.warn('⚠️ No template elements found in assignment or library');
        toast.error('Template design not found');
        return;
      }
    }

    // Get students for this class
    const classStudents = users.filter(
      (u: any) => u.role === 'student' && u.classId === assignment.classId
    );

    if (classStudents.length === 0) {
      toast.error('No students found in this class');
      return;
    }

    console.log('👥 Students in class:', classStudents.length);
    console.log('📝 Opening template for grade entry with', elements.length, 'elements');

    setTemplateElements(elements);
    setSelectedAssignment(assignment);
    setIsEditing(true);

    // Update assignment status to in-progress
    if (assignment.status === 'assigned') {
      try {
        await updateAssignment(assignment.id, { status: 'in-progress' });
      } catch (error) {
        console.error('Error updating assignment status:', error);
      }
    }
  };

  const handleSaveTemplate = async (updatedElements: CanvasElement[]) => {
    if (!selectedAssignment) return;

    console.log('💾 Saving template with updated elements:', updatedElements.length);
    setTemplateElements(updatedElements);
    
    // Update the assignment with the modified elements
    try {
      await updateAssignment(selectedAssignment.id, { 
        templateElements: updatedElements,
        status: 'in-progress',
      });
      toast.success('Template saved successfully!');
    } catch (error) {
      console.error('Error saving template:', error);
      toast.error('Failed to save template');
    }
  };

  const handleSubmitTemplate = async () => {
    if (!selectedAssignment) return;

    try {
      // Save final version and update status to submitted
      await updateAssignment(selectedAssignment.id, { 
        templateElements: templateElements,
        status: 'submitted',
      });
      toast.success('Template submitted successfully!');
      setSelectedAssignment(null);
      setTemplateElements([]);
      setIsEditing(false);
    } catch (error) {
      console.error('Error submitting template:', error);
      toast.error('Failed to submit template');
    }
  };

  const handleCloseTemplate = () => {
    setSelectedAssignment(null);
    setTemplateElements([]);
    setIsEditing(false);
  };

  if (assignmentsLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // If editing template, show it
  if (selectedAssignment && isEditing) {
    return (
      <div className="flex flex-col h-full -m-6">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={handleCloseTemplate}
              className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Assignments
            </button>
            
            <div className="border-l border-gray-300 dark:border-gray-600 pl-4">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                {selectedAssignment.templateName}
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {selectedAssignment.subject} - {selectedAssignment.className} | {selectedAssignment.academicYear}
              </p>
            </div>
          </div>

          <button
            onClick={handleSubmitTemplate}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Submit Grades
          </button>
        </div>

        {/* Info Banner */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border-b border-blue-200 dark:border-blue-800 px-4 py-3">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="text-sm font-semibold text-blue-900 dark:text-blue-100">
                You can edit this template to enter grades for your students.
              </p>
              <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                Click on text elements to edit, double-click tables to enter data, and use the toolbar to add or modify elements.
                Don't forget to save your changes regularly using Ctrl+S or the Save button.
              </p>
            </div>
          </div>
        </div>

        {/* Template Designer - Full Screen */}
        <div className="flex-1 overflow-hidden">
          {templateElements.length > 0 ? (
            <TemplateDesigner
              initialElements={templateElements}
              onSave={handleSaveTemplate}
              readOnly={false}
              templateName={selectedAssignment.templateName}
              schoolId={schoolId}
            />
          ) : (
            <div className="flex items-center justify-center h-full bg-gray-50 dark:bg-gray-900">
              <div className="text-center p-12">
                <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  No Template Design Available
                </h3>
                <p className="text-gray-500 dark:text-gray-400">
                  This template doesn't have a design yet. Please contact your admin.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const activeAssignments = assignments.filter(a => a.status === 'assigned' || a.status === 'in-progress');
  const completedAssignments = assignments.filter(a => a.status === 'completed');

  // Check if this assignment has been submitted
  const getSubmissionStatus = (assignmentId: string) => {
    const submission = submissions.find(s => s.classId === assignments.find(a => a.id === assignmentId)?.classId);
    return submission?.status;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">My Assigned Templates</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Complete grade sheets assigned to you by the admin
        </p>
      </div>

      {/* Active Assignments */}
      {activeAssignments.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Active Assignments ({activeAssignments.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeAssignments.map((assignment) => (
              <div
                key={assignment.id}
                className="bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-lg transition-shadow p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {assignment.templateName}
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {assignment.subject} - {assignment.className}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    assignment.status === 'in-progress'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {assignment.status === 'in-progress' ? 'In Progress' : 'New'}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                    <i data-feather="calendar" className="w-4 h-4 mr-2"></i>
                    {assignment.academicYear}
                  </div>
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                    <i data-feather="user" className="w-4 h-4 mr-2"></i>
                    Assigned by: {assignment.assignedByName || 'Admin'}
                  </div>
                  {assignment.notes && (
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <i data-feather="message-circle" className="w-4 h-4 mr-2"></i>
                      {assignment.notes}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => handleOpenAssignment(assignment)}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  {assignment.status === 'in-progress' ? 'Continue Working' : 'Start Working'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Completed Assignments */}
      {completedAssignments.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Completed Assignments ({completedAssignments.length})
          </h3>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Template
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Class & Subject
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Submitted
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {completedAssignments.map((assignment) => {
                  const submissionStatus = getSubmissionStatus(assignment.id);
                  return (
                    <tr key={assignment.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                        {assignment.templateName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                        {assignment.className} - {assignment.subject}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          submissionStatus === 'confirmed'
                            ? 'bg-green-100 text-green-800'
                            : submissionStatus === 'rejected'
                            ? 'bg-red-100 text-red-800'
                            : submissionStatus === 'published'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {submissionStatus === 'confirmed'
                            ? 'Approved'
                            : submissionStatus === 'rejected'
                            ? 'Rejected'
                            : submissionStatus === 'published'
                            ? 'Published'
                            : 'Under Review'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                        {new Date(assignment.updatedAt || assignment.assignedAt).toLocaleDateString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty State */}
      {assignments.length === 0 && (
        <div className="text-center py-12">
          <i data-feather="inbox" className="w-16 h-16 mx-auto text-gray-400 mb-4"></i>
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
            No Assignments Yet
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            You don't have any grade sheet assignments yet. Check back later or contact your admin.
          </p>
        </div>
      )}
    </div>
  );
};

export default TeacherAssignedTemplates;
