import React, { useState, useEffect } from 'react';
import { TemplateSelectionModal } from './TemplateSelectionModal';
import { assignTemplateToClass } from '../../../services/teacherTemplateService';
import { useAuth } from '../../context/AuthContext';
import { useSpreadsheetTemplates } from '../../../hooks/useSpreadsheetTemplates';
import toast from 'react-hot-toast';
import { collection, addDoc, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../config/firebase';

interface Template {
  id: string;
  name: string;
  elements: any[];
}

interface SubjectWithTemplate {
  name: string;
  selected: boolean;
  template: Template | null;
}

interface ClassAssignment {
  grade: string;
  section: string;
  subjects: { [key: string]: SubjectWithTemplate };
}

interface TeacherClassAssignmentFormProps {
  teacherName: string;
  teacherId: string;
  schoolId: string;
  onSubmit?: (assignments: any[]) => void;
  onNavigateToTemplates?: (context: {
    classIndex: number;
    subjectName: string;
    className: string;
    teacherId: string;
    teacherName: string;
    classAssignments: ClassAssignment[];
  }) => void;
  selectedTemplateFromAcademics?: { id: string; name: string; elements: any[] } | null;
}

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
  'Library Science',
];

export const TeacherClassAssignmentForm: React.FC<TeacherClassAssignmentFormProps> = ({
  teacherName,
  teacherId,
  schoolId,
  onSubmit,
  onNavigateToTemplates,
  selectedTemplateFromAcademics,
}) => {
  const { user } = useAuth();
  
  // Don't load templates if schoolId is not available yet
  const { templates, loading: templatesLoading } = useSpreadsheetTemplates({ 
    schoolId: schoolId, 
    isActive: true,
    realtime: true 
  });

  // Handle template selection from Academics page
  useEffect(() => {
    if (selectedTemplateFromAcademics) {
      const savedState = sessionStorage.getItem('teacherAssignmentState');
      if (savedState) {
        const state = JSON.parse(savedState);
        
        if (state.classIndex !== undefined && state.subjectName) {
          // Restore class assignments state
          setClassAssignments(state.classAssignments);
          
          // Update with selected template
          setTimeout(() => {
            const updated = [...state.classAssignments];
            updated[state.classIndex].subjects[state.subjectName].template = selectedTemplateFromAcademics;
            updated[state.classIndex].subjects[state.subjectName].selected = true;
            setClassAssignments(updated);
            
            toast.success(`Template "${selectedTemplateFromAcademics.name}" selected for ${state.subjectName}`);
            
            // Clear session storage
            sessionStorage.removeItem('teacherAssignmentState');
          }, 100);
        }
      }
    }
  }, [selectedTemplateFromAcademics]);
  
  // Debug logging
  React.useEffect(() => {
    console.log('=== TEACHER ASSIGNMENT FORM DEBUG ===');
    console.log('User schoolId:', schoolId);
    console.log('Templates loading:', templatesLoading);
    console.log('Templates count:', templates?.length || 0);
    console.log('Templates:', templates);
    if (!schoolId) {
      console.log('⚠️ SchoolId not available yet - waiting for auth context');
    } else if (templates.length > 0) {
      console.log('✅ Templates loaded successfully!');
      templates.forEach(t => {
        console.log(`  - ${t.name} (${t.type}, ${t.visibility})`);
      });
    } else if (!templatesLoading) {
      console.log('❌ No templates found - check Firestore data');
    }
    console.log('====================================');
  }, [schoolId, templatesLoading, templates]);
  const [classAssignments, setClassAssignments] = useState<ClassAssignment[]>([
    {
      grade: '7',
      section: '',
      subjects: AVAILABLE_SUBJECTS.reduce((acc, subject) => {
        acc[subject] = { name: subject, selected: false, template: null };
        return acc;
      }, {} as { [key: string]: SubjectWithTemplate }),
    },
  ]);

  const [templateModalState, setTemplateModalState] = useState<{
    isOpen: boolean;
    classIndex: number;
    subjectName: string;
  }>({
    isOpen: false,
    classIndex: -1,
    subjectName: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle grade change
  const handleGradeChange = (index: number, grade: string) => {
    const updated = [...classAssignments];
    updated[index].grade = grade;
    setClassAssignments(updated);
  };

  // Handle section change
  const handleSectionChange = (index: number, section: string) => {
    const updated = [...classAssignments];
    updated[index].section = section;
    setClassAssignments(updated);
  };

  // Handle subject click - navigate to Academics template page
  const handleSubjectClick = (classIndex: number, subjectName: string) => {
    const currentSubject = classAssignments[classIndex].subjects[subjectName];
    
    // Toggle selection first
    const updated = [...classAssignments];
    updated[classIndex].subjects[subjectName].selected = !currentSubject.selected;
    setClassAssignments(updated);

    // If selecting (not deselecting), navigate to template selection
    if (!currentSubject.selected) {
      const assignment = classAssignments[classIndex];
      const className = getClassName(assignment);
      
      // Save current state to session storage
      sessionStorage.setItem('teacherAssignmentState', JSON.stringify({
        teacherId,
        teacherName,
        classAssignments,
        classIndex,
        subjectName,
        className,
      }));
      
      // Notify parent to navigate to Academics templates view
      if (onNavigateToTemplates) {
        onNavigateToTemplates({
          classIndex,
          subjectName,
          className,
          teacherId,
          teacherName,
          classAssignments,
        });
      }
    } else {
      // If deselecting, clear the template
      updated[classIndex].subjects[subjectName].template = null;
    }
  };

  // Handle template selection from modal
  const handleTemplateSelect = (template: Template | null) => {
    if (templateModalState.classIndex !== -1 && templateModalState.subjectName) {
      const updated = [...classAssignments];
      updated[templateModalState.classIndex].subjects[templateModalState.subjectName].template =
        template;
      setClassAssignments(updated);
    }

    // Close modal
    setTemplateModalState({
      isOpen: false,
      classIndex: -1,
      subjectName: '',
    });
  };

  // Add another class
  const handleAddAnotherClass = () => {
    setClassAssignments([
      ...classAssignments,
      {
        grade: '1',
        section: '',
        subjects: AVAILABLE_SUBJECTS.reduce((acc, subject) => {
          acc[subject] = { name: subject, selected: false, template: null };
          return acc;
        }, {} as { [key: string]: SubjectWithTemplate }),
      },
    ]);
  };

  // Remove a class assignment
  const handleRemoveClass = (index: number) => {
    if (classAssignments.length > 1) {
      setClassAssignments(classAssignments.filter((_, i) => i !== index));
    }
  };

  // Get class name display
  const getClassName = (assignment: ClassAssignment) => {
    return `Grade ${assignment.grade}${assignment.section ? ` - Section ${assignment.section}` : ''}`;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate schoolId before proceeding
    if (!schoolId) {
      toast.error('School ID is missing. Cannot create teacher assignments.');
      console.error('❌ schoolId is undefined or empty');
      return;
    }
    
    setIsSubmitting(true);

    try {
      // Step 1: Clear existing assignments for this teacher
      console.log('🧹 Clearing existing assignments for teacher:', teacherId);
      const existingQuery = query(
        collection(db, 'teacherClassSubjects'),
        where('teacherId', '==', teacherId),
        where('schoolId', '==', schoolId)
      );
      
      const existingSnapshot = await getDocs(existingQuery);
      const deletePromises = existingSnapshot.docs.map(docSnapshot => 
        deleteDoc(doc(db, 'teacherClassSubjects', docSnapshot.id))
      );
      await Promise.all(deletePromises);
      console.log(`✅ Removed ${existingSnapshot.size} existing assignments`);
      
      const assignmentData = [];

      for (let i = 0; i < classAssignments.length; i++) {
        const assignment = classAssignments[i];
        const selectedSubjects = Object.values(assignment.subjects).filter((s) => s.selected);

        if (selectedSubjects.length === 0) {
          toast.error(`Please select at least one subject for ${getClassName(assignment)}`);
          setIsSubmitting(false);
          return;
        }

        // Create class assignment
        const className = getClassName(assignment);
        // IMPORTANT: Use schoolId prop, not user?.schoolId which may be undefined
        const classId = `${schoolId}_grade${assignment.grade}${assignment.section ? `_${assignment.section}` : ''}`;

        for (const subject of selectedSubjects) {
          // Create teacher-class-subject junction record (CRITICAL FOR DASHBOARD)
          try {
            const junctionRef = collection(db, 'teacherClassSubjects');
            await addDoc(junctionRef, {
              teacherId,
              teacherName,
              classId,
              className,
              grade: parseInt(assignment.grade),
              subjectId: `${classId}-${subject.name}`,
              subjectName: subject.name,
              schoolId: schoolId,
              isActive: true,
              assignedAt: new Date().toISOString(),
              assignedBy: user?.uid || 'admin',
              createdAt: new Date().toISOString()
            });
            
            console.log(`✅ Created teacherClassSubjects record: ${className} - ${subject.name}`);
          } catch (error) {
            console.error('Error creating junction record:', error);
            toast.error(`Failed to assign ${subject.name} to teacher`);
            throw error; // Stop if junction record fails
          }
          
          // If a template was selected, assign it to the teacher
          if (subject.template) {
            try {
              await assignTemplateToClass(
                schoolId,
                subject.template.id,
                subject.template.name,
                teacherId,
                teacherName,
                classId,
                className,
                parseInt(assignment.grade),
                subject.name,
                subject.template.elements || []
              );

              toast.success(`Template "${subject.template.name}" assigned to ${subject.name}`);
            } catch (error) {
              console.error('Error assigning template:', error);
              toast.error(`Failed to assign template for ${subject.name}`);
            }
          }

          assignmentData.push({
            teacherId,
            teacherName,
            grade: assignment.grade,
            section: assignment.section,
            className,
            classId,
            subject: subject.name,
            templateId: subject.template?.id || null,
            templateName: subject.template?.name || null,
          });
        }
      }

      toast.success('Teacher assignment completed successfully!');
      
      if (onSubmit) {
        onSubmit(assignmentData);
      }
    } catch (error) {
      console.error('Error submitting assignment:', error);
      toast.error('Failed to complete teacher assignment');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
            Assign Classes & Subjects
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
            Teacher: <span className="font-semibold">{teacherName}</span>
          </p>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          {classAssignments.map((assignment, classIndex) => (
            <div
              key={classIndex}
              className="border border-neutral-300 dark:border-neutral-600 rounded-lg p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">
                  Class Assignment #{classIndex + 1}
                </h3>
                {classAssignments.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveClass(classIndex)}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    Remove
                  </button>
                )}
              </div>

              {/* Grade and Section Selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Select Grade <span className="text-red-500">*</span>
                  </label>
                  <select
                    className="w-full px-4 py-2 border border-neutral-300 dark:border-neutral-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-neutral-700 dark:text-white"
                    required
                    value={assignment.grade}
                    onChange={(e) => handleGradeChange(classIndex, e.target.value)}
                  >
                    {[...Array(12)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>
                        Grade {i + 1}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Section (Optional)
                    <span className="text-xs text-neutral-500 ml-1">
                      Use for multiple classes of same grade
                    </span>
                  </label>
                  <select
                    className="w-full px-4 py-2 border border-neutral-300 dark:border-neutral-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-neutral-700 dark:text-white"
                    value={assignment.section}
                    onChange={(e) => handleSectionChange(classIndex, e.target.value)}
                  >
                    <option value="">No Section</option>
                    {['A', 'B', 'C', 'D', 'E', 'F'].map((section) => (
                      <option key={section} value={section}>
                        Section {section}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Class Name Display */}
              <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <p className="text-sm text-blue-800 dark:text-blue-300">
                  <span className="font-semibold">Class Name:</span> {getClassName(assignment)}
                </p>
              </div>

              {/* Subject Assignment */}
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
                    const subjectData = assignment.subjects[subject];
                    const isSelected = subjectData.selected;
                    const hasTemplate = subjectData.template !== null;

                    return (
                      <button
                        key={subject}
                        type="button"
                        onClick={() => handleSubjectClick(classIndex, subject)}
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
                {Object.values(assignment.subjects).some(
                  (s) => s.selected && s.template
                ) && (
                  <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                    <p className="text-sm text-green-800 dark:text-green-300 font-semibold mb-2">
                      Templates Assigned:
                    </p>
                    <div className="space-y-1">
                      {Object.values(assignment.subjects)
                        .filter((s) => s.selected && s.template)
                        .map((s) => (
                          <div key={s.name} className="text-xs text-green-700 dark:text-green-400">
                            • {s.name}: <span className="font-semibold">{s.template?.name}</span>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Add Another Class Button */}
          <button
            type="button"
            onClick={handleAddAnotherClass}
            className="w-full py-2 border-2 border-dashed border-neutral-300 dark:border-neutral-600 rounded-lg text-neutral-600 dark:text-neutral-400 hover:border-primary-500 hover:text-primary-600 transition-colors"
          >
            + Add Another Class
          </button>

          {/* Submit Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-neutral-200 dark:border-neutral-700">
            <button
              type="button"
              className="px-6 py-2 border border-neutral-300 dark:border-neutral-600 rounded-lg text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-700 transition-colors disabled:opacity-50"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Assigning...' : 'Assign Teacher'}
            </button>
          </div>
        </form>
      </div>

      {/* Template Selection Modal - Uses same templates as Academics page */}
      <TemplateSelectionModal
        isOpen={templateModalState.isOpen}
        onClose={() =>
          setTemplateModalState({ isOpen: false, classIndex: -1, subjectName: '' })
        }
        onSelectTemplate={handleTemplateSelect}
        subjectName={templateModalState.subjectName}
        className={
          templateModalState.classIndex !== -1
            ? getClassName(classAssignments[templateModalState.classIndex])
            : ''
        }
        templates={templates}
        loading={templatesLoading}
      />
    </>
  );
};

export default TeacherClassAssignmentForm;
