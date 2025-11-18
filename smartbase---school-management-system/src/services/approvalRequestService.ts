import {
  collection,
  addDoc,
  updateDoc,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import {
  ApprovalRequest,
  CreateApprovalRequestParams,
  ReviewApprovalRequestParams,
} from '../types/approvalRequest';

/**
 * Create a new approval request
 */
export const createApprovalRequest = async (
  params: CreateApprovalRequestParams
): Promise<string> => {
  try {
    const now = Timestamp.now();
    const expiresAt = Timestamp.fromMillis(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    const approvalRequest: Omit<ApprovalRequest, 'id'> = {
      type: params.type,
      status: 'pending',
      schoolId: params.schoolId,
      requestedBy: params.requestedBy,
      requestedByName: params.requestedByName,
      requestedByEmail: params.requestedByEmail,
      requestedAt: now,
      targetUserId: params.targetUserId,
      targetUserName: params.targetUserName,
      targetUserEmail: params.targetUserEmail,
      targetUserRole: params.targetUserRole,
      requestTitle: params.requestTitle,
      requestDescription: params.requestDescription,
      ...(params.changes && { changes: params.changes }), // Only include changes if provided
      executed: false,
      createdAt: now,
      updatedAt: now,
      expiresAt,
    };

    const requestsRef = collection(db, 'approvalRequests');
    const docRef = await addDoc(requestsRef, approvalRequest);

    console.log(`✅ Approval request created: ${docRef.id}`);
    return docRef.id;
  } catch (error) {
    console.error('Error creating approval request:', error);
    throw error;
  }
};

/**
 * Get approval request by ID
 */
export const getApprovalRequest = async (
  requestId: string
): Promise<ApprovalRequest | null> => {
  try {
    const requestRef = doc(db, 'approvalRequests', requestId);
    const requestDoc = await getDoc(requestRef);

    if (!requestDoc.exists()) {
      return null;
    }

    return {
      id: requestDoc.id,
      ...requestDoc.data(),
    } as ApprovalRequest;
  } catch (error) {
    console.error('Error getting approval request:', error);
    throw error;
  }
};

/**
 * Get all pending approval requests for a school
 */
export const getPendingApprovalRequests = async (
  schoolId: string
): Promise<ApprovalRequest[]> => {
  try {
    const requestsRef = collection(db, 'approvalRequests');
    const q = query(
      requestsRef,
      where('schoolId', '==', schoolId),
      where('status', '==', 'pending'),
      orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(
      (doc) =>
        ({
          id: doc.id,
          ...doc.data(),
        } as ApprovalRequest)
    );
  } catch (error) {
    console.error('Error getting pending approval requests:', error);
    throw error;
  }
};

/**
 * Get all approval requests for a school
 */
export const getAllApprovalRequests = async (
  schoolId: string
): Promise<ApprovalRequest[]> => {
  try {
    const requestsRef = collection(db, 'approvalRequests');
    const q = query(
      requestsRef,
      where('schoolId', '==', schoolId),
      orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(
      (doc) =>
        ({
          id: doc.id,
          ...doc.data(),
        } as ApprovalRequest)
    );
  } catch (error) {
    console.error('Error getting all approval requests:', error);
    throw error;
  }
};

/**
 * Get approval requests created by a specific user
 */
export const getMyApprovalRequests = async (
  schoolId: string,
  userId: string
): Promise<ApprovalRequest[]> => {
  try {
    const requestsRef = collection(db, 'approvalRequests');
    const q = query(
      requestsRef,
      where('schoolId', '==', schoolId),
      where('requestedBy', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(
      (doc) =>
        ({
          id: doc.id,
          ...doc.data(),
        } as ApprovalRequest)
    );
  } catch (error) {
    console.error('Error getting my approval requests:', error);
    throw error;
  }
};

/**
 * Approve an approval request
 */
export const approveRequest = async (
  params: ReviewApprovalRequestParams
): Promise<void> => {
  try {
    const { requestId, reviewedBy, reviewedByName, reviewNotes } = params;
    const now = Timestamp.now();

    const requestRef = doc(db, 'approvalRequests', requestId);
    await updateDoc(requestRef, {
      status: 'approved',
      reviewedBy,
      reviewedByName,
      reviewedAt: now,
      reviewNotes: reviewNotes || '',
      updatedAt: now,
    });

    console.log(`✅ Approval request approved: ${requestId}`);
  } catch (error) {
    console.error('Error approving request:', error);
    throw error;
  }
};

/**
 * Reject an approval request
 */
export const rejectRequest = async (
  params: ReviewApprovalRequestParams
): Promise<void> => {
  try {
    const { requestId, reviewedBy, reviewedByName, reviewNotes } = params;
    const now = Timestamp.now();

    const requestRef = doc(db, 'approvalRequests', requestId);
    await updateDoc(requestRef, {
      status: 'rejected',
      reviewedBy,
      reviewedByName,
      reviewedAt: now,
      reviewNotes: reviewNotes || '',
      updatedAt: now,
    });

    console.log(`❌ Approval request rejected: ${requestId}`);
  } catch (error) {
    console.error('Error rejecting request:', error);
    throw error;
  }
};

/**
 * Mark request as executed
 */
export const markRequestExecuted = async (
  requestId: string,
  result: 'success' | 'failed',
  error?: string
): Promise<void> => {
  try {
    const now = Timestamp.now();

    const requestRef = doc(db, 'approvalRequests', requestId);
    await updateDoc(requestRef, {
      executed: true,
      executedAt: now,
      executionResult: result,
      executionError: error || '',
      updatedAt: now,
    });

    console.log(`✅ Request marked as executed: ${requestId} - ${result}`);
  } catch (error) {
    console.error('Error marking request as executed:', error);
    throw error;
  }
};

/**
 * Cancel an approval request
 */
export const cancelRequest = async (requestId: string): Promise<void> => {
  try {
    const now = Timestamp.now();

    const requestRef = doc(db, 'approvalRequests', requestId);
    await updateDoc(requestRef, {
      status: 'cancelled',
      updatedAt: now,
    });

    console.log(`🚫 Approval request cancelled: ${requestId}`);
  } catch (error) {
    console.error('Error cancelling request:', error);
    throw error;
  }
};
