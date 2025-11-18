import { Timestamp } from 'firebase/firestore';

export type ApprovalRequestType = 'user_edit' | 'user_delete' | 'user_status_change' | 'user_create';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface ApprovalRequest {
  id?: string;
  
  // Request metadata
  type: ApprovalRequestType;
  status: ApprovalStatus;
  schoolId: string;
  
  // Requester info
  requestedBy: string;
  requestedByName: string;
  requestedByEmail: string;
  requestedAt: Timestamp;
  
  // Target user info
  targetUserId: string;
  targetUserName: string;
  targetUserEmail: string;
  targetUserRole: string;
  
  // Request details
  requestTitle: string;
  requestDescription: string;
  
  // Changes being requested
  changes?: {
    before?: any;
    after?: any;
    fields?: string[];
  };
  
  // Approval/Rejection info
  reviewedBy?: string;
  reviewedByName?: string;
  reviewedAt?: Timestamp;
  reviewNotes?: string;
  
  // Execution info
  executed?: boolean;
  executedAt?: Timestamp;
  executionResult?: 'success' | 'failed';
  executionError?: string;
  
  // Timestamps
  createdAt: Timestamp;
  updatedAt: Timestamp;
  expiresAt?: Timestamp;
}

export interface CreateApprovalRequestParams {
  type: ApprovalRequestType;
  schoolId: string;
  requestedBy: string;
  requestedByName: string;
  requestedByEmail: string;
  targetUserId: string;
  targetUserName: string;
  targetUserEmail: string;
  targetUserRole: string;
  requestTitle: string;
  requestDescription: string;
  changes?: {
    before?: any;
    after?: any;
    fields?: string[];
  };
}

export interface ReviewApprovalRequestParams {
  requestId: string;
  reviewedBy: string;
  reviewedByName: string;
  status: 'approved' | 'rejected';
  reviewNotes?: string;
}
