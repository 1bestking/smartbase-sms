import React from 'react';
import { DuplicatePaymentWarning as DuplicateWarningType } from '../types/paymentSecurity';
import { AlertTriangle, X, CheckCircle } from 'lucide-react';

interface DuplicatePaymentWarningProps {
  warning: DuplicateWarningType;
  onProceed: () => void;
  onCancel: () => void;
}

export default function DuplicatePaymentWarning({
  warning,
  onProceed,
  onCancel,
}: DuplicatePaymentWarningProps) {
  if (!warning.isDuplicate) {
    return null;
  }

  const getConfidenceColor = () => {
    switch (warning.confidence) {
      case 'high':
        return 'text-red-600 bg-red-50 border-red-300';
      case 'medium':
        return 'text-yellow-600 bg-yellow-50 border-yellow-300';
      case 'low':
        return 'text-blue-600 bg-blue-50 border-blue-300';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-300';
    }
  };

  const getConfidenceBadge = () => {
    switch (warning.confidence) {
      case 'high':
        return 'bg-red-500 text-white';
      case 'medium':
        return 'bg-yellow-500 text-white';
      case 'low':
        return 'bg-blue-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className={`p-6 border-b border-l-4 ${getConfidenceColor()}`}>
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-xl font-bold mb-1">Possible Duplicate Payment Detected</h2>
                <p className="text-sm opacity-90">{warning.message}</p>
              </div>
            </div>
            <button
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Confidence Badge */}
        <div className="px-6 pt-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-600">Confidence Level:</span>
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getConfidenceBadge()}`}>
              {warning.confidence}
            </span>
          </div>
        </div>

        {/* Matching Payments */}
        <div className="p-6 max-h-96 overflow-y-auto">
          <h3 className="font-semibold text-gray-800 mb-3">
            Similar Payment{warning.matchingPayments.length > 1 ? 's' : ''} Found:
          </h3>
          <div className="space-y-3">
            {warning.matchingPayments.map((match, index) => (
              <div
                key={match.paymentId}
                className="border border-gray-200 rounded-lg p-4 bg-gray-50"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="font-medium text-gray-900">
                    Payment #{index + 1}
                  </div>
                  <div className="text-xs text-gray-500">
                    {match.timeDifferenceMinutes} min ago
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-600">Amount:</span>
                    <span className="ml-2 font-semibold">${match.amount.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Method:</span>
                    <span className="ml-2 font-semibold capitalize">{match.method}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Student ID:</span>
                    <span className="ml-2 font-semibold">{match.studentId}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Time:</span>
                    <span className="ml-2 font-semibold">
                      {new Date(match.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Warning Message */}
        {warning.confidence === 'high' && (
          <div className="px-6 pb-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-800 font-medium">
                ⚠️ High confidence duplicate detected. Please verify this is not a mistake before proceeding.
              </p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="p-6 bg-gray-50 border-t flex items-center justify-between gap-4">
          <div className="text-sm text-gray-600">
            {warning.confidence === 'high' ? (
              <span className="font-medium text-red-600">
                Are you absolutely sure you want to proceed?
              </span>
            ) : (
              <span>Review the similar payments above before continuing.</span>
            )}
          </div>
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="px-6 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Cancel Payment
            </button>
            <button
              onClick={onProceed}
              className={`px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                warning.confidence === 'high'
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              <CheckCircle className="w-4 h-4" />
              Proceed Anyway
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
