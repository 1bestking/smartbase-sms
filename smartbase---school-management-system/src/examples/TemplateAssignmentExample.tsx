/**
 * EXAMPLE FILE - Template Assignment Feature Integration
 * 
 * This file demonstrates how to integrate the template assignment feature
 * into both admin and teacher dashboards.
 */

import React, { useState } from 'react';
import { TeacherClassAssignmentForm } from '../components/admin/TeacherClassAssignmentForm';
import { AssignedTemplateView } from '../components/teacher/AssignedTemplateView';
import { useAuth } from '../context/AuthContext';

// ============================================================================
// EXAMPLE 1: Admin Dashboard Integration
// ============================================================================

export const AdminTeacherManagementPage: React.FC = () => {
  const [selectedTeacher, setSelectedTeacher] = useState<any>(null);
  const { user } = useAuth();

  // Mock teacher list - in production, fetch from Firebase
  const teachers = [
    { id: 'teacher1', name: 'John Paul', email: 'john@school.com' },
    { id: 'teacher2', name: 'Mary Smith', email: 'mary@school.com' },
    { id: 'teacher3', name: 'David Johnson', email: 'david@school.com' },
  ];

  const handleAssignmentComplete = (assignments: any[]) => {
    console.log('✅ Teacher assignments completed:', assignments);
    
    // Optional: Navigate back to teacher list or show success message
    // router.push('/admin/teachers');
    
    // Optional: Clear selection to return to teacher list
    setSelectedTeacher(null);
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 p-6">
      {!selectedTeacher ? (
        // Teacher Selection View
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-white mb-6">
            Teacher Management
          </h1>
          
          <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Select a Teacher to Assign Classes</h2>
            
            <div className="space-y-3">
              {teachers.map((teacher) => (
                <button
                  key={teacher.id}
                  onClick={() => setSelectedTeacher(teacher)}
                  className="w-full p-4 border-2 border-neutral-200 dark:border-neutral-700 rounded-lg hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all text-left"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-neutral-900 dark:text-white">
                        {teacher.name}
                      </div>
                      <div className="text-sm text-neutral-600 dark:text-neutral-400">
                        {teacher.email}
                      </div>
                    </div>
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
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        // Teacher Assignment Form View
        <div>
          <button
            onClick={() => setSelectedTeacher(null)}
            className="mb-4 flex items-center text-primary-600 hover:text-primary-700"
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
            Back to Teacher List
          </button>

          <TeacherClassAssignmentForm
            teacherId={selectedTeacher.id}
            teacherName={selectedTeacher.name}
            schoolId={user?.schoolId || ''}
            onSubmit={handleAssignmentComplete}
          />
        </div>
      )}
    </div>
  );
};

// ============================================================================
// EXAMPLE 2: Teacher Dashboard Integration
// ============================================================================

export const TeacherSubjectDashboard: React.FC = () => {
  const [selectedSubject, setSelectedSubject] = useState<{
    name: string;
    id: string;
  } | null>(null);

  // Mock teacher data - in production, fetch from useAuth() or Firebase
  const currentClass = {
    id: 'school123_grade7',
    name: 'Grade 7',
    grade: 7,
  };

  // Mock subjects - in production, fetch teacher's assigned subjects
  const subjects = [
    { id: 'math', name: 'Mathematics', icon: '📊', color: 'blue' },
    { id: 'english', name: 'English Language', icon: '📚', color: 'green' },
    { id: 'science', name: 'Science', icon: '🔬', color: 'purple' },
    { id: 'art', name: 'Art', icon: '🎨', color: 'pink' },
    { id: 'music', name: 'Music', icon: '🎵', color: 'yellow' },
    { id: 'computer', name: 'Computer Science', icon: '💻', color: 'indigo' },
  ];

  const getColorClasses = (color: string, isSelected: boolean) => {
    const colors = {
      blue: isSelected
        ? 'bg-blue-500 text-white'
        : 'bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 text-blue-700 dark:text-blue-300',
      green: isSelected
        ? 'bg-green-500 text-white'
        : 'bg-gradient-to-r from-green-50 to-emerald-100 dark:from-green-900/30 dark:to-emerald-800/30 text-green-700 dark:text-green-300',
      purple: isSelected
        ? 'bg-purple-500 text-white'
        : 'bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/30 dark:to-purple-800/30 text-purple-700 dark:text-purple-300',
      pink: isSelected
        ? 'bg-pink-500 text-white'
        : 'bg-gradient-to-r from-pink-50 to-pink-100 dark:from-pink-900/30 dark:to-pink-800/30 text-pink-700 dark:text-pink-300',
      yellow: isSelected
        ? 'bg-yellow-500 text-white'
        : 'bg-gradient-to-r from-yellow-50 to-yellow-100 dark:from-yellow-900/30 dark:to-yellow-800/30 text-yellow-700 dark:text-yellow-300',
      indigo: isSelected
        ? 'bg-indigo-500 text-white'
        : 'bg-gradient-to-r from-indigo-50 to-indigo-100 dark:from-indigo-900/30 dark:to-indigo-800/30 text-indigo-700 dark:text-indigo-300',
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-white mb-2">
            {currentClass.name}
          </h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            Select a subject to view your grading template
          </p>
        </div>

        {/* Subject Grid */}
        <div className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg p-8">
          <h2 className="text-xl font-semibold text-neutral-900 dark:text-white mb-6">
            My Subjects
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjects.map((subject) => (
              <button
                key={subject.id}
                onClick={() => setSelectedSubject(subject)}
                className={`
                  px-4 py-4 rounded-xl text-sm font-medium 
                  transition-all duration-200 
                  border border-transparent
                  hover:scale-105 hover:shadow-lg
                  ${getColorClasses(subject.color, false)}
                `}
                title="Click to open Master Grade Sheet"
              >
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{subject.icon}</span>
                  <span className="font-semibold">{subject.name}</span>
                </div>
              </button>
            ))}
          </div>

          {/* Info Box */}
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <p className="text-sm text-blue-800 dark:text-blue-300">
              <span className="font-semibold">💡 Tip:</span> Click on any subject to open your
              assigned grading template. Your progress is automatically saved as you work.
            </p>
          </div>
        </div>

        {/* Statistics Cards (Optional) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div className="bg-white dark:bg-neutral-800 rounded-lg shadow p-6">
            <div className="text-sm text-neutral-600 dark:text-neutral-400 mb-1">
              Total Students
            </div>
            <div className="text-3xl font-bold text-neutral-900 dark:text-white">32</div>
          </div>
          
          <div className="bg-white dark:bg-neutral-800 rounded-lg shadow p-6">
            <div className="text-sm text-neutral-600 dark:text-neutral-400 mb-1">
              Subjects Teaching
            </div>
            <div className="text-3xl font-bold text-neutral-900 dark:text-white">
              {subjects.length}
            </div>
          </div>
          
          <div className="bg-white dark:bg-neutral-800 rounded-lg shadow p-6">
            <div className="text-sm text-neutral-600 dark:text-neutral-400 mb-1">
              Grades Submitted
            </div>
            <div className="text-3xl font-bold text-green-600 dark:text-green-400">18/32</div>
          </div>
        </div>
      </div>

      {/* Template View Modal */}
      {selectedSubject && (
        <AssignedTemplateView
          classId={currentClass.id}
          className={currentClass.name}
          subjectName={selectedSubject.name}
          onClose={() => setSelectedSubject(null)}
        />
      )}
    </div>
  );
};

// ============================================================================
// EXAMPLE 3: Simplified Integration (Minimal Code)
// ============================================================================

export const MinimalExample: React.FC = () => {
  const [showTemplate, setShowTemplate] = useState(false);

  return (
    <>
      {/* Just a simple button that opens the template */}
      <button onClick={() => setShowTemplate(true)}>
        📊 View Grading Template
      </button>

      {showTemplate && (
        <AssignedTemplateView
          classId="school123_grade7"
          className="Grade 7"
          subjectName="Mathematics"
          onClose={() => setShowTemplate(false)}
        />
      )}
    </>
  );
};

export default {
  AdminTeacherManagementPage,
  TeacherSubjectDashboard,
  MinimalExample,
};
