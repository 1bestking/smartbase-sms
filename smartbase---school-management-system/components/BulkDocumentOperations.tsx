import React, { useState } from 'react';
import { Document, BulkDocumentOperation } from '../types/documentManagement';
import {
  CheckSquare,
  Square,
  CheckCircle,
  XCircle,
  Trash2,
  Download,
  Send,
  AlertCircle,
  Loader,
} from 'lucide-react';

interface BulkDocumentOperationsProps {
  documents: Document[];
  selectedDocuments: Set<string>;
  onSelectionChange: (selected: Set<string>) => void;
  onBulkVerify: (documentIds: string[], notes?: string) => Promise<void>;
  onBulkReject: (documentIds: string[], reason: string) => Promise<void>;
  onBulkDelete: (documentIds: string[]) => Promise<void>;
  onBulkExport: (documentIds: string[]) => Promise<void>;
  onBulkReminder: (documentIds: string[]) => Promise<void>;
}

export default function BulkDocumentOperations({
  documents,
  selectedDocuments,
  onSelectionChange,
  onBulkVerify,
  onBulkReject,
  onBulkDelete,
  onBulkExport,
  onBulkReminder,
}: BulkDocumentOperationsProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [currentOperation, setCurrentOperation] = useState<'verify' | 'reject' | 'delete' | 'export' | 'reminder' | null>(null);
  const [operationNotes, setOperationNotes] = useState('');
  const [operationResult, setOperationResult] = useState<{ success: number; failed: number } | null>(null);

  const allSelected = documents.length > 0 && selectedDocuments.size === documents.length;
  const someSelected = selectedDocuments.size > 0 && selectedDocuments.size < documents.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      onSelectionChange(new Set());
    } else {
      onSelectionChange(new Set(documents.map(d => d.id)));
    }
  };

  const toggleDocument = (id: string) => {
    const newSelection = new Set(selectedDocuments);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    onSelectionChange(newSelection);
  };

  const startOperation = (operation: typeof currentOperation) => {
    setCurrentOperation(operation);
    setOperationNotes('');
    setOperationResult(null);
    setShowConfirmModal(true);
  };

  const executeOperation = async () => {
    if (!currentOperation || selectedDocuments.size === 0) return;

    setIsProcessing(true);
    const documentIds = Array.from(selectedDocuments);

    try {
      let success = 0;
      let failed = 0;

      switch (currentOperation) {
        case 'verify':
          await onBulkVerify(documentIds, operationNotes || undefined);
          success = documentIds.length;
          break;
        case 'reject':
          if (!operationNotes.trim()) {
            alert('Please provide a reason for rejection');
            return;
          }
          await onBulkReject(documentIds, operationNotes);
          success = documentIds.length;
          break;
        case 'delete':
          await onBulkDelete(documentIds);
          success = documentIds.length;
          break;
        case 'export':
          await onBulkExport(documentIds);
          success = documentIds.length;
          break;
        case 'reminder':
          await onBulkReminder(documentIds);
          success = documentIds.length;
          break;
      }

      setOperationResult({ success, failed });
      onSelectionChange(new Set());
      
      // Auto-close modal after success
      setTimeout(() => {
        setShowConfirmModal(false);
        setCurrentOperation(null);
      }, 2000);
    } catch (error) {
      console.error('Bulk operation failed:', error);
      setOperationResult({ success: 0, failed: documentIds.length });
    } finally {
      setIsProcessing(false);
    }
  };

  const getOperationConfig = (operation: typeof currentOperation) => {
    switch (operation) {
      case 'verify':
        return {
          title: 'Verify Documents',
          description: 'Mark selected documents as verified and approved',
          color: 'green',
          requiresNotes: false,
          icon: CheckCircle,
        };
      case 'reject':
        return {
          title: 'Reject Documents',
          description: 'Reject selected documents with a reason',
          color: 'red',
          requiresNotes: true,
          icon: XCircle,
        };
      case 'delete':
        return {
          title: 'Delete Documents',
          description: 'Permanently delete selected documents (cannot be undone)',
          color: 'red',
          requiresNotes: false,
          icon: Trash2,
        };
      case 'export':
        return {
          title: 'Export Documents',
          description: 'Download selected documents as a ZIP file',
          color: 'blue',
          requiresNotes: false,
          icon: Download,
        };
      case 'reminder':
        return {
          title: 'Send Reminders',
          description: 'Send reminder notifications for selected documents',
          color: 'yellow',
          requiresNotes: false,
          icon: Send,
        };
      default:
        return null;
    }
  };

  return (
    <>
      {/* Selection Bar */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Select All Checkbox */}
            <button
              onClick={toggleSelectAll}
              className="flex items-center gap-2 text-gray-700 hover:text-gray-900 transition-colors"
            >
              {allSelected ? (
                <CheckSquare className="w-5 h-5 text-blue-600" />
              ) : someSelected ? (
                <div className="w-5 h-5 border-2 border-blue-600 rounded flex items-center justify-center bg-blue-100">
                  <div className="w-2 h-2 bg-blue-600 rounded" />
                </div>
              ) : (
                <Square className="w-5 h-5" />
              )}
              <span className="font-medium">
                {selectedDocuments.size === 0
                  ? 'Select All'
                  : `${selectedDocuments.size} Selected`}
              </span>
            </button>

            {selectedDocuments.size > 0 && (
              <div className="text-sm text-gray-500">
                of {documents.length} documents
              </div>
            )}
          </div>

          {/* Bulk Actions */}
          {selectedDocuments.size > 0 && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => startOperation('verify')}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 text-sm font-medium"
              >
                <CheckCircle className="w-4 h-4" />
                Verify
              </button>
              <button
                onClick={() => startOperation('reject')}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2 text-sm font-medium"
              >
                <XCircle className="w-4 h-4" />
                Reject
              </button>
              <button
                onClick={() => startOperation('export')}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 text-sm font-medium"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
              <button
                onClick={() => startOperation('reminder')}
                className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors flex items-center gap-2 text-sm font-medium"
              >
                <Send className="w-4 h-4" />
                Remind
              </button>
              <button
                onClick={() => startOperation('delete')}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-2 text-sm font-medium"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
          )}
        </div>

        {/* Tips */}
        {selectedDocuments.size === 0 && (
          <div className="mt-3 text-xs text-gray-500 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>
              Select documents using checkboxes to perform bulk operations like verify, reject, or export
            </span>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && currentOperation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full">
            {(() => {
              const config = getOperationConfig(currentOperation);
              if (!config) return null;

              const Icon = config.icon;
              const colorClasses = {
                green: {
                  bg: 'bg-green-50',
                  border: 'border-green-300',
                  text: 'text-green-700',
                  button: 'bg-green-600 hover:bg-green-700',
                },
                red: {
                  bg: 'bg-red-50',
                  border: 'border-red-300',
                  text: 'text-red-700',
                  button: 'bg-red-600 hover:bg-red-700',
                },
                blue: {
                  bg: 'bg-blue-50',
                  border: 'border-blue-300',
                  text: 'text-blue-700',
                  button: 'bg-blue-600 hover:bg-blue-700',
                },
                yellow: {
                  bg: 'bg-yellow-50',
                  border: 'border-yellow-300',
                  text: 'text-yellow-700',
                  button: 'bg-yellow-600 hover:bg-yellow-700',
                },
              }[config.color];

              return (
                <>
                  {/* Header */}
                  <div className={`p-6 border-b ${colorClasses.bg} ${colorClasses.border}`}>
                    <div className="flex items-center gap-3">
                      <Icon className={`w-6 h-6 ${colorClasses.text}`} />
                      <div>
                        <h3 className={`text-xl font-bold ${colorClasses.text}`}>
                          {config.title}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">{config.description}</p>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <div className="mb-4">
                      <div className="text-sm text-gray-600 mb-2">
                        This action will affect <span className="font-bold">{selectedDocuments.size}</span> document
                        {selectedDocuments.size > 1 ? 's' : ''}
                      </div>
                    </div>

                    {config.requiresNotes && (
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Reason {config.requiresNotes && <span className="text-red-500">*</span>}
                        </label>
                        <textarea
                          value={operationNotes}
                          onChange={(e) => setOperationNotes(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          rows={3}
                          placeholder="Enter reason..."
                          required={config.requiresNotes}
                        />
                      </div>
                    )}

                    {!config.requiresNotes && (
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Notes (Optional)
                        </label>
                        <textarea
                          value={operationNotes}
                          onChange={(e) => setOperationNotes(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          rows={2}
                          placeholder="Add optional notes..."
                        />
                      </div>
                    )}

                    {/* Result Display */}
                    {operationResult && (
                      <div className={`p-4 rounded-lg ${colorClasses.bg} border ${colorClasses.border}`}>
                        <div className="flex items-center gap-2 mb-2">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <span className="font-semibold text-gray-800">Operation Complete</span>
                        </div>
                        <div className="text-sm text-gray-700">
                          <div>✓ {operationResult.success} documents processed successfully</div>
                          {operationResult.failed > 0 && (
                            <div>✗ {operationResult.failed} documents failed</div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="p-6 bg-gray-50 border-t flex items-center justify-end gap-3">
                    <button
                      onClick={() => {
                        setShowConfirmModal(false);
                        setCurrentOperation(null);
                        setOperationResult(null);
                      }}
                      className="px-6 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                      disabled={isProcessing}
                    >
                      {operationResult ? 'Close' : 'Cancel'}
                    </button>
                    {!operationResult && (
                      <button
                        onClick={executeOperation}
                        disabled={isProcessing || (config.requiresNotes && !operationNotes.trim())}
                        className={`px-6 py-2 text-white rounded-lg transition-colors font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${colorClasses.button}`}
                      >
                        {isProcessing ? (
                          <>
                            <Loader className="w-4 h-4 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <Icon className="w-4 h-4" />
                            Confirm
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </>
  );
}
