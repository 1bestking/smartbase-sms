import React, { useState, useEffect } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { AdminRequest, User } from '../../types';
import { BellAlertIcon } from '../icons/BellAlertIcon';
import { CheckIcon } from '../icons/CheckIcon';
import { XMarkIcon } from '../icons/XMarkIcon';
import { ApprovalRequest } from '../../src/types/approvalRequest';
import { db, functions } from '../../src/config/firebase';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { approveRequest, rejectRequest, markRequestExecuted } from '../../src/services/approvalRequestService';
import { httpsCallable } from 'firebase/functions';

interface ConfirmationManagerProps {
    requests: AdminRequest[];
    setRequests: React.Dispatch<React.SetStateAction<AdminRequest[]>>;
    setPayments: React.Dispatch<React.SetStateAction<any[]>>;
    currentUser?: User; // Current logged-in user
}

const ConfirmationManager: React.FC<ConfirmationManagerProps> = ({ requests, setRequests, setPayments, currentUser }) => {
  const [approvalRequests, setApprovalRequests] = useState<ApprovalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  
  // Real-time listener for approval requests from RegOperators
  useEffect(() => {
    if (!currentUser?.schoolId) return;
    
    console.log('🔄 [ConfirmationManager] Setting up real-time listener for approval requests...');
    setLoading(true);
    
    const requestsRef = collection(db, 'approvalRequests');
    const q = query(
      requestsRef,
      where('schoolId', '==', currentUser.schoolId),
      where('status', '==', 'pending'),
      orderBy('createdAt', 'desc')
    );
    
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        console.log('📥 [ConfirmationManager] Received snapshot:', snapshot.size, 'approval requests');
        const requestsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as ApprovalRequest[];
        
        setApprovalRequests(requestsData);
        setLoading(false);
      },
      (error) => {
        console.error('❌ [ConfirmationManager] Error in listener:', error);
        setLoading(false);
      }
    );
    
    return () => {
      console.log('🧹 [ConfirmationManager] Cleaning up listener');
      unsubscribe();
    };
  }, [currentUser?.schoolId]);
  // Handle legacy AdminRequest (old system)
  const handleLegacyRequest = (request: AdminRequest, newStatus: 'approved' | 'rejected') => {
    if (newStatus === 'approved') {
        if (request.type === 'edit' && request.changes) {
            if (request.targetType === 'payment') {
                setPayments(prev => prev.map(p => p.id === request.targetId ? { ...p, ...request.changes?.after } : p));
            }
        }
    }
    
    setRequests(prev => prev.filter(req => req.id !== request.id));
  };
  
  // Handle new ApprovalRequest (RegOperator actions)
  const handleApprovalRequest = async (request: ApprovalRequest, action: 'approve' | 'reject') => {
    if (!currentUser) return;
    
    const confirmMsg = action === 'approve'
      ? `Are you sure you want to approve this request?\n\nType: ${request.type}\nRequested by: ${request.requestedByName}\nTarget: ${request.targetUserName}`
      : `Are you sure you want to reject this request?\n\nType: ${request.type}\nRequested by: ${request.requestedByName}`;
    
    if (!window.confirm(confirmMsg)) return;
    
    try {
      setProcessing(true);
      
      if (action === 'approve') {
        // Approve the request
        await approveRequest({
          requestId: request.id!,
          reviewedBy: currentUser.id!,
          reviewedByName: `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() || currentUser.name || 'Admin',
          status: 'approved',
          reviewNotes: 'Approved via Action Confirmation Center',
        });
        
        // Execute the action
        await executeApprovedRequest(request);
        
        alert('✅ Request approved and executed successfully!');
      } else {
        // Reject the request
        const reason = window.prompt('Reason for rejection (optional):') || 'Rejected by admin';
        
        await rejectRequest({
          requestId: request.id!,
          reviewedBy: currentUser.id!,
          reviewedByName: `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() || currentUser.name || 'Admin',
          status: 'rejected',
          reviewNotes: reason,
        });
        
        alert('❌ Request rejected');
      }
      
      // Real-time listener will update the list automatically
    } catch (error: any) {
      console.error(`Error ${action}ing request:`, error);
      alert(`Failed to ${action} request: ${error.message}`);
    } finally {
      setProcessing(false);
    }
  };
  
  // Execute approved request
  const executeApprovedRequest = async (request: ApprovalRequest) => {
    try {
      console.log(`🔄 [ConfirmationManager] Executing ${request.type} for user:`, request.targetUserId);
      
      switch (request.type) {
        case 'user_delete':
          console.log('🗑️ Calling deleteSchoolUser Cloud Function...');
          const deleteUser = httpsCallable(functions, 'deleteSchoolUser');
          const deleteResult = await deleteUser({ userId: request.targetUserId });
          console.log('✅ Delete result:', deleteResult.data);
          break;
        case 'user_edit':
          console.log('✏️ Calling updateSchoolUser Cloud Function with updates:', request.changes?.after);
          const updateUser = httpsCallable(functions, 'updateSchoolUser');
          const updateResult = await updateUser({
            userId: request.targetUserId,
            updates: request.changes?.after,
          });
          console.log('✅ Update result:', updateResult.data);
          break;
        case 'user_status_change':
          console.log(`🔄 Calling toggleUserStatus Cloud Function to ${request.changes?.after?.status}`);
          const toggleStatus = httpsCallable(functions, 'toggleUserStatus');
          const toggleResult = await toggleStatus({
            userId: request.targetUserId,
            status: request.changes?.after?.status,
          });
          console.log('✅ Status change result:', toggleResult.data);
          break;
        default:
          throw new Error(`Unknown request type: ${request.type}`);
      }
      
      console.log('✅ [ConfirmationManager] Action executed successfully, marking request as executed...');
      await markRequestExecuted(request.id!, 'success');
      console.log('✅ [ConfirmationManager] Request marked as executed');
    } catch (error: any) {
      console.error('❌ [ConfirmationManager] Error executing request:', error);
      console.error('Error details:', { message: error.message, code: error.code, details: error.details });
      await markRequestExecuted(request.id!, 'failed', error.message);
      throw error;
    }
  };

  const pendingLegacyRequests = requests.filter(r => r.status === 'pending');
  const totalPendingCount = pendingLegacyRequests.length + approvalRequests.length;

  const renderChanges = (changes: AdminRequest['changes'] | ApprovalRequest['changes']) => {
    if (!changes) return null;
    return (
      <ul className="text-xs mt-2 space-y-1">
        {Object.keys(changes.after || {}).map(key => (
          <li key={key} className="flex items-center">
            <span className="font-semibold capitalize mr-2">{key}:</span>
            <span className="text-red-500 line-through mr-2">
              {String(changes.before?.[key as keyof typeof changes.before] ?? '')}
            </span>
            <span className="text-emerald-500">
              {String(changes.after?.[key as keyof typeof changes.after] ?? '')}
            </span>
          </li>
        ))}
      </ul>
    );
  };
  
  const getActionTypeLabel = (type: string) => {
    switch (type) {
      case 'user_delete':
        return 'Delete User';
      case 'user_edit':
        return 'Edit User';
      case 'user_status_change':
        return 'Change User Status';
      default:
        return type;
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-center mb-6">
        <BellAlertIcon className="w-8 h-8 text-primary-500 mr-4" />
        <div>
          <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">Action Confirmation Center</h2>
          <p className="text-neutral-500 dark:text-neutral-400 mt-1">
            Review and approve or reject sensitive administrative actions.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mb-2"></div>
          <p className="text-neutral-500 dark:text-neutral-400">Loading requests...</p>
        </div>
      ) : totalPendingCount > 0 ? (
        <ul className="space-y-4">
          {/* RegOperator Approval Requests (New System) */}
          {approvalRequests.map(req => (
            <li key={`approval-${req.id}`} className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500">
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-semibold px-2 py-1 bg-blue-600 text-white rounded">REG OPERATOR</span>
                    <p className="font-semibold text-neutral-800 dark:text-neutral-100">
                      {getActionTypeLabel(req.type)}
                    </p>
                  </div>
                  <p className="text-sm text-neutral-600 dark:text-neutral-300">
                    <span className="font-medium">{req.requestedByName}</span> ({req.requestedByEmail}) requests to{' '}
                    <span className="font-bold">{getActionTypeLabel(req.type).toLowerCase()}</span>{' '}
                    <span className="font-medium text-primary-600 dark:text-primary-400">{req.targetUserName}</span> ({req.targetUserEmail}).
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                    Role: <span className="font-medium capitalize">{req.targetUserRole}</span>
                  </p>
                  {req.changes && renderChanges(req.changes)}
                  <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-2">
                    Requested: {req.requestedAt.toDate().toLocaleString()}
                  </p>
                </div>
                <div className="flex-shrink-0 flex gap-2 self-end md:self-center">
                  <Button 
                    variant="secondary" 
                    size="sm" 
                    onClick={() => handleApprovalRequest(req, 'reject')}
                    disabled={processing}
                  >
                    <XMarkIcon className="w-5 h-5 mr-1" />
                    Reject
                  </Button>
                  <Button 
                    size="sm" 
                    onClick={() => handleApprovalRequest(req, 'approve')}
                    disabled={processing}
                  >
                    <CheckIcon className="w-5 h-5 mr-1" />
                    Approve
                  </Button>
                </div>
              </div>
            </li>
          ))}
          
          {/* Legacy Admin Requests (Old System) */}
          {pendingLegacyRequests.map(req => (
            <li key={`legacy-${req.id}`} className="p-4 rounded-lg bg-neutral-100 dark:bg-neutral-800/50">
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div>
                  <p className="font-semibold">
                    <span className="capitalize">{req.targetType} {req.type}</span> Request
                  </p>
                  <p className="text-sm text-neutral-600 dark:text-neutral-300">
                    <span className="font-medium">{req.requesterName}</span> requests to <span className="font-bold">{req.type}</span>{' '}
                    <span className="font-medium text-primary-600 dark:text-primary-400">{req.targetDescription}</span>.
                  </p>
                  {req.type === 'edit' && renderChanges(req.changes)}
                  <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">
                    {new Date(req.timestamp).toLocaleString()}
                  </p>
                </div>
                <div className="flex-shrink-0 flex gap-2 self-end md:self-center">
                  <Button variant="secondary" size="sm" onClick={() => handleLegacyRequest(req, 'rejected')}>
                    <XMarkIcon className="w-5 h-5 mr-1" />
                    Reject
                  </Button>
                  <Button size="sm" onClick={() => handleLegacyRequest(req, 'approved')}>
                    <CheckIcon className="w-5 h-5 mr-1" />
                    Approve
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="text-center py-12">
          <p className="text-neutral-500 dark:text-neutral-400">No pending requests requiring confirmation.</p>
        </div>
      )}
    </Card>
  );
};

export default ConfirmationManager;