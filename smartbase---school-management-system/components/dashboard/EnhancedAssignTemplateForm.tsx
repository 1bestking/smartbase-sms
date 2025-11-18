import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, doc, getDoc, addDoc } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import { ClassAssignment, MasterGradeSheetTemplate } from '../../types/academics';
import toast from 'react-hot-toast';

interface EnhancedAssignTemplateFormProps {
  schoolId: string;
  adminId: string;
  adminName: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

interface TemplateLibraryItem {
  id: string;
  name: string;
  type: 'master' | 'student';
  elements: any[];
  previewImage?: string;
  createdAt: string;
  createdBy: string;
}

interface TeacherWithAssignments {
  id: string;
  name: string;
  email?: string;
  assignedClasses: ClassAssignment[];
  totalClasses: number;
  totalSubjects: number;
}

const EnhancedAssignTemplateForm: React.FC<EnhancedAssignTemplateFormProps> = ({
  schoolId,
  adminId,
  adminName,
  onSuccess,
  onCancel
}) => {
  const [templates, setTemplates] = useState<TemplateLibraryItem[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(true);
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [teachers, setTeachers] = useState<TeacherWithAssignments[]>([]);
  const [loadingTeachers, setLoadingTeachers] = useState(true);
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [selectedClassIndex, setSelectedClassIndex] = useState<number>(-1);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [existingTemplates, setExistingTemplates] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);

  // Load templates from library
  useEffect(() => {
    loadTemplatesFromLibrary();
  }, [schoolId]);

  // Load all teachers with their assignments from Firebase
  useEffect(() => {
    loadTeachersWithAssignments();
  }, [schoolId]);

  const loadTemplatesFromLibrary = async () => {
    try {
      setLoadingTemplates(true);

      // Fetch templates from spreadsheetTemplates collection
      const templatesRef = collection(db, 'spreadsheetTemplates');
      const templatesQuery = query(
        templatesRef,
        where('schoolId', '==', schoolId),
        where('type', '==', 'master')
      );

      const templatesSnapshot = await getDocs(templatesQuery);
      
      const templateList: TemplateLibraryItem[] = templatesSnapshot.docs.map(doc => ({
        id: doc.id,
        name: doc.data().name || 'Untitled Template',
        type: doc.data().type || 'master',
        elements: doc.data().elements || [],
        previewImage: doc.data().previewImage,
        createdAt: doc.data().createdAt,
        createdBy: doc.data().createdBy
      }));

      // Sort by creation date (newest first)
      templateList.sort((a, b) => {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });

      setTemplates(templateList);

      if (templateList.length === 0) {
        toast('No templates found in library. Create a template first.', {
          icon: 'ℹ️',
        });
      }

    } catch (error) {
      console.error('Error loading templates:', error);
      toast.error('Failed to load templates from library');
    } finally {
      setLoadingTemplates(false);
    }
  };

  const loadTeachersWithAssignments = async () => {
    try {
      setLoadingTeachers(true);

      // Fetch all teachers from the school
      const usersRef = collection(db, 'users');
      const teachersQuery = query(
        usersRef,
        where('schoolId', '==', schoolId),
        where('role', '==', 'teacher')
      );

      const teachersSnapshot = await getDocs(teachersQuery);
      
      if (teachersSnapshot.empty) {
        toast.error('No teachers found in this school');
        setTeachers([]);
        setLoadingTeachers(false);
        return;
      }

      // Fetch assignments from teacherClassSubjects junction table
      const assignmentsRef = collection(db, 'teacherClassSubjects');
      const teachersWithAssignments: TeacherWithAssignments[] = [];

      for (const teacherDoc of teachersSnapshot.docs) {
        const teacherData = teacherDoc.data();
        const teacherId = teacherDoc.id;

        // Get assignments for this teacher
        const assignmentsQuery = query(
          assignmentsRef,
          where('schoolId', '==', schoolId),
          where('teacherId', '==', teacherId),
          where('isActive', '==', true)
        );

        const assignmentsSnapshot = await getDocs(assignmentsQuery);
        
        // Build class assignments from junction table
        const classMap = new Map<string, ClassAssignment>();
        
        assignmentsSnapshot.docs.forEach(doc => {
          const assignment = doc.data();
          
          if (!classMap.has(assignment.classId)) {
            classMap.set(assignment.classId, {
              classId: assignment.classId,
              className: assignment.className,
              grade: assignment.grade,
              subjects: []
            });
          }
          
          const classAssignment = classMap.get(assignment.classId)!;
          classAssignment.subjects.push({
            subjectId: assignment.subjectId,
            subjectName: assignment.subjectName,
            isActive: assignment.isActive
          });
        });

        const assignedClasses = Array.from(classMap.values());
        
        // Only include teachers with assignments
        if (assignedClasses.length > 0) {
          teachersWithAssignments.push({
            id: teacherId,
            name: teacherData.name || `${teacherData.firstName} ${teacherData.lastName}`,
            email: teacherData.email,
            assignedClasses,
            totalClasses: assignedClasses.length,
            totalSubjects: assignedClasses.reduce((sum, cls) => sum + cls.subjects.length, 0)
          });
        }
      }

      // Sort by name
      teachersWithAssignments.sort((a, b) => a.name.localeCompare(b.name));

      setTeachers(teachersWithAssignments);

      if (teachersWithAssignments.length === 0) {
        toast('No teachers with class assignments found. Assign classes to teachers first.', {
          icon: 'ℹ️',
        });
      }

    } catch (error) {
      console.error('Error loading teachers:', error);
      toast.error('Failed to load teachers');
    } finally {
      setLoadingTeachers(false);
    }
  };

  // Load existing templates when teacher/class/subject is selected
  useEffect(() => {
    if (selectedTeacherId && selectedClassIndex >= 0 && selectedSubjectId) {
      checkExistingTemplate();
    }
  }, [selectedTeacherId, selectedClassIndex, selectedSubjectId]);

  const checkExistingTemplate = async () => {
    try {
      const teacher = teachers.find(t => t.id === selectedTeacherId);
      if (!teacher) return;

      const selectedClass = teacher.assignedClasses[selectedClassIndex];
      const selectedSubject = selectedClass.subjects.find(s => s.subjectId === selectedSubjectId);
      if (!selectedSubject) return;

      // Check if template already exists
      const templatesRef = collection(db, 'masterGradeSheetTemplates');
      const existingQuery = query(
        templatesRef,
        where('schoolId', '==', schoolId),
        where('assignedTeacherId', '==', selectedTeacherId),
        where('classId', '==', selectedClass.classId),
        where('subjectId', '==', selectedSubject.subjectId),
        where('isActive', '==', true)
      );

      const existingSnapshot = await getDocs(existingQuery);
      
      if (!existingSnapshot.empty) {
        const templateKey = `${selectedTeacherId}-${selectedClass.classId}-${selectedSubject.subjectId}`;
        setExistingTemplates(new Set([templateKey]));
        toast('A template is already assigned to this teacher for this class-subject combination', {
          icon: '⚠️',
        });
      } else {
        setExistingTemplates(new Set());
      }

    } catch (error) {
      console.error('Error checking existing template:', error);
    }
  };

  const handleTeacherChange = (teacherId: string) => {
    setSelectedTeacherId(teacherId);
    setSelectedClassIndex(-1);
    setSelectedSubjectId('');
    setExistingTemplates(new Set());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!selectedTemplateId) {
      toast.error('Please select a template from the library');
      return;
    }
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

    const teacher = teachers.find(t => t.id === selectedTeacherId);
    if (!teacher) {
      toast.error('Teacher not found');
      return;
    }

    const selectedClass = teacher.assignedClasses[selectedClassIndex];
    const selectedSubject = selectedClass.subjects.find(s => s.subjectId === selectedSubjectId);

    if (!selectedSubject) {
      toast.error('Invalid subject selection');
      return;
    }

    // Check if already exists
    const templateKey = `${selectedTeacherId}-${selectedClass.classId}-${selectedSubject.subjectId}`;
    if (existingTemplates.has(templateKey)) {
      const confirmOverwrite = window.confirm(
        'A template is already assigned. Do you want to replace it with this new template?'
      );
      if (!confirmOverwrite) return;
    }

    // Get selected template
    const selectedTemplate = templates.find(t => t.id === selectedTemplateId);
    if (!selectedTemplate) {
      toast.error('Selected template not found');
      return;
    }

    setSubmitting(true);
    try {
      // Get current academic year
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth();
      const academicYear = month >= 7 ? `${year}-${year + 1}` : `${year - 1}-${year}`;

      // Create template document
      const templatesRef = collection(db, 'masterGradeSheetTemplates');
      await addDoc(templatesRef, {
        schoolId,
        name: `Master Grade Sheet - ${selectedClass.className} ${selectedSubject.subjectName}`,
        type: 'master',
        elements: selectedTemplate.elements,
        sourceTemplateId: selectedTemplate.id,
        sourceTemplateName: selectedTemplate.name,
        assignedTeacherId: selectedTeacherId,
        teacherName: teacher.name,
        classId: selectedClass.classId,
        className: selectedClass.className,
        grade: selectedClass.grade,
        subjectId: selectedSubject.subjectId,
        subjectName: selectedSubject.subjectName,
        academicYear,
        status: 'assigned',
        assignedAt: new Date().toISOString(),
        assignedBy: adminId,
        assignedByName: adminName,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      } as Omit<MasterGradeSheetTemplate, 'id'>);

      toast.success(
        `✅ Template "${selectedTemplate.name}" assigned to ${teacher.name} for ${selectedClass.className} - ${selectedSubject.subjectName}`
      );

      // Reset form
      setSelectedTemplateId('');
      setSelectedTeacherId('');
      setSelectedClassIndex(-1);
      setSelectedSubjectId('');
      setExistingTemplates(new Set());

      onSuccess?.();
    } catch (error) {
      console.error('Error assigning template:', error);
      toast.error('Failed to assign template. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedTeacher = teachers.find(t => t.id === selectedTeacherId);
  const selectedClass = selectedTeacher && selectedClassIndex >= 0 
    ? selectedTeacher.assignedClasses[selectedClassIndex] 
    : null;
  const selectedSubject = selectedClass && selectedSubjectId
    ? selectedClass.subjects.find(s => s.subjectId === selectedSubjectId)
    : null;

  if (loadingTeachers) {
    return (
      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-lg p-12 max-w-2xl mx-auto text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
        <p className="text-neutral-600 dark:text-neutral-400">Loading teachers and assignments...</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-lg p-4 sm:p-6 max-w-4xl mx-auto max-h-[90vh] overflow-y-auto">
      {/* Header */}
      <div className="mb-4 sm:mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white">
          Assign Master Grade Sheet Template
        </h2>
        <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-1">
          Select teacher, class, and subject to assign the grade sheet template
        </p>
      </div>

      {teachers.length === 0 ? (
        <div className="text-center py-12">
          <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No Teachers with Assignments
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            There are no teachers with class assignments yet.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Please assign classes and subjects to teachers first before assigning templates.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          {/* Template Selection */}
          <div>
            <label className="block text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2 sm:mb-3">
              Step 1: Select Template from Library <span className="text-red-500">*</span>
            </label>
            {loadingTemplates ? (
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mb-2"></div>
                <p className="text-sm text-neutral-600 dark:text-neutral-400">Loading templates...</p>
              </div>
            ) : templates.length === 0 ? (
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3 sm:p-4">
                <p className="text-yellow-800 dark:text-yellow-300 text-xs sm:text-sm">
                  ⚠️ No templates found in library. Please create a Master Grade Sheet template first.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
                {templates.map((template) => (
                  <button
                    key={template.id}
                    type="button"
                    onClick={() => setSelectedTemplateId(template.id)}
                    className={`p-3 sm:p-4 rounded-lg border-2 text-left transition-all ${
                      selectedTemplateId === template.id
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 shadow-md'
                        : 'border-neutral-200 dark:border-neutral-700 hover:border-primary-300 hover:shadow'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-neutral-900 dark:text-white text-xs sm:text-sm truncate">
                          {template.name}
                        </h4>
                        <p className="text-[10px] sm:text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                          {new Date(template.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      {selectedTemplateId === template.id && (
                        <svg className="w-4 h-4 sm:w-5 sm:h-5 text-primary-600 flex-shrink-0 ml-2" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                    {template.previewImage && (
                      <div className="mt-2 rounded overflow-hidden">
                        <img 
                          src={template.previewImage} 
                          alt={template.name}
                          className="w-full h-20 sm:h-24 object-cover"
                        />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Divider */}
          {selectedTemplateId && (
            <div className="border-t border-neutral-200 dark:border-neutral-700 pt-4 sm:pt-6">
              <h3 className="text-base sm:text-lg font-semibold text-neutral-900 dark:text-white mb-3 sm:mb-4">
                Step 2: Select Teacher & Class
              </h3>
            </div>
          )}

          {/* Teacher Selection with Info */}
          {selectedTemplateId && (
          <div>
            <label className="block text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
              Select Teacher <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedTeacherId}
              onChange={(e) => handleTeacherChange(e.target.value)}
              className="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm border border-neutral-300 dark:border-neutral-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-neutral-700 dark:text-white"
              required
            >
              <option value="">-- Select a Teacher --</option>
              {teachers.map((teacher) => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.name} ({teacher.totalClasses} classes, {teacher.totalSubjects} subjects)
                </option>
              ))}
            </select>
            {teachers.length > 0 && (
              <p className="text-[10px] sm:text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                {teachers.length} teacher(s) with class assignments found
              </p>
            )}
          </div>
          )}
          {/* Teacher Info Card */}
          {selectedTemplateId && selectedTeacher && (
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 sm:p-4">
              <h4 className="text-sm sm:text-base font-semibold text-blue-900 dark:text-blue-100 mb-2">
                📚 {selectedTeacher.name}
              </h4>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 text-xs sm:text-sm">
                <div>
                  <span className="text-blue-700 dark:text-blue-300">Classes:</span>
                  <span className="ml-1 sm:ml-2 font-medium text-blue-900 dark:text-blue-100">
                    {selectedTeacher.totalClasses}
                  </span>
                </div>
                <div>
                  <span className="text-blue-700 dark:text-blue-300">Total Subjects:</span>
                  <span className="ml-1 sm:ml-2 font-medium text-blue-900 dark:text-blue-100">
                    {selectedTeacher.totalSubjects}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Class Selection */}
          {selectedTemplateId && selectedTeacher && selectedTeacher.assignedClasses.length > 0 && (
            <div>
              <label className="block text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Select Class <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                {selectedTeacher.assignedClasses.map((classItem, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => {
                      setSelectedClassIndex(index);
                      setSelectedSubjectId('');
                    }}
                    className={`p-3 sm:p-4 rounded-lg border-2 text-left transition-all ${
                      selectedClassIndex === index
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-neutral-200 dark:border-neutral-700 hover:border-primary-300'
                    }`}
                  >
                    <div className="text-sm sm:text-base font-semibold text-neutral-900 dark:text-white truncate">
                      {classItem.className}
                    </div>
                    <div className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                      {classItem.subjects.length} subject(s)
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Subject Selection */}
          {selectedClass && selectedClass.subjects.length > 0 && (
            <div>
              <label className="block text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Select Subject <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                {selectedClass.subjects.map((subject) => {
                  const templateKey = `${selectedTeacherId}-${selectedClass.classId}-${subject.subjectId}`;
                  const hasExisting = existingTemplates.has(templateKey);
                  
                  return (
                    <button
                      key={subject.subjectId}
                      type="button"
                      onClick={() => setSelectedSubjectId(subject.subjectId)}
                      className={`px-3 sm:px-4 py-2 sm:py-3 rounded-lg text-xs sm:text-sm font-medium transition-colors text-left relative ${
                        selectedSubjectId === subject.subjectId
                          ? 'bg-primary-500 text-white'
                          : 'bg-neutral-100 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-600'
                      }`}
                    >
                      <span className="line-clamp-2">{subject.subjectName}</span>
                      {selectedSubjectId === subject.subjectId && ' ✓'}
                      {hasExisting && (
                        <span className="absolute top-1 right-1 w-2 h-2 bg-yellow-500 rounded-full" title="Template already assigned"></span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Summary */}
          {selectedTemplateId && selectedTeacher && selectedClass && selectedSubject && (
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3 sm:p-4">
              <h4 className="text-sm sm:text-base font-semibold text-green-900 dark:text-green-100 mb-2 sm:mb-3 flex items-center">
                <svg className="w-4 h-4 sm:w-5 sm:h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Assignment Summary
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 text-xs sm:text-sm">
                <div>
                  <dt className="text-green-700 dark:text-green-300 font-medium text-[10px] sm:text-xs">Template</dt>
                  <dd className="text-green-900 dark:text-green-100 mt-0.5 sm:mt-1 truncate" title={templates.find(t => t.id === selectedTemplateId)?.name}>
                    {templates.find(t => t.id === selectedTemplateId)?.name}
                  </dd>
                </div>
                <div>
                  <dt className="text-green-700 dark:text-green-300 font-medium text-[10px] sm:text-xs">Teacher</dt>
                  <dd className="text-green-900 dark:text-green-100 mt-0.5 sm:mt-1 truncate" title={selectedTeacher.name}>
                    {selectedTeacher.name}
                  </dd>
                </div>
                <div>
                  <dt className="text-green-700 dark:text-green-300 font-medium text-[10px] sm:text-xs">Class</dt>
                  <dd className="text-green-900 dark:text-green-100 mt-0.5 sm:mt-1 truncate" title={selectedClass.className}>
                    {selectedClass.className}
                  </dd>
                </div>
                <div>
                  <dt className="text-green-700 dark:text-green-300 font-medium text-[10px] sm:text-xs">Subject</dt>
                  <dd className="text-green-900 dark:text-green-100 mt-0.5 sm:mt-1 truncate" title={selectedSubject.subjectName}>
                    {selectedSubject.subjectName}
                  </dd>
                </div>
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3 pt-4 border-t border-neutral-200 dark:border-neutral-700">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                disabled={submitting}
                className="px-4 sm:px-6 py-2 text-sm sm:text-base border border-neutral-300 dark:border-neutral-600 rounded-lg text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-700 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={submitting || !selectedTemplateId || !selectedTeacherId || selectedClassIndex === -1 || !selectedSubjectId}
              className="px-4 sm:px-6 py-2 text-sm sm:text-base bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {submitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  <span>Assigning...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 sm:w-5 sm:h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Assign Template</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default EnhancedAssignTemplateForm;
