import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import { User } from '../../types';
import { useSpreadsheetTemplates } from '../../hooks/useSpreadsheetTemplates';
import { AdminTemplateSelection } from './AdminTemplateSelection';
import toast from 'react-hot-toast';
import Card from '../ui/Card';
import Button from '../ui/Button';

interface ClassSubjectTemplateManagerProps {
  currentUser: User;
}

interface ClassInfo {
  id: string;
  name: string;
  grade: number;
  section?: string;
}

interface SubjectInfo {
  id: string;
  name: string;
  classId: string;
}

interface AssignedTemplate {
  id: string;
  templateId: string;
  templateName: string;
  classId: string;
  className: string;
  subject: string;
  assignedBy: string;
  assignedAt: any;
}

/**
 * ClassSubjectTemplateManager Component
 * 
 * Allows admins to assign templates directly to class-subject combinations.
 * Similar flow to teacher assignment, but for managing class curricula.
 */
const ClassSubjectTemplateManager: React.FC<ClassSubjectTemplateManagerProps> = ({ currentUser }) => {
  const [classes, setClasses] = useState<ClassInfo[]>([]);
  const [subjects, setSubjects] = useState<SubjectInfo[]>([]);
  const [selectedClass, setSelectedClass] = useState<ClassInfo | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [assignedTemplates, setAssignedTemplates] = useState<AssignedTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Template selection state
  const [showTemplateSelection, setShowTemplateSelection] = useState(false);
  const [templateContext, setTemplateContext] = useState<any>(null);
  
  const { templates } = useSpreadsheetTemplates({
    schoolId: currentUser?.schoolId,
    isActive: true,
    realtime: true,
  });

  // Fetch classes
  useEffect(() => {
    fetchClasses();
  }, [currentUser.schoolId]);

  // Fetch subjects when class is selected
  useEffect(() => {
    if (selectedClass) {
      fetchSubjectsForClass(selectedClass.id);
    }
  }, [selectedClass]);

  // Fetch assigned templates
  useEffect(() => {
    if (selectedClass && selectedSubject) {
      fetchAssignedTemplates();
    }
  }, [selectedClass, selectedSubject]);

  const fetchClasses = async () => {
    if (!currentUser.schoolId) return;

    try {
      setLoading(true);
      
      // Get unique classes from users
      const usersQuery = query(
        collection(db, 'users'),
        where('schoolId', '==', currentUser.schoolId),
        where('role', '==', 'student')
      );

      const snapshot = await getDocs(usersQuery);
      const classMap = new Map<string, ClassInfo>();

      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.grade) {
          const classId = `grade_${data.grade}${data.section ? `_${data.section}` : ''}`;
          const className = `Grade ${data.grade}${data.section ? ` - Section ${data.section}` : ''}`;
          
          if (!classMap.has(classId)) {
            classMap.set(classId, {
              id: classId,
              name: className,
              grade: data.grade,
              section: data.section
            });
          }
        }
      });

      const uniqueClasses = Array.from(classMap.values()).sort((a, b) => a.grade - b.grade);
      setClasses(uniqueClasses);
      
      if (uniqueClasses.length > 0 && !selectedClass) {
        setSelectedClass(uniqueClasses[0]);
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
      toast.error('Failed to load classes');
    } finally {
      setLoading(false);
    }
  };

  const fetchSubjectsForClass = async (classId: string) => {
    // Default subjects for all classes
    const defaultSubjects = [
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

    const subjectList = defaultSubjects.map((subject, idx) => ({
      id: `${classId}_${subject}`,
      name: subject,
      classId: classId
    }));

    setSubjects(subjectList);
  };

  const fetchAssignedTemplates = async () => {
    if (!currentUser.schoolId || !selectedClass || !selectedSubject) return;

    try {
      const templatesQuery = query(
        collection(db, 'classSubjectTemplates'),
        where('schoolId', '==', currentUser.schoolId),
        where('classId', '==', selectedClass.id),
        where('subject', '==', selectedSubject)
      );

      const snapshot = await getDocs(templatesQuery);
      const templates = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as AssignedTemplate));

      setAssignedTemplates(templates);
    } catch (error) {
      console.error('Error fetching assigned templates:', error);
    }
  };

  const handleAssignTemplateClick = () => {
    if (!selectedClass || !selectedSubject) {
      toast.error('Please select a class and subject first');
      return;
    }

    setTemplateContext({
      classId: selectedClass.id,
      className: selectedClass.name,
      subject: selectedSubject,
    });
    setShowTemplateSelection(true);
  };

  const handleTemplateSelected = async (template: { id: string; name: string; elements: any[] }) => {
    if (!templateContext || !currentUser.schoolId) return;

    try {
      // Check if template already assigned
      const existing = assignedTemplates.find(at => at.templateId === template.id);
      if (existing) {
        toast.error('This template is already assigned to this class-subject combination');
        setShowTemplateSelection(false);
        return;
      }

      // Create assignment record
      await addDoc(collection(db, 'classSubjectTemplates'), {
        schoolId: currentUser.schoolId,
        templateId: template.id,
        templateName: template.name,
        classId: templateContext.classId,
        className: templateContext.className,
        grade: selectedClass?.grade,
        section: selectedClass?.section || '',
        subject: templateContext.subject,
        templateElements: template.elements,
        assignedBy: currentUser.id,
        assignedByName: `${currentUser.firstName} ${currentUser.lastName}`,
        assignedAt: serverTimestamp(),
        isActive: true,
      });

      toast.success(`Template "${template.name}" assigned to ${templateContext.className} - ${templateContext.subject}`);
      
      // Refresh assigned templates
      fetchAssignedTemplates();
      setShowTemplateSelection(false);
      setTemplateContext(null);
    } catch (error) {
      console.error('Error assigning template:', error);
      toast.error('Failed to assign template');
    }
  };

  const handleBackFromTemplates = () => {
    setShowTemplateSelection(false);
    setTemplateContext(null);
  };

  // Show template selection view
  if (showTemplateSelection && templateContext) {
    return (
      <AdminTemplateSelection
        currentUser={currentUser}
        subjectName={templateContext.subject}
        className={templateContext.className}
        onBack={handleBackFromTemplates}
        onSelectTemplate={handleTemplateSelected}
      />
    );
  }

  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-gray-600">Loading classes...</div>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
              Class-Subject Template Management
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
              Assign grading templates to specific class-subject combinations
            </p>
          </div>
        </div>

        {/* Selection Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Class Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Select Class
            </label>
            <select
              value={selectedClass?.id || ''}
              onChange={(e) => {
                const cls = classes.find(c => c.id === e.target.value);
                setSelectedClass(cls || null);
                setSelectedSubject('');
              }}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-neutral-700 dark:text-white"
            >
              {classes.map(cls => (
                <option key={cls.id} value={cls.id}>
                  {cls.name}
                </option>
              ))}
            </select>
          </div>

          {/* Subject Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Select Subject
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-neutral-700 dark:text-white"
              disabled={!selectedClass}
            >
              <option value="">-- Select Subject --</option>
              {subjects.map(subject => (
                <option key={subject.id} value={subject.name}>
                  {subject.name}
                </option>
              ))}
            </select>
          </div>

          {/* Assign Button */}
          <div className="flex items-end">
            <Button
              onClick={handleAssignTemplateClick}
              disabled={!selectedClass || !selectedSubject}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Assign Template
            </Button>
          </div>
        </div>
      </Card>

      {/* Assigned Templates List */}
      {selectedClass && selectedSubject && (
        <Card className="p-6">
          <h3 className="text-xl font-bold text-neutral-900 dark:text-white mb-4">
            Assigned Templates for {selectedClass.name} - {selectedSubject}
          </h3>

          {assignedTemplates.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 dark:bg-neutral-800 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600">
              <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-gray-600 dark:text-gray-400 mb-2">
                No templates assigned yet
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-500">
                Click "Assign Template" above to add a grading template for this class-subject combination
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {assignedTemplates.map((assigned) => (
                <div
                  key={assigned.id}
                  className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-green-100 dark:bg-green-800 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-green-600 dark:text-green-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        {assigned.templateName}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Assigned by {assigned.assignedByName} on{' '}
                        {assigned.assignedAt?.toDate?.().toLocaleDateString() || 'Recently'}
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-green-100 dark:bg-green-800 text-green-800 dark:text-green-200 text-sm font-medium rounded-full">
                    ✓ Active
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Info Card */}
      <Card className="p-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
        <div className="flex items-start space-x-3">
          <svg className="w-6 h-6 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h4 className="font-semibold text-blue-900 dark:text-blue-200 mb-2">
              How Template Assignment Works
            </h4>
            <ul className="text-sm text-blue-800 dark:text-blue-300 space-y-1 list-disc list-inside">
              <li>Select a class and subject from the dropdowns above</li>
              <li>Click "Assign Template" to choose from your Academics templates library</li>
              <li>The selected template will be used by all teachers for that class-subject combination</li>
              <li>Teachers will see this template in their Gradebook when they select this class and subject</li>
              <li>You can assign different templates for different subjects in the same class</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ClassSubjectTemplateManager;
