import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import { User } from '../../types';
import { TeacherClassAssignmentForm } from '../../src/components/admin/TeacherClassAssignmentForm';
import { AdminTemplateSelection } from './AdminTemplateSelection';
import Spinner from '../ui/Spinner';

interface TeacherAssignmentManagerProps {
  currentUser: User;
}

interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar?: string;
}

const TeacherAssignmentManager: React.FC<TeacherAssignmentManagerProps> = ({ currentUser }) => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showTemplateSelection, setShowTemplateSelection] = useState(false);
  const [templateContext, setTemplateContext] = useState<any>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<{ id: string; name: string; elements: any[] } | null>(null);

  useEffect(() => {
    fetchTeachers();
  }, [currentUser.schoolId]);

  const fetchTeachers = async () => {
    if (!currentUser.schoolId) return;

    try {
      setLoading(true);
      const teachersRef = collection(db, 'users');
      const q = query(
        teachersRef,
        where('schoolId', '==', currentUser.schoolId),
        where('role', '==', 'teacher')
      );

      const snapshot = await getDocs(q);
      const teachersData: Teacher[] = [];

      snapshot.forEach((doc) => {
        const data = doc.data();
        teachersData.push({
          id: doc.id,
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          email: data.email || '',
          avatar: data.avatar,
        });
      });

      setTeachers(teachersData);
    } catch (error) {
      console.error('Error fetching teachers:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTeachers = teachers.filter((teacher) =>
    `${teacher.firstName} ${teacher.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    teacher.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleNavigateToTemplates = (context: any) => {
    setTemplateContext(context);
    setShowTemplateSelection(true);
  };

  const handleTemplateSelected = (template: { id: string; name: string; elements: any[] }) => {
    setSelectedTemplate(template);
    setShowTemplateSelection(false);
  };

  const handleBackFromTemplates = () => {
    setShowTemplateSelection(false);
    setTemplateContext(null);
  };

  const handleAssignmentComplete = (assignments: any[]) => {
    console.log('✅ Assignments completed:', assignments);
    // Go back to teacher list
    setSelectedTeacher(null);
    setSelectedTemplate(null);
    // Optionally refresh data or show success message
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  // Show template selection view
  if (showTemplateSelection && templateContext) {
    return (
      <AdminTemplateSelection
        currentUser={currentUser}
        subjectName={templateContext.subjectName}
        className={templateContext.className}
        onBack={handleBackFromTemplates}
        onSelectTemplate={handleTemplateSelected}
      />
    );
  }

  // Show assignment form if a teacher is selected
  if (selectedTeacher) {
    return (
      <div>
        <button
          onClick={() => {
            setSelectedTeacher(null);
            setSelectedTemplate(null);
          }}
          className="mb-6 flex items-center text-neutral-600 dark:text-neutral-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
        >
          <svg
            className="w-5 h-5 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to Teachers List
        </button>

        <TeacherClassAssignmentForm
          teacherId={selectedTeacher.id}
          teacherName={`${selectedTeacher.firstName} ${selectedTeacher.lastName}`}
          schoolId={currentUser.schoolId}
          onSubmit={handleAssignmentComplete}
          onNavigateToTemplates={handleNavigateToTemplates}
          selectedTemplateFromAcademics={selectedTemplate}
        />
      </div>
    );
  }

  // Show teachers list
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-neutral-900 dark:text-white">
          Teacher Assignments
        </h2>
        <p className="text-neutral-600 dark:text-neutral-400 mt-2">
          Select a teacher to assign classes, subjects, and grading templates
        </p>
      </div>

      {/* Search Bar */}
      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow p-4">
        <div className="relative">
          <input
            type="text"
            placeholder="Search teachers by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 pl-10 border border-neutral-300 dark:border-neutral-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-neutral-700 dark:text-white"
          />
          <svg
            className="w-5 h-5 absolute left-3 top-2.5 text-neutral-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      {/* Teachers List */}
      {filteredTeachers.length === 0 ? (
        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow p-12 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-neutral-100 dark:bg-neutral-700 rounded-full mb-4">
            <svg
              className="w-8 h-8 text-neutral-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-2">
            No Teachers Found
          </h3>
          <p className="text-neutral-600 dark:text-neutral-400">
            {searchQuery
              ? 'Try adjusting your search terms'
              : 'No teachers have been added to your school yet'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTeachers.map((teacher) => (
            <button
              key={teacher.id}
              onClick={() => setSelectedTeacher(teacher)}
              className="bg-white dark:bg-neutral-800 rounded-lg shadow hover:shadow-lg transition-all p-6 text-left border-2 border-transparent hover:border-primary-500"
            >
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0">
                  {teacher.avatar ? (
                    <img
                      src={teacher.avatar}
                      alt={`${teacher.firstName} ${teacher.lastName}`}
                      className="w-12 h-12 rounded-full"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                      <span className="text-lg font-semibold text-primary-600 dark:text-primary-400">
                        {teacher.firstName[0]}{teacher.lastName[0]}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-neutral-900 dark:text-white truncate">
                    {teacher.firstName} {teacher.lastName}
                  </h3>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400 truncate">
                    {teacher.email}
                  </p>
                </div>
                <div className="flex-shrink-0">
                  <svg
                    className="w-5 h-5 text-neutral-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Info Box */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <svg
            className="w-6 h-6 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <div>
            <h4 className="font-semibold text-blue-900 dark:text-blue-300 mb-1">
              How it works
            </h4>
            <ul className="text-sm text-blue-800 dark:text-blue-400 space-y-1">
              <li>• Click on a teacher to assign them to classes and subjects</li>
              <li>• When you click a subject, you'll be prompted to select a grading template</li>
              <li>• Teachers will see their assigned templates when they click on subjects</li>
              <li>• Templates provide an Excel-like interface for grade entry</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherAssignmentManager;
