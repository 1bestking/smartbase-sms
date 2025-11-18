import React, { useState, useEffect } from 'react';
import { ClassAssignment, SubjectAssignment } from '../../types/academics';
import { assignTeacherToClasses } from '../../services/academicManagementService';
import { assignTemplateToClass } from '../../services/teacherTemplateService';
import toast from 'react-hot-toast';

interface TeacherAssignmentFormProps {
  teacherId: string;
  teacherName: string;
  schoolId: string;
  adminId: string;
  existingAssignments?: ClassAssignment[];
  onSuccess?: () => void;
  onCancel?: () => void;
  onNavigateToTemplates?: (context: {
    classIndex: number;
    subjectName: string;
    className: string;
    teacherId: string;
    teacherName: string;
  }) => void;
  selectedTemplateFromAcademics?: { id: string; name: string; elements: any[] } | null;
}

// Common subjects for Liberian schools
const AVAILABLE_SUBJECTS = [
  'Mathematics',
  'English Language',
  'Science',
  'Social Studies',
  'Health Science',
  'Physical Education',
  'Art',
  'Music',
  'Computer Science',
  'Library Science'
];

const GRADE_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const CLASS_SECTIONS = ['', 'A', 'B', 'C', 'D', 'E', 'F']; // '' for no section

const TeacherAssignmentForm: React.FC<TeacherAssignmentFormProps> = ({
  teacherId,
  teacherName,
  schoolId,
  adminId,
  existingAssignments = [],
  onSuccess,
  onCancel,
  onNavigateToTemplates,
  selectedTemplateFromAcademics
}) => {
  const [assignments, setAssignments] = useState<ClassAssignment[]>(
    existingAssignments.length > 0
      ? existingAssignments
      : [
          {
            classId: 'grade-7',
            className: 'Grade 7',
            grade: 7,
            subjects: []
          }
        ]
  );
  const [classSections, setClassSections] = useState<{[key: number]: string}>({}); // Track section per class index
  const [submitting, setSubmitting] = useState(false);
  const [existingClassSubjects, setExistingClassSubjects] = useState<{[classId: string]: string[]}>({});
  const [subjectTemplates, setSubjectTemplates] = useState<{[key: string]: {id: string; name: string; elements: any[]}}>({});

  const addClassAssignment = () => {
    setAssignments([
      ...assignments,
      {
        classId: 'grade-7',
        className: 'Grade 7',
        grade: 7,
        subjects: []
      }
    ]);
  };

  const removeClassAssignment = (index: number) => {
    setAssignments(assignments.filter((_, i) => i !== index));
  };

  const updateClassGrade = (index: number, grade: number) => {
    const newAssignments = [...assignments];
    const section = classSections[index] || '';
    newAssignments[index].grade = grade;
    newAssignments[index].classId = section ? `grade-${grade}-${section.toLowerCase()}` : `grade-${grade}`;
    newAssignments[index].className = section ? `Grade ${grade} ${section}` : `Grade ${grade}`;
    setAssignments(newAssignments);
  };

  const updateClassSection = (index: number, section: string) => {
    const newSections = { ...classSections };
    newSections[index] = section;
    setClassSections(newSections);
    
    // Update the class name and ID
    const newAssignments = [...assignments];
    const grade = newAssignments[index].grade;
    newAssignments[index].classId = section ? `grade-${grade}-${section.toLowerCase()}` : `grade-${grade}`;
    newAssignments[index].className = section ? `Grade ${grade} ${section}` : `Grade ${grade}`;
    setAssignments(newAssignments);
  };

  // Handle template selection return
  useEffect(() => {
    if (selectedTemplateFromAcademics) {
      const savedState = sessionStorage.getItem('teacherAssignmentState');
      if (savedState) {
        const state = JSON.parse(savedState);
        
        if (state.classIndex !== undefined && state.subjectName) {
          // Store template for this subject
          const key = `${state.classIndex}-${state.subjectName}`;
          setSubjectTemplates(prev => ({
            ...prev,
            [key]: selectedTemplateFromAcademics
          }));
          
          // Ensure subject is selected
          const newAssignments = [...assignments];
          const classAssignment = newAssignments[state.classIndex];
          const existingIndex = classAssignment.subjects.findIndex(
            s => s.subjectName === state.subjectName
          );
          
          if (existingIndex < 0) {
            // Add subject if not already added
            const section = classSections[state.classIndex] || '';
            const subjectId = section 
              ? `${teacherId}-${state.subjectName.toLowerCase().replace(/\\s+/g, '-')}-${classAssignment.grade}-${section.toLowerCase()}`
              : `${teacherId}-${state.subjectName.toLowerCase().replace(/\\s+/g, '-')}-${classAssignment.grade}`;
            
            classAssignment.subjects.push({
              subjectId,
              subjectName: state.subjectName,
              isActive: true
            });
            setAssignments(newAssignments);
          }
          
          toast.success(`Template "${selectedTemplateFromAcademics.name}" selected for ${state.subjectName}`);
          sessionStorage.removeItem('teacherAssignmentState');
        }
      }
    }
  }, [selectedTemplateFromAcademics]);

  const toggleSubject = (classIndex: number, subjectName: string) => {
    const newAssignments = [...assignments];
    const classAssignment = newAssignments[classIndex];
    
    const existingIndex = classAssignment.subjects.findIndex(
      s => s.subjectName === subjectName
    );

    if (existingIndex >= 0) {
      // Remove subject and its template
      classAssignment.subjects = classAssignment.subjects.filter(
        (_, i) => i !== existingIndex
      );
      const key = `${classIndex}-${subjectName}`;
      setSubjectTemplates(prev => {
        const updated = { ...prev };
        delete updated[key];
        return updated;
      });
    } else {
      // Check if this subject already exists in the same class (duplicate prevention)
      const isDuplicate = classAssignment.subjects.some(
        s => s.subjectName === subjectName
      );
      
      if (isDuplicate) {
        toast.error(`${subjectName} is already assigned to this class. Use a different section (A, B, C) for the same subject.`);
        return;
      }
      
      // Save current state and navigate to template selection
      if (onNavigateToTemplates) {
        sessionStorage.setItem('teacherAssignmentState', JSON.stringify({
          teacherId,
          teacherName,
          classIndex,
          subjectName,
          className: classAssignment.className,
        }));
        
        onNavigateToTemplates({
          classIndex,
          subjectName,
          className: classAssignment.className,
          teacherId,
          teacherName,
        });
      } else {
        // Fallback: Add subject without template
        const section = classSections[classIndex] || '';
        const subjectId = section 
          ? `${teacherId}-${subjectName.toLowerCase().replace(/\\s+/g, '-')}-${classAssignment.grade}-${section.toLowerCase()}`
          : `${teacherId}-${subjectName.toLowerCase().replace(/\\s+/g, '-')}-${classAssignment.grade}`;
        
        classAssignment.subjects.push({
          subjectId,
          subjectName,
          isActive: true
        });
        setAssignments(newAssignments);
      }
      return;
    }

    setAssignments(newAssignments);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (assignments.length === 0) {
      toast.error('Please add at least one class assignment');
      return;
    }

    for (const assignment of assignments) {
      if (!assignment.grade) {
        toast.error('Please select a grade for all classes');
        return;
      }
      if (assignment.subjects.length === 0) {
        toast.error(`Please assign at least one subject for Grade ${assignment.grade}`);
        return;
      }
    }

    setSubmitting(true);
    try {
      // First assign classes and subjects
      await assignTeacherToClasses(
        teacherId,
        teacherName,
        schoolId,
        assignments,
        adminId
      );

      // Then assign templates for subjects that have them
      console.log('📊 Starting template assignments...');
      console.log('📋 Subject templates in state:', subjectTemplates);
      
      let templatesAssigned = 0;
      
      for (let classIndex = 0; classIndex < assignments.length; classIndex++) {
        const assignment = assignments[classIndex];
        console.log(`📄 Processing class ${assignment.className} with ${assignment.subjects.length} subjects`);
        
        for (const subject of assignment.subjects) {
          const key = `${classIndex}-${subject.subjectName}`;
          const template = subjectTemplates[key];
          
          console.log(`🔍 Checking subject: ${subject.subjectName}, Key: ${key}, Has template: ${!!template}`);
          
          if (template) {
            try {
              console.log(`📤 Assigning template to Firebase:`, {
                templateId: template.id,
                templateName: template.name,
                teacherId,
                teacherName,
                classId: assignment.classId,
                className: assignment.className,
                grade: assignment.grade,
                subject: subject.subjectName,
                elementsCount: template.elements?.length || 0
              });
              
              const assignmentId = await assignTemplateToClass(
                schoolId,
                template.id,
                template.name,
                teacherId,
                teacherName,
                assignment.classId,
                assignment.className,
                assignment.grade,
                subject.subjectName,
                null, // period parameter
                template.elements || []
              );
              
              templatesAssigned++;
              console.log(`✅ Template "${template.name}" assigned to ${subject.subjectName} with ID: ${assignmentId}`);
            } catch (error) {
              console.error(`❌ Error assigning template for ${subject.subjectName}:`, error);
              toast.error(`Failed to assign template for ${subject.subjectName}`);
            }
          } else {
            console.warn(`⚠️ No template found for ${subject.subjectName} (key: ${key})`);
          }
        }
      }
      
      console.log(`🎉 Template assignment complete. Total assigned: ${templatesAssigned}`);
      
      if (templatesAssigned > 0) {
        toast.success(`Successfully assigned ${templatesAssigned} template(s) to teacher`);
      }

      toast.success(`Successfully assigned ${teacherName} to classes and subjects`);
      onSuccess?.();
    } catch (error) {
      console.error('Error assigning teacher:', error);
      toast.error('Failed to assign teacher. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
          Assign Classes & Subjects
        </h2>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
          Teacher: <span className="font-semibold">{teacherName}</span>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {assignments.map((assignment, classIndex) => (
          <div
            key={classIndex}
            className="border border-neutral-300 dark:border-neutral-600 rounded-lg p-4"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">
                Class Assignment #{classIndex + 1}
              </h3>
              {assignments.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeClassAssignment(classIndex)}
                  className="text-red-600 hover:text-red-800 text-sm font-medium"
                >
                  Remove
                </button>
              )}
            </div>

            {/* Grade Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Select Grade <span className="text-red-500">*</span>
                </label>
                <select
                  value={assignment.grade}
                  onChange={(e) => updateClassGrade(classIndex, Number(e.target.value))}
                  className="w-full px-4 py-2 border border-neutral-300 dark:border-neutral-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-neutral-700 dark:text-white"
                  required
                >
                  {GRADE_LEVELS.map((grade) => (
                    <option key={grade} value={grade}>
                      Grade {grade}
                    </option>
                  ))}
                </select>
              </div>
              
              {/* Section Selection */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Section (Optional)
                  <span className="text-xs text-neutral-500 ml-1">Use for multiple classes of same grade</span>
                </label>
                <select
                  value={classSections[classIndex] || ''}
                  onChange={(e) => updateClassSection(classIndex, e.target.value)}
                  className="w-full px-4 py-2 border border-neutral-300 dark:border-neutral-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-neutral-700 dark:text-white"
                >
                  <option value="">No Section</option>
                  {CLASS_SECTIONS.filter(s => s !== '').map((section) => (
                    <option key={section} value={section}>
                      Section {section}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            {/* Display full class name */}
            <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <p className="text-sm text-blue-800 dark:text-blue-300">
                <span className="font-semibold">Class Name:</span> {assignment.className}
              </p>
            </div>

            {/* Subject Selection */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Assign Subjects (Click to select & assign template)
              </label>
              
              {/* Instruction Banner */}
              <div className="mb-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <div className="flex items-start space-x-2">
                  <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="text-sm text-blue-800 dark:text-blue-300">
                    <span className="font-semibold">Click any subject below</span> to be redirected to the template library where you can select a grading template for that subject.
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {AVAILABLE_SUBJECTS.map((subject) => {
                  const isSelected = assignment.subjects.some(
                    s => s.subjectName === subject
                  );
                  const key = `${classIndex}-${subject}`;
                  const hasTemplate = subjectTemplates[key] !== undefined;
                  
                  return (
                    <button
                      key={subject}
                      type="button"
                      onClick={() => toggleSubject(classIndex, subject)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors relative ${
                        isSelected
                          ? 'bg-primary-600 text-white hover:bg-primary-700'
                          : 'bg-neutral-100 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-600'
                      }`}
                    >
                      {subject}
                      {isSelected && hasTemplate && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                          <svg
                            className="w-3 h-3 text-white"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              
              {/* Template Assignment Status */}
              {assignment.subjects.length > 0 && (
                <div className="mt-3">
                  <p className="text-sm text-green-600 dark:text-green-400 mb-1">
                    {assignment.subjects.length} subject(s) selected
                  </p>
                  {assignment.subjects.some(s => {
                    const key = `${classIndex}-${s.subjectName}`;
                    return subjectTemplates[key];
                  }) && (
                    <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                      <p className="text-sm text-green-800 dark:text-green-300 font-semibold mb-2">
                        Templates Assigned:
                      </p>
                      <div className="space-y-1">
                        {assignment.subjects.map(s => {
                          const key = `${classIndex}-${s.subjectName}`;
                          const template = subjectTemplates[key];
                          if (!template) return null;
                          return (
                            <div key={s.subjectId} className="text-xs text-green-700 dark:text-green-400">
                              • {s.subjectName}: <span className="font-semibold">{template.name}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Add Another Class Button */}
        <button
          type="button"
          onClick={addClassAssignment}
          className="w-full py-2 border-2 border-dashed border-neutral-300 dark:border-neutral-600 rounded-lg text-neutral-600 dark:text-neutral-400 hover:border-primary-500 hover:text-primary-600 transition-colors"
        >
          + Add Another Class
        </button>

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
            disabled={submitting}
            className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Assigning...' : 'Assign Teacher'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TeacherAssignmentForm;
