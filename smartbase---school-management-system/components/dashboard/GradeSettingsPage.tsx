import React, { useState } from 'react';
import { GradeSettingsModal } from './academics/GradeSettingsModal';
import { User } from '../../types';

interface GradeSettingsPageProps {
  currentUser: User;
}

const GradeSettingsPage: React.FC<GradeSettingsPageProps> = ({ currentUser }) => {
  const schoolId = currentUser?.schoolId;
  const [isModalOpen, setIsModalOpen] = useState(true);

  if (!schoolId) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500 dark:text-gray-400">No school ID found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white">Grade Settings</h1>
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-400 mt-2">
          Configure grade keywords and calculation formulas for your school
        </p>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">Grade Keywords</h3>
              <p className="text-sm text-blue-800 dark:text-blue-200">
                Define keywords like "Assignment", "Exam", "Quiz" with maximum point values. 
                When teachers create grade sheets with these keywords in column headers, the points are automatically enforced.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-green-900 dark:text-green-100 mb-1">Grade Formulas</h3>
              <p className="text-sm text-green-800 dark:text-green-200">
                Create calculation formulas using your defined keywords. 
                For example: "(Assignment + Exam + Quiz) / 3" automatically calculates averages in grade sheets.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Example Section */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Example Usage</h2>
        
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Step 1: Define Keywords</h3>
            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs rounded-full font-medium">Assignment = 40 pts</span>
                <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs rounded-full font-medium">Exam = 20 pts</span>
                <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs rounded-full font-medium">Quiz = 10 pts</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Step 2: Create Formula</h3>
            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
              <code className="text-sm text-gray-800 dark:text-gray-200">
                Average = (Assignment + Exam + Quiz) / 3
              </code>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Step 3: Result</h3>
            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
              <p className="text-sm text-gray-700 dark:text-gray-300">
                ✅ Teachers create columns with "Assignment 1", "Midterm Exam", "Pop Quiz"
                <br />
                ✅ Maximum points auto-set to 40, 20, 10 respectively
                <br />
                ✅ "Average" column auto-calculates using your formula
                <br />
                ✅ Teachers cannot exceed defined point limits
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Open Settings Button */}
      <div className="flex justify-center pt-4">
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-indigo-700 transform hover:scale-105 transition-all duration-200 shadow-lg flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          Configure Grade Settings
        </button>
      </div>

      {/* Grade Settings Modal */}
      <GradeSettingsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        schoolId={schoolId}
        userId={currentUser.uid || currentUser.id}
      />
    </div>
  );
};

export default GradeSettingsPage;
