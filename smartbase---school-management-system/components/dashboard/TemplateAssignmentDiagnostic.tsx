import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import { User } from '../../types';

interface TemplateAssignmentDiagnosticProps {
  currentUser: User;
}

/**
 * Diagnostic component to debug template assignment issues
 * Shows all template assignments for the current teacher
 */
const TemplateAssignmentDiagnostic: React.FC<TemplateAssignmentDiagnosticProps> = ({ currentUser }) => {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDiagnostic, setShowDiagnostic] = useState(false);

  useEffect(() => {
    if (!showDiagnostic || !currentUser.schoolId) return;

    const fetchAssignments = async () => {
      setLoading(true);
      try {
        console.log('🔍 DIAGNOSTIC: Fetching all template assignments for teacher:', currentUser.id);
        
        // Query 1: By instructorId
        const q1 = query(
          collection(db, 'templateAssignments'),
          where('schoolId', '==', currentUser.schoolId),
          where('instructorId', '==', currentUser.id)
        );
        
        const snapshot1 = await getDocs(q1);
        console.log(`📊 Found ${snapshot1.docs.length} assignments by instructorId`);
        
        // Query 2: By teacherId (legacy)
        const q2 = query(
          collection(db, 'templateAssignments'),
          where('schoolId', '==', currentUser.schoolId),
          where('teacherId', '==', currentUser.id)
        );
        
        const snapshot2 = await getDocs(q2);
        console.log(`📊 Found ${snapshot2.docs.length} assignments by teacherId`);
        
        // Combine and deduplicate
        const allDocs = [...snapshot1.docs, ...snapshot2.docs];
        const uniqueDocs = Array.from(new Map(allDocs.map(doc => [doc.id, doc])).values());
        
        const assignmentData = uniqueDocs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        console.log('📋 All assignments:', assignmentData);
        setAssignments(assignmentData);
      } catch (error) {
        console.error('❌ Error fetching assignments:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
  }, [showDiagnostic, currentUser]);

  if (!showDiagnostic) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <button
          onClick={() => setShowDiagnostic(true)}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-lg text-sm font-medium"
        >
          🔍 Debug Templates
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-purple-600 text-white p-6 rounded-t-xl sticky top-0">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">🔍 Template Assignment Diagnostic</h2>
              <p className="text-purple-100 text-sm mt-1">
                Teacher: {currentUser.firstName} {currentUser.lastName} ({currentUser.id})
              </p>
            </div>
            <button
              onClick={() => setShowDiagnostic(false)}
              className="text-white hover:bg-white/20 rounded-full p-2"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-600 dark:text-gray-400">Loading assignments...</p>
            </div>
          ) : assignments.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">❌</div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                No Template Assignments Found
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                No templates are assigned to this teacher in Firebase
              </p>
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 text-left">
                <p className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">What to do:</p>
                <ol className="text-sm text-yellow-700 dark:text-yellow-300 list-decimal list-inside space-y-1">
                  <li>Go to Admin Dashboard</li>
                  <li>Click "Manage Users" → Find this teacher</li>
                  <li>Click "Assign Classes" button</li>
                  <li>Add classes and subjects</li>
                  <li>Click on each subject to select a template</li>
                  <li>Click "Assign Classes and Templates"</li>
                </ol>
              </div>
            </div>
          ) : (
            <>
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <p className="font-semibold text-green-800 dark:text-green-200">
                  ✅ Found {assignments.length} template assignment(s)
                </p>
              </div>

              {assignments.map((assignment, idx) => (
                <div key={assignment.id} className="bg-gray-50 dark:bg-neutral-700 rounded-lg p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                      #{idx + 1}: {assignment.templateName || 'Unnamed Template'}
                    </h3>
                    <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs font-medium rounded-full">
                      {assignment.status || 'assigned'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="font-semibold text-gray-700 dark:text-gray-300">Document ID:</span>
                      <code className="ml-2 text-xs bg-white dark:bg-neutral-800 px-2 py-1 rounded">{assignment.id}</code>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-700 dark:text-gray-300">Template ID:</span>
                      <code className="ml-2 text-xs bg-white dark:bg-neutral-800 px-2 py-1 rounded">{assignment.templateId || 'N/A'}</code>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-700 dark:text-gray-300">Class ID:</span>
                      <code className="ml-2 text-xs bg-white dark:bg-neutral-800 px-2 py-1 rounded">{assignment.classId || 'N/A'}</code>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-700 dark:text-gray-300">Class Name:</span>
                      <span className="ml-2 text-gray-900 dark:text-white">{assignment.className || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-700 dark:text-gray-300">Subject:</span>
                      <span className="ml-2 text-gray-900 dark:text-white">{assignment.subject || assignment.subjectName || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-700 dark:text-gray-300">Grade:</span>
                      <span className="ml-2 text-gray-900 dark:text-white">{assignment.grade || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-700 dark:text-gray-300">Instructor ID:</span>
                      <code className="ml-2 text-xs bg-white dark:bg-neutral-800 px-2 py-1 rounded">{assignment.instructorId || assignment.teacherId || 'N/A'}</code>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-700 dark:text-gray-300">Elements:</span>
                      <span className="ml-2 text-gray-900 dark:text-white">
                        {assignment.templateElements?.length || assignment.elements?.length || 0} element(s)
                      </span>
                    </div>
                  </div>

                  {/* Show what gradebook will look for */}
                  <div className="mt-3 pt-3 border-t border-gray-200 dark:border-neutral-600">
                    <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2">
                      ⚠️ Gradebook Query Requirements:
                    </p>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <span className="font-semibold">instructorId:</span>
                        <span className={`ml-1 ${assignment.instructorId === currentUser.id ? 'text-green-600' : 'text-red-600'}`}>
                          {assignment.instructorId === currentUser.id ? '✓ Match' : '✗ No Match'}
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold">subject:</span>
                        <span className={`ml-1 ${assignment.subject ? 'text-green-600' : 'text-red-600'}`}>
                          {assignment.subject ? '✓ Present' : '✗ Missing'}
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold">schoolId:</span>
                        <span className={`ml-1 ${assignment.schoolId === currentUser.schoolId ? 'text-green-600' : 'text-red-600'}`}>
                          {assignment.schoolId === currentUser.schoolId ? '✓ Match' : '✗ No Match'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 dark:border-neutral-700 p-6 bg-gray-50 dark:bg-neutral-750 rounded-b-xl">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Check browser console (F12) for detailed logs
            </p>
            <button
              onClick={() => setShowDiagnostic(false)}
              className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateAssignmentDiagnostic;
