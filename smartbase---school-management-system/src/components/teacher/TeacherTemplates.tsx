import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSpreadsheetTemplates } from '../../../hooks/useSpreadsheetTemplates';
import { TemplateDesigner } from '../../../components/dashboard/academics/TemplateDesigner';
import { useTeacherAssignments } from '../../../hooks/useTeacherAssignments';
import { assignTemplateToClass, checkTemplateExistsForClass } from '../../../services/teacherTemplateService';
import toast from 'react-hot-toast';

export const TeacherTemplates: React.FC = () => {
  const { user } = useAuth();
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // Assignment modal states
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [templateToAssign, setTemplateToAssign] = useState<any>(null);
  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
  const [selectedSubjects, setSelectedSubjects] = useState<Record<string, string[]>>({});
  const [assigning, setAssigning] = useState(false);

  // Fetch all active templates for this school from Firebase
  const { templates: allTemplates, loading } = useSpreadsheetTemplates({
    schoolId: user?.schoolId,
    isActive: true,
    realtime: true,
  });
  
  // Fetch teacher's assigned classes
  const { assignedClasses, loading: classesLoading } = useTeacherAssignments(
    user?.uid,
    user?.schoolId
  );

  // --- REFACTORED: Correctly filter for visible templates ONLY ---
  const visibleTemplates = allTemplates.filter(
    (template) => template.visibility === 'visible'
  );

  // Debug info - helps diagnose visibility issues
  useEffect(() => {
    console.log('=== TEACHER TEMPLATES DEBUG (Refactored) ===');
    console.log('Teacher User:', user);
    console.log('School ID:', user?.schoolId);
    console.log('Firebase Collection: spreadsheetTemplates');
    console.log('Total templates from Firebase:', allTemplates.length);
    console.log('Filtering for: visibility === \'visible\'');
    console.log('Visible templates count:', visibleTemplates.length);
    console.log('All templates:', allTemplates.map(t => ({
      id: t.id,
      name: t.name,
      visibility: t.visibility,
      isActive: t.isActive,
    })));
    console.log('===============================');
  }, [allTemplates, visibleTemplates, user]);

  const openPreview = (template: any) => {
    setSelectedTemplate(template);
    setIsPreviewing(true);
    setIsEditing(false);
  };
  
  const openEditor = (template: any) => {
    setSelectedTemplate(template);
    setIsEditing(true);
    setIsPreviewing(false);
  };

  const closePreview = () => {
    setSelectedTemplate(null);
    setIsPreviewing(false);
    setIsEditing(false);
  };
  
  const openAssignModal = (template: any) => {
    setTemplateToAssign(template);
    setShowAssignModal(true);
    setSelectedClasses([]);
    setSelectedSubjects({});
  };
  
  const handleClassToggle = (classId: string) => {
    setSelectedClasses(prev => {
      const newSelection = prev.includes(classId)
        ? prev.filter(id => id !== classId)
        : [...prev, classId];
      
      // If class is deselected, remove its subjects
      if (!newSelection.includes(classId)) {
        const newSubjects = { ...selectedSubjects };
        delete newSubjects[classId];
        setSelectedSubjects(newSubjects);
      }
      
      return newSelection;
    });
  };
  
  const handleSubjectToggle = (classId: string, subjectId: string) => {
    setSelectedSubjects(prev => {
      const classSubjects = prev[classId] || [];
      const newClassSubjects = classSubjects.includes(subjectId)
        ? classSubjects.filter(id => id !== subjectId)
        : [...classSubjects, subjectId];
      
      return {
        ...prev,
        [classId]: newClassSubjects
      };
    });
  };
  
  const handleSelectAllSubjects = (classId: string, allSubjectIds: string[]) => {
    setSelectedSubjects(prev => ({
      ...prev,
      [classId]: allSubjectIds
    }));
  };
  
  const handleAssignTemplate = async () => {
    if (!templateToAssign || selectedClasses.length === 0) {
      toast.error('Please select at least one class');
      return;
    }
    
    // Validate that each selected class has at least one subject selected
    const classesWithoutSubjects = selectedClasses.filter(
      classId => !selectedSubjects[classId] || selectedSubjects[classId].length === 0
    );
    
    if (classesWithoutSubjects.length > 0) {
      toast.error('Please select at least one subject for each selected class');
      return;
    }
    
    setAssigning(true);
    
    try {
      let successCount = 0;
      let existsCount = 0;
      
      for (const classId of selectedClasses) {
        const classInfo = assignedClasses.find(c => c.classId === classId);
        if (!classInfo) continue;
        
        // Check if template already exists for this class
        const exists = await checkTemplateExistsForClass(
          user?.schoolId || '',
          classId,
          templateToAssign.id
        );
        
        if (exists) {
          existsCount++;
          toast.error(
            `Template "${templateToAssign.name}" is already assigned to ${classInfo.className}`
          );
          continue;
        }
        
        // Get selected subjects for this class
        const classSubjectIds = selectedSubjects[classId] || [];
        const subjectNames = classInfo.subjects
          .filter(s => classSubjectIds.includes(s.subjectId))
          .map(s => s.subjectName)
          .join(', ');
        
        // Assign template to class
        await assignTemplateToClass(
          user?.schoolId || '',
          templateToAssign.id,
          templateToAssign.name,
          user?.uid || '',
          user?.displayName || user?.email || 'Teacher',
          classId,
          classInfo.className,
          classInfo.grade,
          subjectNames,
          templateToAssign.elements || []
        );
        
        successCount++;
      }
      
      if (successCount > 0) {
        toast.success(
          `Template "${templateToAssign.name}" successfully assigned to ${successCount} class(es)!`
        );
      }
      
      setShowAssignModal(false);
      setTemplateToAssign(null);
      setSelectedClasses([]);
      setSelectedSubjects({});
    } catch (error: any) {
      console.error('Error assigning template:', error);
      toast.error('Failed to assign template: ' + error.message);
    } finally {
      setAssigning(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Show full-screen preview (read-only)
  if (isPreviewing && selectedTemplate) {
    return (
      <div className="fixed inset-0 bg-slate-800 z-50">
        <div className="h-full w-full relative">
          <button
            onClick={closePreview}
            className="absolute top-4 right-4 z-50 bg-white rounded-full p-2 text-slate-700 hover:bg-slate-200 shadow-lg"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <div className="bg-slate-100 h-full w-full overflow-auto">
            <TemplateDesigner
              key={selectedTemplate.id}
              initialElements={selectedTemplate.elements}
              onSave={() => {}}
              readOnly={true}
              templateName={selectedTemplate.name}
            />
          </div>
        </div>
      </div>
    );
  }
  
  // Show full-screen editor (editable)
  if (isEditing && selectedTemplate) {
    return (
      <div className="fixed inset-0 bg-slate-800 z-50">
        <div className="h-full w-full relative">
          <button
            onClick={closePreview}
            className="absolute top-4 right-4 z-50 bg-white rounded-full p-2 text-slate-700 hover:bg-slate-200 shadow-lg"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <div className="bg-slate-100 h-full w-full overflow-auto">
            <TemplateDesigner
              key={selectedTemplate.id}
              initialElements={selectedTemplate.elements}
              onSave={(elements) => {
                console.log('Template saved with', elements.length, 'elements');
                // In production, save to teacher's workspace
                closePreview();
              }}
              templateName={selectedTemplate.name}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Refactored Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Available Templates</h2>
        <p className="text-gray-600">
          Showing templates made visible by your school admin. Contact admin to request more templates.
        </p>
      </div>

      {/* Refactored Debug Info Card */}
      {process.env.NODE_ENV === 'development' && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="font-semibold text-yellow-900 mb-2">🔧 Refactored Connection - Debug Info</h3>
          <div className="text-sm text-yellow-800 space-y-1">
            <p><strong>Status:</strong> Actively filtering for `visibility: 'visible'`</p>
            <p><strong>School ID:</strong> <code className="bg-yellow-100 px-2 py-0.5 rounded">{user?.schoolId || 'Not set'}</code></p>
            <p><strong>Total Admin Templates Found:</strong> {allTemplates.length}</p>
            <p><strong>Visible Templates Displayed:</strong> {visibleTemplates.length}</p>
          </div>
        </div>
      )}

      {/* Templates Grid */}
      {visibleTemplates.length === 0 ? (
        <div className="text-center py-20 px-4">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full mb-6">
            <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-slate-800 mb-3">No Templates Available</h3>
          <p className="text-base text-slate-600 max-w-md mx-auto mb-6">
            Your school admin hasn't made any templates visible yet. Please contact your admin to enable template access.
          </p>
          {allTemplates.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 max-w-md mx-auto">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> {allTemplates.length} template(s) exist but are currently blocked from teacher access.
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {visibleTemplates.map((template) => (
            <div
              key={template.id}
              className="bg-white rounded-2xl shadow-lg overflow-hidden group transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 border border-slate-100"
            >
              {/* Template Preview */}
              <div className="relative bg-gradient-to-br from-slate-100 to-slate-200 aspect-[1/1.414] flex items-center justify-center overflow-hidden">
                {template.previewImage ? (
                  <img
                    src={template.previewImage}
                    alt={template.name}
                    className="object-contain w-full h-full transition-transform duration-300 group-hover:scale-110"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-slate-400">
                    <svg className="w-16 h-16 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span className="text-sm">No Preview</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>

              {/* Template Info */}
              <div className="p-5">
                <h3 className="font-bold text-lg text-slate-800 truncate mb-2">
                  {template.name}
                </h3>
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 capitalize">
                    <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    {template.type} Sheet
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                    ✓ Available
                  </span>
                </div>
                {template.createdByName && (
                  <p className="text-sm text-gray-600 mb-4">
                    Created by: {template.createdByName}
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="px-5 pb-5 pt-2 space-y-2">
                <button
                  onClick={() => openPreview(template)}
                  className="w-full text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 px-4 py-2.5 rounded-xl transition-all transform hover:scale-105 shadow-md"
                >
                  <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  Preview
                </button>
                <button
                  onClick={() => openEditor(template)}
                  className="w-full text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 px-4 py-2.5 rounded-xl transition-all transform hover:scale-105 shadow-md"
                >
                  <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Edit Template
                </button>
                <button
                  onClick={() => openAssignModal(template)}
                  className="w-full text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 px-4 py-2.5 rounded-xl transition-all transform hover:scale-105 shadow-md"
                >
                  <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                  Assign to Class
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* Assignment Modal */}
      {showAssignModal && templateToAssign && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[85vh] overflow-y-auto">
            <div className="p-6">
              {/* Modal Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    Assign Template: {templateToAssign.name}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Select classes and subjects to assign this template
                  </p>
                </div>
                <button
                  onClick={() => setShowAssignModal(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Classes and Subjects Selection */}
              <div className="space-y-4 mb-6">
                {classesLoading ? (
                  <div className="text-center py-8 text-slate-500">Loading your classes...</div>
                ) : assignedClasses.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-5xl mb-3">📚</div>
                    <p className="text-slate-600">You don't have any assigned classes yet.</p>
                  </div>
                ) : (
                  assignedClasses.map(classInfo => {
                    const isClassSelected = selectedClasses.includes(classInfo.classId);
                    const selectedSubjectIds = selectedSubjects[classInfo.classId] || [];
                    const allSubjectIds = classInfo.subjects.map(s => s.subjectId);
                    const allSelected = selectedSubjectIds.length === allSubjectIds.length && allSubjectIds.length > 0;
                    
                    return (
                      <div
                        key={classInfo.classId}
                        className="border-2 border-slate-200 rounded-xl p-4 hover:border-blue-300 transition-colors"
                      >
                        {/* Class Selection */}
                        <label className="flex items-start cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isClassSelected}
                            onChange={() => handleClassToggle(classInfo.classId)}
                            className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500 mt-0.5"
                          />
                          <div className="ml-3 flex-1">
                            <div className="font-bold text-lg text-slate-800">
                              {classInfo.className}
                            </div>
                            <div className="text-sm text-slate-600">
                              Grade {classInfo.grade} • {classInfo.subjects.length} subject(s)
                            </div>
                          </div>
                        </label>
                        
                        {/* Subjects Selection (only shown if class is selected) */}
                        {isClassSelected && (
                          <div className="mt-4 pl-8 space-y-2">
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-sm font-semibold text-slate-700">Select Subjects:</span>
                              <button
                                onClick={() => handleSelectAllSubjects(classInfo.classId, allSubjectIds)}
                                className="text-xs px-3 py-1 bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-colors font-medium"
                              >
                                {allSelected ? '✓ All Selected' : 'Select All'}
                              </button>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {classInfo.subjects.map(subject => (
                                <label
                                  key={subject.subjectId}
                                  className="flex items-center p-2 bg-slate-50 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors"
                                >
                                  <input
                                    type="checkbox"
                                    checked={selectedSubjectIds.includes(subject.subjectId)}
                                    onChange={() => handleSubjectToggle(classInfo.classId, subject.subjectId)}
                                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                  />
                                  <span className="ml-2 text-sm text-slate-700">
                                    {subject.subjectName}
                                  </span>
                                </label>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Modal Footer */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-200">
                <button
                  onClick={() => {
                    setShowAssignModal(false);
                    setTemplateToAssign(null);
                    setSelectedClasses([]);
                    setSelectedSubjects({});
                  }}
                  className="px-6 py-2.5 bg-slate-200 text-slate-700 rounded-xl hover:bg-slate-300 transition-colors font-medium"
                  disabled={assigning}
                >
                  Cancel
                </button>
                <button
                  onClick={handleAssignTemplate}
                  disabled={assigning || selectedClasses.length === 0}
                  className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {assigning ? (
                    <>
                      <svg className="animate-spin h-4 w-4 inline mr-2" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Assigning...
                    </>
                  ) : (
                    `Assign to ${selectedClasses.length} Class(es)`
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherTemplates;
