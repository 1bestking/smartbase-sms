import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import { gradeSubmissionService, GradeSubmission } from '../../src/services/gradeSubmission.service';
import { attendanceSubmissionService, AttendanceSubmission } from '../../src/services/attendanceSubmission.service';
import toast from 'react-hot-toast';

interface SubmissionReviewCenterProps {
  currentUser: User;
}

type SubmissionType = 'grades' | 'attendance';

const SubmissionReviewCenter: React.FC<SubmissionReviewCenterProps> = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState<SubmissionType>('grades');
  const [gradeSubmissions, setGradeSubmissions] = useState<GradeSubmission[]>([]);
  const [attendanceSubmissions, setAttendanceSubmissions] = useState<AttendanceSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState<GradeSubmission | AttendanceSubmission | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState(false);

  // Fetch submissions
  useEffect(() => {
    if (!currentUser.schoolId) return;

    const loadSubmissions = async () => {
      try {
        setLoading(true);
        const [grades, attendance] = await Promise.all([
          gradeSubmissionService.getPendingSubmissions(currentUser.schoolId),
          attendanceSubmissionService.getPendingSubmissions(currentUser.schoolId)
        ]);
        setGradeSubmissions(grades);
        setAttendanceSubmissions(attendance);
      } catch (error) {
        console.error('Error loading submissions:', error);
        toast.error('Failed to load submissions');
      } finally {
        setLoading(false);
      }
    };

    loadSubmissions();

    // Set up real-time listeners
    const unsubGrades = gradeSubmissionService.subscribeToPendingSubmissions(
      currentUser.schoolId,
      setGradeSubmissions
    );

    const unsubAttendance = attendanceSubmissionService.subscribeToPendingSubmissions(
      currentUser.schoolId,
      setAttendanceSubmissions
    );

    return () => {
      unsubGrades();
      unsubAttendance();
    };
  }, [currentUser.schoolId]);

  const handleApprove = async (submission: GradeSubmission | AttendanceSubmission) => {
    if (!confirm('Are you sure you want to approve this submission?')) return;

    setProcessing(true);
    try {
      if ('studentGrades' in submission) {
        // It's a grade submission
        await gradeSubmissionService.approveSubmission(submission.id!, currentUser.id);
        toast.success('Grade submission approved!');
      } else {
        // It's an attendance submission
        await attendanceSubmissionService.approveSubmission(submission.id!, currentUser.id);
        toast.success('Attendance submission approved!');
      }
      setShowDetailModal(false);
    } catch (error) {
      console.error('Error approving submission:', error);
      toast.error('Failed to approve submission');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedSubmission || !rejectionReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }

    setProcessing(true);
    try {
      if ('studentGrades' in selectedSubmission) {
        // It's a grade submission
        await gradeSubmissionService.rejectSubmission(
          selectedSubmission.id!,
          currentUser.id,
          rejectionReason
        );
        toast.success('Grade submission rejected');
      } else {
        // It's an attendance submission
        await attendanceSubmissionService.rejectSubmission(
          selectedSubmission.id!,
          currentUser.id,
          rejectionReason
        );
        toast.success('Attendance submission rejected');
      }
      setShowRejectModal(false);
      setShowDetailModal(false);
      setRejectionReason('');
    } catch (error) {
      console.error('Error rejecting submission:', error);
      toast.error('Failed to reject submission');
    } finally {
      setProcessing(false);
    }
  };

  const openDetailModal = (submission: GradeSubmission | AttendanceSubmission) => {
    setSelectedSubmission(submission);
    setShowDetailModal(true);
  };

  const openRejectModal = () => {
    setShowDetailModal(false);
    setShowRejectModal(true);
  };

  const renderGradeSubmissionCard = (submission: GradeSubmission) => (
    <Card key={submission.id} className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
      onClick={() => openDetailModal(submission)}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {submission.className} - {submission.subject}
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            Grade {submission.grade} {submission.section && `• Section ${submission.section}`}
          </p>
        </div>
        <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
          Pending
        </span>
      </div>
      
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600">Teacher:</span>
          <span className="font-medium">{submission.teacherName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Template:</span>
          <span className="font-medium">{submission.templateName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Students:</span>
          <span className="font-medium">{submission.studentGrades.length}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Submitted:</span>
          <span className="font-medium">
            {submission.submittedAt instanceof Date 
              ? submission.submittedAt.toLocaleDateString()
              : new Date(submission.submittedAt.seconds * 1000).toLocaleDateString()}
          </span>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <Button
          variant="primary"
          size="sm"
          className="w-full"
          onClick={(e) => {
            e.stopPropagation();
            openDetailModal(submission);
          }}
        >
          Review Submission
        </Button>
      </div>
    </Card>
  );

  const renderAttendanceSubmissionCard = (submission: AttendanceSubmission) => (
    <Card key={submission.id} className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
      onClick={() => openDetailModal(submission)}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {submission.className}
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            Grade {submission.grade} {submission.section && `• Section ${submission.section}`}
          </p>
        </div>
        <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
          Pending
        </span>
      </div>
      
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600">Teacher:</span>
          <span className="font-medium">{submission.teacherName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Date:</span>
          <span className="font-medium">{submission.date}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Students:</span>
          <span className="font-medium">{submission.attendanceRecords.length}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Submitted:</span>
          <span className="font-medium">
            {submission.submittedAt instanceof Date 
              ? submission.submittedAt.toLocaleDateString()
              : new Date(submission.submittedAt.seconds * 1000).toLocaleDateString()}
          </span>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <Button
          variant="primary"
          size="sm"
          className="w-full"
          onClick={(e) => {
            e.stopPropagation();
            openDetailModal(submission);
          }}
        >
          Review Submission
        </Button>
      </div>
    </Card>
  );

  const renderDetailModal = () => {
    if (!selectedSubmission) return null;

    const isGradeSubmission = 'studentGrades' in selectedSubmission;

    return (
      <Modal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        title={isGradeSubmission ? 'Grade Submission Details' : 'Attendance Submission Details'}
        size="3xl"
      >
        <div className="space-y-6">
          {/* Header Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Teacher:</span>
                <span className="ml-2 font-medium">{selectedSubmission.teacherName}</span>
              </div>
              <div>
                <span className="text-gray-600">Class:</span>
                <span className="ml-2 font-medium">{selectedSubmission.className}</span>
              </div>
              {isGradeSubmission ? (
                <>
                  <div>
                    <span className="text-gray-600">Subject:</span>
                    <span className="ml-2 font-medium">{(selectedSubmission as GradeSubmission).subject}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Template:</span>
                    <span className="ml-2 font-medium">{(selectedSubmission as GradeSubmission).templateName}</span>
                  </div>
                </>
              ) : (
                <div>
                  <span className="text-gray-600">Date:</span>
                  <span className="ml-2 font-medium">{(selectedSubmission as AttendanceSubmission).date}</span>
                </div>
              )}
            </div>
          </div>

          {/* Data Display */}
          <div className="max-h-96 overflow-y-auto">
            {isGradeSubmission ? (
              <div className="space-y-4">
                <h4 className="font-semibold">Student Grades:</h4>
                {(selectedSubmission as GradeSubmission).studentGrades.map((sg, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <h5 className="font-medium mb-2">{sg.studentName}</h5>
                    <div className="grid grid-cols-3 gap-2 text-sm">
                      {Object.entries(sg.grades).map(([key, value]) => (
                        <div key={key} className="flex justify-between">
                          <span className="text-gray-600">{key}:</span>
                          <span className="font-medium">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <h4 className="font-semibold">Attendance Records:</h4>
                <div className="grid grid-cols-1 gap-2">
                  {(selectedSubmission as AttendanceSubmission).attendanceRecords.map((record, index) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                      <span className="font-medium">{record.studentName}</span>
                      <div className="flex items-center gap-4">
                        <span className={`px-2 py-1 rounded text-sm ${
                          record.status === 'present' ? 'bg-green-100 text-green-800' :
                          record.status === 'absent' ? 'bg-red-100 text-red-800' :
                          record.status === 'late' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {record.status}
                        </span>
                        {record.remarks && (
                          <span className="text-sm text-gray-600">{record.remarks}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button
              variant="secondary"
              onClick={() => {
                openRejectModal();
              }}
              disabled={processing}
            >
              Reject
            </Button>
            <Button
              variant="primary"
              onClick={() => handleApprove(selectedSubmission)}
              disabled={processing}
              className="bg-green-600 hover:bg-green-700"
            >
              {processing ? 'Approving...' : 'Approve'}
            </Button>
          </div>
        </div>
      </Modal>
    );
  };

  const renderRejectModal = () => (
    <Modal
      isOpen={showRejectModal}
      onClose={() => {
        setShowRejectModal(false);
        setRejectionReason('');
      }}
      title="Reject Submission"
      size="md"
    >
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Reason for Rejection *
          </label>
          <textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={4}
            placeholder="Please provide a clear reason for rejection..."
          />
        </div>

        <div className="flex justify-end gap-3">
          <Button
            variant="secondary"
            onClick={() => {
              setShowRejectModal(false);
              setRejectionReason('');
            }}
            disabled={processing}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleReject}
            disabled={processing || !rejectionReason.trim()}
            className="bg-red-600 hover:bg-red-700"
          >
            {processing ? 'Rejecting...' : 'Confirm Rejection'}
          </Button>
        </div>
      </div>
    </Modal>
  );

  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-gray-600">Loading submissions...</div>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Submission Review Center</h2>
        <div className="flex gap-2">
          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            {gradeSubmissions.length} Grade Submissions
          </span>
          <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
            {attendanceSubmissions.length} Attendance Submissions
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('grades')}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'grades'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Grade Submissions ({gradeSubmissions.length})
          </button>
          <button
            onClick={() => setActiveTab('attendance')}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'attendance'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Attendance Submissions ({attendanceSubmissions.length})
          </button>
        </nav>
      </div>

      {/* Content */}
      {activeTab === 'grades' ? (
        gradeSubmissions.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {gradeSubmissions.map(renderGradeSubmissionCard)}
          </div>
        ) : (
          <Card className="p-12">
            <div className="text-center text-gray-600">
              <p className="text-lg font-medium">No pending grade submissions</p>
              <p className="text-sm mt-2">All submissions have been reviewed</p>
            </div>
          </Card>
        )
      ) : (
        attendanceSubmissions.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {attendanceSubmissions.map(renderAttendanceSubmissionCard)}
          </div>
        ) : (
          <Card className="p-12">
            <div className="text-center text-gray-600">
              <p className="text-lg font-medium">No pending attendance submissions</p>
              <p className="text-sm mt-2">All submissions have been reviewed</p>
            </div>
          </Card>
        )
      )}

      {/* Modals */}
      {renderDetailModal()}
      {renderRejectModal()}
    </div>
  );
};

export default SubmissionReviewCenter;
