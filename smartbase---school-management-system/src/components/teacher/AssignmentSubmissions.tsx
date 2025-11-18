import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  doc,
  serverTimestamp,
  orderBy,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import { showToast } from '../../utils/toast';

interface Assignment {
  id: string;
  title: string;
  subject: string;
  grade: number;
  dueDate: string;
  totalPoints: number;
  submissionCount?: number;
}

interface Submission {
  id: string;
  assignmentId: string;
  assignmentTitle: string;
  studentId: string;
  studentName: string;
  submittedAt: any;
  content: string;
  attachments?: string[];
  status: 'submitted' | 'graded' | 'returned' | 'late';
  grade?: number;
  feedback?: string;
  gradedAt?: any;
  gradedBy?: string;
}

export const AssignmentSubmissions: React.FC = () => {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [loading, setLoading] = useState(true);
  const [grading, setGrading] = useState(false);
  
  const [gradeForm, setGradeForm] = useState({
    grade: '',
    feedback: '',
  });

  useEffect(() => {
    if (user?.uid) {
      loadAssignments();
    }
  }, [user?.uid]);

  useEffect(() => {
    if (selectedAssignment) {
      loadSubmissions(selectedAssignment.id);
    }
  }, [selectedAssignment]);

  const loadAssignments = async () => {
    if (!user?.schoolId || !user?.uid) return;

    try {
      setLoading(true);
      const assignmentsRef = collection(db, 'assignments');
      const assignmentsQuery = query(
        assignmentsRef,
        where('schoolId', '==', user.schoolId),
        where('teacherId', '==', user.uid),
        orderBy('dueDate', 'desc')
      );

      const snapshot = await getDocs(assignmentsQuery);
      const assignmentsData = await Promise.all(
        snapshot.docs.map(async (assignmentDoc) => {
          const assignment = { id: assignmentDoc.id, ...assignmentDoc.data() } as Assignment;

          // Count submissions for this assignment
          const submissionsRef = collection(db, 'submissions');
          const submissionsQuery = query(
            submissionsRef,
            where('assignmentId', '==', assignment.id)
          );
          const submissionsSnapshot = await getDocs(submissionsQuery);
          assignment.submissionCount = submissionsSnapshot.size;

          return assignment;
        })
      );

      setAssignments(assignmentsData);
    } catch (error) {
      console.error('Error loading assignments:', error);
      showToast.error('Failed to load assignments');
    } finally {
      setLoading(false);
    }
  };

  const loadSubmissions = async (assignmentId: string) => {
    try {
      const submissionsRef = collection(db, 'submissions');
      const submissionsQuery = query(
        submissionsRef,
        where('assignmentId', '==', assignmentId),
        orderBy('submittedAt', 'desc')
      );

      const snapshot = await getDocs(submissionsQuery);
      const submissionsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Submission[];

      setSubmissions(submissionsData);
    } catch (error) {
      console.error('Error loading submissions:', error);
      showToast.error('Failed to load submissions');
    }
  };

  const handleGradeSubmission = async () => {
    if (!selectedSubmission || !selectedAssignment) return;

    const gradeNum = Number(gradeForm.grade);
    if (isNaN(gradeNum) || gradeNum < 0 || gradeNum > selectedAssignment.totalPoints) {
      showToast.error(`Grade must be between 0 and ${selectedAssignment.totalPoints}`);
      return;
    }

    try {
      setGrading(true);
      const submissionRef = doc(db, 'submissions', selectedSubmission.id);
      
      await updateDoc(submissionRef, {
        status: 'graded',
        grade: gradeNum,
        feedback: gradeForm.feedback,
        gradedAt: serverTimestamp(),
        gradedBy: user?.uid,
        gradedByName: `${user?.firstName} ${user?.lastName}`,
      });

      showToast.success('Submission graded successfully');
      
      // Reload submissions
      await loadSubmissions(selectedAssignment.id);
      
      // Clear form and close
      setGradeForm({ grade: '', feedback: '' });
      setSelectedSubmission(null);
    } catch (error) {
      console.error('Error grading submission:', error);
      showToast.error('Failed to grade submission');
    } finally {
      setGrading(false);
    }
  };

  const handleReturnSubmission = async (submissionId: string) => {
    try {
      const submissionRef = doc(db, 'submissions', submissionId);
      await updateDoc(submissionRef, {
        status: 'returned',
      });

      showToast.success('Submission returned to student');
      if (selectedAssignment) {
        await loadSubmissions(selectedAssignment.id);
      }
    } catch (error) {
      console.error('Error returning submission:', error);
      showToast.error('Failed to return submission');
    }
  };

  const getStatusBadge = (status: Submission['status']) => {
    const styles = {
      submitted: 'bg-blue-100 text-blue-800',
      graded: 'bg-green-100 text-green-800',
      returned: 'bg-purple-100 text-purple-800',
      late: 'bg-red-100 text-red-800',
    };

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${styles[status]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-600">Loading assignments...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">Assignment Submissions</h2>
        <p className="text-gray-600 mt-1">Review and grade student submissions</p>
      </div>

      {!selectedAssignment ? (
        /* Assignments List */
        <div className="space-y-4">
          {assignments.length === 0 ? (
            <div className="bg-gray-50 rounded-lg p-12 text-center">
              <svg
                className="w-16 h-16 text-gray-400 mx-auto mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No assignments yet</h3>
              <p className="text-gray-600">Create an assignment to see submissions here</p>
            </div>
          ) : (
            assignments.map((assignment) => (
              <div
                key={assignment.id}
                className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-6 cursor-pointer"
                onClick={() => setSelectedAssignment(assignment)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">{assignment.title}</h3>
                    <div className="mt-2 flex gap-4 text-sm text-gray-600">
                      <span>📚 {assignment.subject}</span>
                      <span>📊 Grade {assignment.grade}</span>
                      <span>📅 Due: {new Date(assignment.dueDate).toLocaleDateString()}</span>
                      <span>🎯 {assignment.totalPoints} points</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="text-2xl font-bold text-blue-600">
                      {assignment.submissionCount || 0}
                    </div>
                    <div className="text-sm text-gray-600">submissions</div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        /* Submissions View */
        <div className="space-y-6">
          {/* Back Button & Assignment Info */}
          <div className="bg-white rounded-lg shadow p-6">
            <button
              onClick={() => {
                setSelectedAssignment(null);
                setSubmissions([]);
                setSelectedSubmission(null);
              }}
              className="text-blue-600 hover:text-blue-700 flex items-center gap-2 mb-4"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Back to Assignments
            </button>

            <h3 className="text-xl font-bold text-gray-900">{selectedAssignment.title}</h3>
            <div className="mt-2 flex gap-4 text-sm text-gray-600">
              <span>📚 {selectedAssignment.subject}</span>
              <span>📊 Grade {selectedAssignment.grade}</span>
              <span>🎯 {selectedAssignment.totalPoints} points</span>
            </div>
          </div>

          {/* Submissions List */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            {submissions.length === 0 ? (
              <div className="p-12 text-center text-gray-600">
                No submissions yet for this assignment
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Student
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Submitted
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Grade
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {submissions.map((submission) => (
                      <tr key={submission.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900">{submission.studentName}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {formatDate(submission.submittedAt)}
                        </td>
                        <td className="px-6 py-4">{getStatusBadge(submission.status)}</td>
                        <td className="px-6 py-4">
                          {submission.grade !== undefined ? (
                            <span className="font-semibold text-gray-900">
                              {submission.grade}/{selectedAssignment.totalPoints}
                            </span>
                          ) : (
                            <span className="text-gray-400">Not graded</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <button
                            onClick={() => {
                              setSelectedSubmission(submission);
                              setGradeForm({
                                grade: submission.grade?.toString() || '',
                                feedback: submission.feedback || '',
                              });
                            }}
                            className="px-3 py-1 text-blue-600 hover:bg-blue-50 rounded text-sm font-medium"
                          >
                            {submission.status === 'graded' ? 'Edit Grade' : 'Grade'}
                          </button>
                          {submission.status === 'graded' && (
                            <button
                              onClick={() => handleReturnSubmission(submission.id)}
                              className="px-3 py-1 text-purple-600 hover:bg-purple-50 rounded text-sm font-medium"
                            >
                              Return
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Grading Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Grade Submission</h3>
              <button
                onClick={() => {
                  setSelectedSubmission(null);
                  setGradeForm({ grade: '', feedback: '' });
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              {/* Student Info */}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Student:</span>
                    <span className="ml-2 font-medium">{selectedSubmission.studentName}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Submitted:</span>
                    <span className="ml-2">{formatDate(selectedSubmission.submittedAt)}</span>
                  </div>
                </div>
              </div>

              {/* Submission Content */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Submission Content
                </label>
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 whitespace-pre-wrap">
                  {selectedSubmission.content || 'No content provided'}
                </div>
              </div>

              {/* Attachments */}
              {selectedSubmission.attachments && selectedSubmission.attachments.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Attachments
                  </label>
                  <div className="space-y-2">
                    {selectedSubmission.attachments.map((url, index) => (
                      <a
                        key={index}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-blue-600 hover:text-blue-700 text-sm"
                      >
                        📎 Attachment {index + 1}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Grade Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Grade * (0-{selectedAssignment?.totalPoints})
                </label>
                <input
                  type="number"
                  min="0"
                  max={selectedAssignment?.totalPoints}
                  value={gradeForm.grade}
                  onChange={(e) => setGradeForm({ ...gradeForm, grade: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter grade"
                />
              </div>

              {/* Feedback */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Feedback (Optional)
                </label>
                <textarea
                  value={gradeForm.feedback}
                  onChange={(e) => setGradeForm({ ...gradeForm, feedback: e.target.value })}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Provide feedback to the student..."
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setSelectedSubmission(null);
                  setGradeForm({ grade: '', feedback: '' });
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleGradeSubmission}
                disabled={grading || !gradeForm.grade}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {grading ? 'Saving...' : 'Save Grade'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignmentSubmissions;
