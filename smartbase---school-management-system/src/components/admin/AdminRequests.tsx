import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  getPendingApprovalRequests,
  getAllApprovalRequests,
  approveRequest,
  rejectRequest,
  markRequestExecuted,
} from '../../services/approvalRequestService';
import { ApprovalRequest } from '../../types/approvalRequest';
import { functions, db } from '../../config/firebase';
import { httpsCallable } from 'firebase/functions';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';

export const AdminRequests: React.FC = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<ApprovalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'pending' | 'all'>('pending');
  const [selectedRequest, setSelectedRequest] = useState<ApprovalRequest | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!user?.schoolId) return;

    setLoading(true);
    console.log('🔄 Setting up real-time listener for approval requests...');
    console.log('School ID:', user.schoolId);
    console.log('Filter:', filter);

    // Set up real-time listener
    const requestsRef = collection(db, 'approvalRequests');
    const q =
      filter === 'pending'
        ? query(
            requestsRef,
            where('schoolId', '==', user.schoolId),
            where('status', '==', 'pending'),
            orderBy('createdAt', 'desc')
          )
        : query(
            requestsRef,
            where('schoolId', '==', user.schoolId),
            orderBy('createdAt', 'desc')
          );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        console.log('📥 Received approval requests snapshot:', snapshot.size, 'documents');
        const requestsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as ApprovalRequest[];
        
        console.log('Approval requests:', requestsData);
        setRequests(requestsData);
        setLoading(false);
      },
      (error) => {
        console.error('❌ Error in approval requests listener:', error);
        setLoading(false);
      }
    );

    // Cleanup listener on unmount or when dependencies change
    return () => {
      console.log('🧹 Cleaning up approval requests listener');
      unsubscribe();
    };
  }, [user?.schoolId, filter]);

  const loadRequests = async () => {
    // This function is now only used for manual refresh if needed
    if (!user?.schoolId) return;

    try {
      setLoading(true);
      const data =
        filter === 'pending'
          ? await getPendingApprovalRequests(user.schoolId)
          : await getAllApprovalRequests(user.schoolId);
      setRequests(data);
    } catch (error) {
      console.error('Error loading approval requests:', error);
      alert('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (request: ApprovalRequest) => {
    if (!user) return;

    const confirm = window.confirm(
      `Are you sure you want to approve this request?\n\n` +
        `Type: ${request.type}\n` +
        `Requested by: ${request.requestedByName}\n` +
        `Target: ${request.targetUserName}`
    );

    if (!confirm) return;

    try {
      setProcessing(true);

      // Approve the request
      await approveRequest({
        requestId: request.id!,
        reviewedBy: user.id!,
        reviewedByName: `${user.firstName} ${user.lastName}`,
        status: 'approved',
        reviewNotes: reviewNotes || 'Approved by admin',
      });

      // Execute the approved action
      await executeApprovedRequest(request);

      alert('✅ Request approved and executed successfully!');
      setSelectedRequest(null);
      setReviewNotes('');
      // Real-time listener will update automatically
    } catch (error: any) {
      console.error('Error approving request:', error);
      alert(`Failed to approve request: ${error.message}`);
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (request: ApprovalRequest) => {
    if (!user) return;

    const notes = window.prompt(
      `Why are you rejecting this request?\n\n` +
        `Type: ${request.type}\n` +
        `Requested by: ${request.requestedByName}`,
      reviewNotes
    );

    if (notes === null) return; // User cancelled

    try {
      setProcessing(true);

      await rejectRequest({
        requestId: request.id!,
        reviewedBy: user.id!,
        reviewedByName: `${user.firstName} ${user.lastName}`,
        status: 'rejected',
        reviewNotes: notes || 'Rejected by admin',
      });

      alert('❌ Request rejected');
      setSelectedRequest(null);
      setReviewNotes('');
      // Real-time listener will update automatically
    } catch (error: any) {
      console.error('Error rejecting request:', error);
      alert(`Failed to reject request: ${error.message}`);
    } finally {
      setProcessing(false);
    }
  };

  const executeApprovedRequest = async (request: ApprovalRequest) => {
    try {
      switch (request.type) {
        case 'user_delete':
          await executeDelete(request);
          break;
        case 'user_edit':
          await executeEdit(request);
          break;
        case 'user_status_change':
          await executeStatusChange(request);
          break;
        default:
          throw new Error(`Unknown request type: ${request.type}`);
      }

      await markRequestExecuted(request.id!, 'success');
    } catch (error: any) {
      console.error('Error executing request:', error);
      await markRequestExecuted(request.id!, 'failed', error.message);
      throw error;
    }
  };

  const executeDelete = async (request: ApprovalRequest) => {
    const deleteUser = httpsCallable(functions, 'deleteSchoolUser');
    await deleteUser({ userId: request.targetUserId });
  };

  const executeEdit = async (request: ApprovalRequest) => {
    const updateUser = httpsCallable(functions, 'updateSchoolUser');
    await updateUser({
      userId: request.targetUserId,
      updates: request.changes?.after,
    });
  };

  const executeStatusChange = async (request: ApprovalRequest) => {
    const toggleStatus = httpsCallable(functions, 'toggleUserStatus');
    await toggleStatus({
      userId: request.targetUserId,
      status: request.changes?.after?.status,
    });
  };

  const getRequestIcon = (type: string) => {
    switch (type) {
      case 'user_delete':
        return '🗑️';
      case 'user_edit':
        return '✏️';
      case 'user_status_change':
        return '🔄';
      default:
        return '📋';
    }
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      cancelled: 'bg-gray-100 text-gray-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  if (!user || (user.role !== 'admin' && user.role !== 'superAdmin')) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">You do not have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Approval Requests</h1>
          <p className="text-gray-600 mt-1">
            Review and approve requests from registration operators
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-yellow-100 p-3 rounded-lg">
                <span className="text-2xl">⏳</span>
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {requests.filter((r) => r.status === 'pending').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-green-100 p-3 rounded-lg">
                <span className="text-2xl">✅</span>
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Approved</p>
                <p className="text-2xl font-bold text-green-600">
                  {requests.filter((r) => r.status === 'approved').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-red-100 p-3 rounded-lg">
                <span className="text-2xl">❌</span>
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Rejected</p>
                <p className="text-2xl font-bold text-red-600">
                  {requests.filter((r) => r.status === 'rejected').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filter */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex gap-4">
            <button
              onClick={() => setFilter('pending')}
              className={`px-4 py-2 rounded-lg font-medium ${
                filter === 'pending'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Pending Only
            </button>
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg font-medium ${
                filter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Requests
            </button>
            <button
              onClick={loadRequests}
              className="ml-auto px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
            >
              🔄 Refresh
            </button>
          </div>
        </div>

        {/* Requests List */}
        <div className="bg-white rounded-lg shadow">
          {loading ? (
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Loading requests...</p>
            </div>
          ) : requests.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <p className="text-lg">No requests found</p>
              <p className="text-sm mt-1">
                {filter === 'pending'
                  ? 'All requests have been processed'
                  : 'No requests have been submitted yet'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {requests.map((request) => (
                <div key={request.id} className="p-6 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl">{getRequestIcon(request.type)}</span>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {request.requestTitle}
                        </h3>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(
                            request.status
                          )}`}
                        >
                          {request.status.toUpperCase()}
                        </span>
                      </div>

                      <p className="text-gray-600 mb-3">{request.requestDescription}</p>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Requested by</p>
                          <p className="font-medium">{request.requestedByName}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Target User</p>
                          <p className="font-medium">{request.targetUserName}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Role</p>
                          <p className="font-medium">{request.targetUserRole}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Requested</p>
                          <p className="font-medium">
                            {request.requestedAt.toDate().toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {request.changes && (
                        <div className="mt-3 p-3 bg-gray-50 rounded border">
                          <p className="text-xs font-semibold text-gray-700 mb-2">
                            Proposed Changes:
                          </p>
                          <div className="grid grid-cols-2 gap-4 text-xs">
                            {request.changes.before && (
                              <div>
                                <p className="text-gray-600 mb-1">Before:</p>
                                <pre className="bg-white p-2 rounded">
                                  {JSON.stringify(request.changes.before, null, 2)}
                                </pre>
                              </div>
                            )}
                            {request.changes.after && (
                              <div>
                                <p className="text-gray-600 mb-1">After:</p>
                                <pre className="bg-white p-2 rounded">
                                  {JSON.stringify(request.changes.after, null, 2)}
                                </pre>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {request.status === 'approved' && request.reviewedByName && (
                        <div className="mt-3 text-sm text-green-700">
                          ✅ Approved by {request.reviewedByName} on{' '}
                          {request.reviewedAt?.toDate().toLocaleString()}
                          {request.reviewNotes && <p className="mt-1">Note: {request.reviewNotes}</p>}
                        </div>
                      )}

                      {request.status === 'rejected' && request.reviewedByName && (
                        <div className="mt-3 text-sm text-red-700">
                          ❌ Rejected by {request.reviewedByName} on{' '}
                          {request.reviewedAt?.toDate().toLocaleString()}
                          {request.reviewNotes && <p className="mt-1">Reason: {request.reviewNotes}</p>}
                        </div>
                      )}
                    </div>

                    {request.status === 'pending' && (
                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => handleApprove(request)}
                          disabled={processing}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                        >
                          ✓ Approve
                        </button>
                        <button
                          onClick={() => handleReject(request)}
                          disabled={processing}
                          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                        >
                          ✗ Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminRequests;
