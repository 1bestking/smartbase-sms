import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../src/context/AuthContext';
import { useUsers } from '../../../hooks/useUsers';
import { doc, updateDoc, getDoc, collection, query, where, getDocs, deleteDoc } from 'firebase/firestore';
import { db } from '../../../src/config/firebase';
import toast from 'react-hot-toast';
import { GradeSettingsModal } from './GradeSettingsModal';
import { PublishGradesButton } from './PublishGradesButton';
import { useGradeSheetTemplates, GradeSheetTemplate, GradeColumn } from '../../../hooks/useGradeSheetTemplates';
import { useTemplateAssignments } from '../../../hooks/useTemplateAssignments';

export const TemplateManagement: React.FC = () => {
  const { user } = useAuth();
  const schoolId = user?.schoolId || null;

  const { templates, loading: templatesLoading, createTemplate, updateTemplate, deleteTemplate } = useGradeSheetTemplates({ schoolId, realtime: true });
  const { assignments, loading: assignmentsLoading, createAssignment } = useTemplateAssignments({ schoolId, realtime: true });
  
  // Alias for backwards compatibility
  const assignTemplate = createAssignment;
  const { users } = useUsers({ schoolId });

  const [activeTab, setActiveTab] = useState<'templates' | 'assignments'>('templates');
  const [isCreatingTemplate, setIsCreatingTemplate] = useState(false);
  const [isAssigningTemplate, setIsAssigningTemplate] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<GradeSheetTemplate | null>(null);
  const [showGradeSettings, setShowGradeSettings] = useState(false);

  const teachers = users.filter((u: any) => u.role === 'teacher');
  const classes = Array.from(new Set(users.filter((u: any) => u.classId).map((u: any) => u.classId)));

  // Debug: Log all teachers when they load
  useEffect(() => {
    if (teachers.length > 0) {
      console.log('=== ALL TEACHERS LOADED ===');
      teachers.forEach((teacher: any) => {
        console.log(`Teacher: ${teacher.firstName} ${teacher.lastName}`);
        console.log('  - subjects:', teacher.subjects);
        console.log('  - gradesAssigned:', teacher.gradesAssigned);
      });
    }
  }, [teachers.length]);

  // Create Template Form State
  const [templateForm, setTemplateForm] = useState({
    name: '',
    type: 'master' as 'student' | 'master',
    description: '',
    academicYear: new Date().getFullYear() + '/' + (new Date().getFullYear() + 1),
    columns: [] as GradeColumn[],
  });

  // Assignment Form State
  const [assignmentForm, setAssignmentForm] = useState({
    templateId: '',
    teacherId: '',
    classId: '',
    subject: '',
    academicYear: new Date().getFullYear() + '/' + (new Date().getFullYear() + 1),
    academicTerm: 'First Term',
    dueDate: '',
  });

  // Get selected teacher's classes (grades) and subjects
  const selectedTeacher = teachers.find((t: any) => t.id === assignmentForm.teacherId);
  const [teacherActualClasses, setTeacherActualClasses] = useState<Array<{classId: string; className: string; grade: number}>>([]);
  const teacherSubjects = selectedTeacher?.subjects || [];
  
  // Fetch teacher's actual class assignments from teacherClassSubjects (includes sections)
  useEffect(() => {
    const fetchTeacherClasses = async () => {
      if (!assignmentForm.teacherId || !schoolId) {
        setTeacherActualClasses([]);
        return;
      }
      
      try {
        const q = query(
          collection(db, 'teacherClassSubjects'),
          where('teacherId', '==', assignmentForm.teacherId),
          where('schoolId', '==', schoolId)
        );
        
        const snapshot = await getDocs(q);
        const classesMap = new Map<string, {classId: string; className: string; grade: number}>();
        
        snapshot.docs.forEach(doc => {
          const data = doc.data();
          // Use classId as key to avoid duplicates
          if (!classesMap.has(data.classId)) {
            classesMap.set(data.classId, {
              classId: data.classId,
              className: data.className,
              grade: data.grade
            });
          }
        });
        
        setTeacherActualClasses(Array.from(classesMap.values()));
      } catch (error) {
        console.error('Error fetching teacher classes:', error);
        setTeacherActualClasses([]);
      }
    };
    
    fetchTeacherClasses();
  }, [assignmentForm.teacherId, schoolId]);

  // Debug logging
  useEffect(() => {
    if (selectedTeacher) {
      console.log('Selected Teacher:', selectedTeacher);
      console.log('Teacher Classes (gradesAssigned):', teacherClasses);
      console.log('Teacher Subjects:', teacherSubjects);
    }
  }, [selectedTeacher, teacherClasses, teacherSubjects]);

  const handleToggleVisibility = async (templateId: string, currentVisibility: 'visible' | 'blocked' | undefined) => {
    try {
      const newVisibility = currentVisibility === 'visible' ? 'blocked' : 'visible';
      const templateRef = doc(db, 'gradeSheetTemplates', templateId);
      await updateDoc(templateRef, {
        visibility: newVisibility,
        updatedAt: new Date(),
      });
      
      toast.success(`Template ${newVisibility === 'visible' ? 'made visible' : 'blocked'} for teachers`);
    } catch (error) {
      console.error('Error toggling visibility:', error);
      toast.error('Failed to update template visibility');
    }
  };

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!templateForm.name || templateForm.columns.length === 0) {
      toast.error('Please provide template name and at least one column');
      return;
    }

    try {
      await createTemplate({
        schoolId: schoolId!,
        name: templateForm.name,
        type: templateForm.type,
        description: templateForm.description,
        academicYear: templateForm.academicYear,
        columns: templateForm.columns,
        createdBy: user!.uid,
        createdByName: `${user!.firstName} ${user!.lastName}`,
        isActive: true,
        visibility: 'blocked', // Default to blocked
      });

      toast.success('Template created successfully!');
      setIsCreatingTemplate(false);
      setTemplateForm({
        name: '',
        type: 'master',
        description: '',
        academicYear: new Date().getFullYear() + '/' + (new Date().getFullYear() + 1),
        columns: [],
      });
    } catch (error) {
      console.error('Error creating template:', error);
      toast.error('Failed to create template');
    }
  };

  const handleAssignTemplate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!assignmentForm.templateId || !assignmentForm.teacherId || !assignmentForm.classId) {
      toast.error('Please fill all required fields');
      return;
    }

    const template = templates.find(t => t.id === assignmentForm.templateId);
    const teacher = teachers.find((t: any) => t.id === assignmentForm.teacherId);
    
    if (!template || !teacher) {
      toast.error('Invalid template or teacher');
      return;
    }

    // Find the actual class with correct classId (includes section if any)
    const selectedClassData = teacherActualClasses.find(c => c.classId === assignmentForm.classId);
    
    if (!selectedClassData) {
      toast.error('Invalid class selection');
      return;
    }
    
    const actualClassId = selectedClassData.classId;  // Use actual classId from teacherClassSubjects
    const gradeNumber = selectedClassData.grade;
    
    console.log('📝 Template Assignment:', {
      className: selectedClassData.className,
      actualClassId,
      gradeNumber,
      subject: assignmentForm.subject,
      teacherId: assignmentForm.teacherId
    });

    try {
      // Check for existing assignment to prevent duplicates
      const existingAssignmentQuery = query(
        collection(db, 'templateAssignments'),
        where('schoolId', '==', schoolId!),
        where('instructorId', '==', assignmentForm.teacherId),
        where('classId', '==', actualClassId),  // Use actual classId with section
        where('subject', '==', assignmentForm.subject)
      );
      
      const existingSnapshot = await getDocs(existingAssignmentQuery);
      if (!existingSnapshot.empty) {
        const existingAssignment = existingSnapshot.docs[0].data();
        const existingTemplateId = existingAssignment.templateId;
        
        // If trying to assign the same template, just show info and return
        if (existingTemplateId === assignmentForm.templateId) {
          toast.error('⚠️ This exact template is already assigned to this teacher for this class-subject combination');
          return;
        }
        
        // If different template, offer to replace
        const shouldReplace = confirm(
          `A template "${existingAssignment.templateName || 'Unknown'}" is already assigned.\n\nDo you want to REPLACE it with "${template.name}"?`
        );
        
        if (!shouldReplace) {
          toast.info('Assignment cancelled');
          return;
        }
        
        // Delete the old assignment
        const oldAssignmentId = existingSnapshot.docs[0].id;
        await deleteDoc(doc(db, 'templateAssignments', oldAssignmentId));
        console.log('✅ Deleted old assignment:', oldAssignmentId);
        toast.info('Replacing existing assignment...');
      }
      
      // Fetch the full template with elements from spreadsheetTemplates
      let templateElements: any[] = [];
      try {
        const templateDocRef = doc(db, 'spreadsheetTemplates', assignmentForm.templateId);
        const templateDoc = await getDoc(templateDocRef);
        if (templateDoc.exists()) {
          const templateData = templateDoc.data();
          templateElements = templateData.elements || [];
          console.log('✅ Fetched template elements:', templateElements.length);
        } else {
          console.warn('⚠️ Template document not found in spreadsheetTemplates');
        }
      } catch (err) {
        console.error('❌ Error fetching template elements:', err);
      }

      await assignTemplate({
        schoolId: schoolId!,
        templateId: assignmentForm.templateId,
        templateName: template.name,
        instructorId: assignmentForm.teacherId,  // Changed from teacherId to instructorId
        instructorName: `${teacher.firstName} ${teacher.lastName}`,  // Changed from teacherName to instructorName
        classId: actualClassId,  // Use actual classId from teacherClassSubjects (includes section)
        className: selectedClassData.className,  // Display name with section
        subject: assignmentForm.subject,
        grade: gradeNumber,  // Add grade number
        templateElements: templateElements,  // Include template elements
        academicYear: assignmentForm.academicYear,
        academicTerm: assignmentForm.academicTerm,
        dueDate: assignmentForm.dueDate,
        status: 'assigned',
        assignedBy: user!.uid,
        assignedByName: `${user!.firstName} ${user!.lastName}`,
      });

      toast.success(`Template assigned to ${teacher.firstName} ${teacher.lastName}`);
      setIsAssigningTemplate(false);
      setAssignmentForm({
        templateId: '',
        teacherId: '',
        classId: '',
        subject: '',
        academicYear: new Date().getFullYear() + '/' + (new Date().getFullYear() + 1),
        academicTerm: 'First Term',
        dueDate: '',
      });
    } catch (error) {
      console.error('Error assigning template:', error);
      toast.error('Failed to assign template');
    }
  };

  const addColumn = () => {
    const newColumn: GradeColumn = {
      id: `col-${Date.now()}`,
      name: '',
      weight: 0,
      maxValue: 100,
      minValue: 0,
      isAutoCalculated: false,
    };
    setTemplateForm(prev => ({ ...prev, columns: [...prev.columns, newColumn] }));
  };

  const updateColumn = (index: number, updates: Partial<GradeColumn>) => {
    const newColumns = [...templateForm.columns];
    newColumns[index] = { ...newColumns[index], ...updates };
    setTemplateForm(prev => ({ ...prev, columns: newColumns }));
  };

  const removeColumn = (index: number) => {
    setTemplateForm(prev => ({
      ...prev,
      columns: prev.columns.filter((_, i) => i !== index),
    }));
  };

  useEffect(() => {
    // @ts-ignore
    if (window.feather) {
      // @ts-ignore
      window.feather.replace();
    }
  }, [activeTab, isCreatingTemplate, isAssigningTemplate]);

  if (templatesLoading || assignmentsLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 md:gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-800">Template Management</h2>
          <p className="text-sm md:text-base text-slate-600 mt-1">Create templates and assign them to teachers</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
          <button
            onClick={() => setShowGradeSettings(true)}
            className="w-full sm:w-auto px-3 md:px-4 py-2 text-sm md:text-base bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center"
          >
            <i data-feather="settings" className="w-4 h-4 mr-2"></i>
            Grade Settings
          </button>
          <button
            onClick={() => setIsCreatingTemplate(true)}
            className="w-full sm:w-auto px-3 md:px-4 py-2 text-sm md:text-base bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
          >
            <i data-feather="plus" className="w-4 h-4 mr-2"></i>
            Create Template
          </button>
          <button
            onClick={() => setIsAssigningTemplate(true)}
            className="w-full sm:w-auto px-3 md:px-4 py-2 text-sm md:text-base bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center"
          >
            <i data-feather="user-plus" className="w-4 h-4 mr-2"></i>
            Assign to Teacher
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200 overflow-x-auto">
        <nav className="-mb-px flex space-x-4 md:space-x-8 min-w-max">
          <button
            onClick={() => setActiveTab('templates')}
            className={`py-3 md:py-4 px-1 border-b-2 font-medium text-xs sm:text-sm transition-colors whitespace-nowrap ${
              activeTab === 'templates'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            Templates ({templates.length})
          </button>
          <button
            onClick={() => setActiveTab('assignments')}
            className={`py-3 md:py-4 px-1 border-b-2 font-medium text-xs sm:text-sm transition-colors whitespace-nowrap ${
              activeTab === 'assignments'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            Assignments ({assignments.length})
          </button>
        </nav>
      </div>

      {/* Templates Tab */}
      {activeTab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((template) => (
            <div key={template.id} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-slate-800">{template.name}</h3>
                  <p className="text-sm text-slate-500 mt-1">{template.type === 'master' ? 'Master Sheet' : 'Student Sheet'}</p>
                </div>
                <div className="flex flex-col gap-2 items-end">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    template.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {template.isActive ? 'Active' : 'Inactive'}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    (template as any).visibility === 'visible'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {(template as any).visibility === 'visible' ? '👁️ Visible' : '🚫 Blocked'}
                  </span>
                </div>
              </div>
              {template.description && (
                <p className="text-sm text-slate-600 mb-4">{template.description}</p>
              )}
              <div className="space-y-2">
                <div className="flex items-center text-sm text-slate-600">
                  <i data-feather="calendar" className="w-4 h-4 mr-2"></i>
                  {template.academicYear}
                </div>
                <div className="flex items-center text-sm text-slate-600">
                  <i data-feather="columns" className="w-4 h-4 mr-2"></i>
                  {template.columns.length} columns
                </div>
                <div className="flex items-center text-sm text-slate-600">
                  <i data-feather="user" className="w-4 h-4 mr-2"></i>
                  {template.createdByName || 'Unknown'}
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex space-x-2">
                  <button
                    onClick={() => {
                      setSelectedTemplate(template);
                      setIsAssigningTemplate(true);
                      setAssignmentForm(prev => ({ ...prev, templateId: template.id }));
                    }}
                    className="flex-1 px-3 py-2 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition-colors text-sm font-medium"
                  >
                    Assign
                  </button>
                </div>
                <button
                  onClick={() => handleToggleVisibility(template.id, (template as any).visibility)}
                  className={`w-full px-3 py-2 rounded text-sm font-medium transition-colors ${
                    (template as any).visibility === 'visible'
                      ? 'bg-red-50 hover:bg-red-100 text-red-700'
                      : 'bg-green-50 hover:bg-green-100 text-green-700'
                  }`}
                >
                  {(template as any).visibility === 'visible' ? '🚫 Block from Teachers' : '👁️ Make Visible to Teachers'}
                </button>
                {/* Publish Grades Button for Master Templates */}
                {template.type === 'master' && (
                  <div className="pt-2 border-t border-slate-200">
                    <PublishGradesButton
                      schoolId={schoolId!}
                      classId={(template as any).classId || ''}
                      className={(template as any).className || template.name}
                      templateId={template.id}
                      publishedBy={user!.uid}
                      publishedByName={`${user!.firstName} ${user!.lastName}`}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
          {templates.length === 0 && (
            <div className="col-span-full text-center py-12">
              <i data-feather="inbox" className="w-16 h-16 mx-auto text-slate-400 mb-4"></i>
              <h3 className="text-lg font-semibold text-slate-700 mb-2">No templates yet</h3>
              <p className="text-slate-500">Create your first template to get started</p>
            </div>
          )}
        </div>
      )}

      {/* Assignments Tab */}
      {activeTab === 'assignments' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Template</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Teacher</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Class</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Subject</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Term</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Due Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {assignments.map((assignment) => (
                <tr key={assignment.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                    {assignment.templateName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {assignment.teacherName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {assignment.className}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {assignment.subject}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {assignment.academicTerm}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      assignment.status === 'completed' ? 'bg-green-100 text-green-800' :
                      assignment.status === 'submitted' ? 'bg-blue-100 text-blue-800' :
                      assignment.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {assignment.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {assignment.dueDate ? new Date(assignment.dueDate).toLocaleDateString() : 'No due date'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <PublishGradesButton
                      schoolId={schoolId!}
                      classId={assignment.classId}
                      className={assignment.className}
                      templateId={assignment.templateId}
                      publishedBy={user!.uid}
                      publishedByName={`${user!.firstName} ${user!.lastName}`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          {assignments.length === 0 && (
            <div className="text-center py-12">
              <i data-feather="inbox" className="w-16 h-16 mx-auto text-slate-400 mb-4"></i>
              <h3 className="text-lg font-semibold text-slate-700 mb-2">No assignments yet</h3>
              <p className="text-slate-500">Assign templates to teachers to get started</p>
            </div>
          )}
        </div>
      )}

      {/* Create Template Modal */}
      {isCreatingTemplate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-3 md:p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="p-4 md:p-6">
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <h3 className="text-xl md:text-2xl font-bold text-slate-800">Create New Template</h3>
                <button
                  onClick={() => setIsCreatingTemplate(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <i data-feather="x" className="w-5 h-5 md:w-6 md:h-6"></i>
                </button>
              </div>

              <form onSubmit={handleCreateTemplate} className="space-y-4 md:space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 md:mb-2">Template Name*</label>
                    <input
                      type="text"
                      value={templateForm.name}
                      onChange={(e) => setTemplateForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="e.g., Mathematics Master Sheet"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 md:mb-2">Type*</label>
                    <select
                      value={templateForm.type}
                      onChange={(e) => setTemplateForm(prev => ({ ...prev, type: e.target.value as 'student' | 'master' }))}
                      className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="master">Master Sheet</option>
                      <option value="student">Student Sheet</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 md:mb-2">Description</label>
                  <textarea
                    value={templateForm.description}
                    onChange={(e) => setTemplateForm(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows={3}
                    placeholder="Optional description..."
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 md:mb-2">Academic Year*</label>
                  <input
                    type="text"
                    value={templateForm.academicYear}
                    onChange={(e) => setTemplateForm(prev => ({ ...prev, academicYear: e.target.value }))}
                    className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., 2024/2025"
                    required
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3 md:mb-4">
                    <label className="block text-xs sm:text-sm font-medium text-slate-700">Grade Columns*</label>
                    {/* Add Column button removed - columns should be pre-configured */}
                  </div>
                  <div className="space-y-2 md:space-y-3">
                    {templateForm.columns.map((column, index) => (
                      <div key={column.id} className="flex items-start space-x-2 md:space-x-3 p-2 md:p-3 bg-slate-50 rounded-lg">
                        <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-2 md:gap-3">
                          <input
                            type="text"
                            value={column.name}
                            onChange={(e) => updateColumn(index, { name: e.target.value })}
                            className="px-2 md:px-3 py-1.5 md:py-2 border border-slate-300 rounded text-xs sm:text-sm"
                            placeholder="Column name"
                            required
                          />
                          <input
                            type="number"
                            value={column.weight}
                            onChange={(e) => updateColumn(index, { weight: Number(e.target.value) })}
                            className="px-2 md:px-3 py-1.5 md:py-2 border border-slate-300 rounded text-xs sm:text-sm"
                            placeholder="Weight %"
                            required
                          />
                          <input
                            type="number"
                            value={column.maxValue}
                            onChange={(e) => updateColumn(index, { maxValue: Number(e.target.value) })}
                            className="px-2 md:px-3 py-1.5 md:py-2 border border-slate-300 rounded text-xs sm:text-sm"
                            placeholder="Max value"
                            required
                          />
                          <input
                            type="number"
                            value={column.minValue}
                            onChange={(e) => updateColumn(index, { minValue: Number(e.target.value) })}
                            className="px-2 md:px-3 py-1.5 md:py-2 border border-slate-300 rounded text-xs sm:text-sm"
                            placeholder="Min value"
                            required
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => removeColumn(index)}
                          className="p-1.5 md:p-2 text-red-600 hover:bg-red-50 rounded"
                        >
                          <i data-feather="trash-2" className="w-3.5 h-3.5 md:w-4 md:h-4"></i>
                        </button>
                      </div>
                    ))}
                    {templateForm.columns.length === 0 && (
                      <p className="text-sm text-slate-500 text-center py-4">No columns added yet. Click "Add Column" to start.</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 pt-4 border-t">
                  <button
                    type="button"
                    onClick={() => setIsCreatingTemplate(false)}
                    className="w-full sm:w-auto px-4 py-2 text-sm md:text-base border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-4 md:px-6 py-2 text-sm md:text-base bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Create Template
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Assign Template Modal */}
      {isAssigningTemplate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-3 md:p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-4 md:p-6">
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <h3 className="text-xl md:text-2xl font-bold text-slate-800">Assign Template to Teacher</h3>
                <button
                  onClick={() => {
                    setIsAssigningTemplate(false);
                    setSelectedTemplate(null);
                  }}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <i data-feather="x" className="w-5 h-5 md:w-6 md:h-6"></i>
                </button>
              </div>

              <form onSubmit={handleAssignTemplate} className="space-y-3 md:space-y-4">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 md:mb-2">Template*</label>
                  <select
                    value={assignmentForm.templateId}
                    onChange={(e) => setAssignmentForm(prev => ({ ...prev, templateId: e.target.value }))}
                    className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Select a template...</option>
                    {templates.filter(t => t.isActive).map((template) => (
                      <option key={template.id} value={template.id}>
                        {template.name} ({template.type})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 md:mb-2">Instructor*</label>
                  <select
                    value={assignmentForm.teacherId}
                    onChange={(e) => {
                      // Reset class and subject when teacher changes
                      setAssignmentForm(prev => ({ 
                        ...prev, 
                        teacherId: e.target.value,
                        classId: '',
                        subject: ''
                      }));
                    }}
                    className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Select an instructor...</option>
                    {teachers.map((teacher: any) => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.firstName} {teacher.lastName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 md:mb-2">Class*</label>
                    <select
                      value={assignmentForm.classId}
                      onChange={(e) => setAssignmentForm(prev => ({ ...prev, classId: e.target.value }))}
                      className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                      disabled={!assignmentForm.teacherId}
                    >
                      <option value="">{!assignmentForm.teacherId ? 'Select instructor first...' : 'Select a class...'}</option>
                      {teacherActualClasses.map((classData) => (
                        <option key={classData.classId} value={classData.classId}>
                          {classData.className}
                        </option>
                      ))}
                    </select>
                    {assignmentForm.teacherId && teacherActualClasses.length === 0 && (
                      <p className="text-xs text-red-600 mt-1">⚠️ This instructor has no classes assigned</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 md:mb-2">Subject*</label>
                    <select
                      value={assignmentForm.subject}
                      onChange={(e) => setAssignmentForm(prev => ({ ...prev, subject: e.target.value }))}
                      className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                      disabled={!assignmentForm.teacherId}
                    >
                      <option value="">{!assignmentForm.teacherId ? 'Select instructor first...' : 'Select a subject...'}</option>
                      {teacherSubjects.map((subject: string) => (
                        <option key={subject} value={subject}>
                          {subject}
                        </option>
                      ))}
                    </select>
                    {assignmentForm.teacherId && teacherSubjects.length === 0 && (
                      <p className="text-xs text-red-600 mt-1">⚠️ This instructor has no subjects assigned</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 md:mb-2">Academic Term*</label>
                    <select
                      value={assignmentForm.academicTerm}
                      onChange={(e) => setAssignmentForm(prev => ({ ...prev, academicTerm: e.target.value }))}
                      className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      <option value="First Term">First Term</option>
                      <option value="Second Term">Second Term</option>
                      <option value="Third Term">Third Term</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 md:mb-2">Due Date</label>
                    <input
                      type="date"
                      value={assignmentForm.dueDate}
                      onChange={(e) => setAssignmentForm(prev => ({ ...prev, dueDate: e.target.value }))}
                      className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 pt-4 border-t">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAssigningTemplate(false);
                      setSelectedTemplate(null);
                    }}
                    className="w-full sm:w-auto px-4 py-2 text-sm md:text-base border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-4 md:px-6 py-2 text-sm md:text-base bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Assign Template
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      
      {/* Grade Settings Modal */}
      {schoolId && user && (
        <GradeSettingsModal
          isOpen={showGradeSettings}
          onClose={() => setShowGradeSettings(false)}
          schoolId={schoolId}
          userId={user.uid || user.id}
        />
      )}
    </div>
  );
};
