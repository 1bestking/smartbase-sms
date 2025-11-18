import React, { useState } from 'react';
import { PaymentApproval } from '../types/paymentSecurity';
import { CheckCircle, XCircle, Clock, User, DollarSign, MessageSquare } from 'lucide-react';

interface PaymentApprovalModalProps {
  approval: PaymentApproval;
  onApprove: (comment?: string) => void;
  onReject: (comment?: string) => void;
  onClose: () => void;
  mode: 'request' | 'review';
}

export default function PaymentApprovalModal({
  approval,
  onApprove,
  onReject,
  onClose,
  mode,
}: PaymentApprovalModalProps) {
  const [comment, setComment] = useState('');

  const getStatusColor = () => {
    switch (approval.status) {
      case 'approved':
        return 'text-green-600 bg-green-50 border-green-300';
      case 'rejected':
        return 'text-red-600 bg-red-50 border-red-300';
      case 'pending':
        return 'text-yellow-600 bg-yellow-50 border-yellow-300';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-300';
    }
  };

  const getStatusBadge = () => {
    switch (approval.status) {
      case 'approved':
        return 'bg-green-500 text-white';
      case 'rejected':
        return 'bg-red-500 text-white';
      case 'pending':
        return 'bg-yellow-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4">
        {/* Header */}
        <div className={`p-6 border-b border-l-4 ${getStatusColor()}`}>
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold mb-1">
                {mode === 'request' ? 'Approval Request Submitted' : 'Payment Approval Required'}
              </h2>
              <p className="text-sm opacity-90">
                {mode === 'request'
                  ? 'Your payment request has been sent to a supervisor for approval.'
                  : 'Review the payment details below and approve or reject this request.'}
              </p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getStatusBadge()}`}>
              {approval.status}
            </span>
          </div>
        </div>

        {/* Payment Details */}
        <div className="p-6 space-y-4">
          {/* Amount */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <DollarSign className="w-8 h-8 text-blue-600" />
              <div>
                <div className="text-sm text-blue-600 font-medium">Payment Amount</div>
                <div className="text-3xl font-bold text-blue-900">
                  ${approval.amount.toFixed(2)}
                </div>
              </div>
            </div>
          </div>

          {/* Request Details */}
          <div className="grid grid-cols-2 gap-4">
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-2 text-gray-600 text-sm mb-1">
                <User className="w-4 h-4" />
                Requested By
              </div>
              <div className="font-semibold text-gray-900">{approval.requestedBy.userName}</div>
              <div className="text-xs text-gray-500 capitalize">{approval.requestedBy.userRole}</div>
            </div>

            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-2 text-gray-600 text-sm mb-1">
                <Clock className="w-4 h-4" />
                Requested At
              </div>
              <div className="font-semibold text-gray-900">
                {new Date(approval.requestedAt).toLocaleDateString()}
              </div>
              <div className="text-xs text-gray-500">
                {new Date(approval.requestedAt).toLocaleTimeString()}
              </div>
            </div>
          </div>

          {/* Reason */}
          <div className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-gray-600 text-sm mb-2">
              <MessageSquare className="w-4 h-4" />
              Reason for Approval Request
            </div>
            <div className="text-gray-900">{approval.reason}</div>
          </div>

          {/* Approval Details (if approved/rejected) */}
          {approval.status !== 'pending' && approval.approvedBy && (
            <div className={`border rounded-lg p-4 ${
              approval.status === 'approved' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
            }`}>
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="text-sm font-medium mb-1">
                    {approval.status === 'approved' ? 'Approved By' : 'Rejected By'}
                  </div>
                  <div className="font-semibold">{approval.approvedBy.userName}</div>
                  <div className="text-xs capitalize">{approval.approvedBy.userRole}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium mb-1">
                    {approval.status === 'approved' ? 'Approved At' : 'Rejected At'}
                  </div>
                  <div className="text-sm">{new Date(approval.approvedAt!).toLocaleDateString()}</div>
                  <div className="text-xs">{new Date(approval.approvedAt!).toLocaleTimeString()}</div>
                </div>
              </div>
              {approval.approverComment && (
                <div className="mt-3 pt-3 border-t">
                  <div className="text-sm font-medium mb-1">Comment:</div>
                  <div className="text-sm">{approval.approverComment}</div>
                </div>
              )}
            </div>
          )}

          {/* Comment Input (for review mode) */}
          {mode === 'review' && approval.status === 'pending' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Add Comment (Optional)
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                rows={3}
                placeholder="Add any notes or reasons for your decision..."
              />
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="p-6 bg-gray-50 border-t flex items-center justify-end gap-3">
          {mode === 'request' || approval.status !== 'pending' ? (
            <button
              onClick={onClose}
              className="px-6 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Close
            </button>
          ) : (
            <>
              <button
                onClick={onClose}
                className="px-6 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => onReject(comment || undefined)}
                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium flex items-center gap-2"
              >
                <XCircle className="w-4 h-4" />
                Reject
              </button>
              <button
                onClick={() => onApprove(comment || undefined)}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                Approve
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
