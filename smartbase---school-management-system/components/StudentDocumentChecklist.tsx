import React, { useState } from 'react';
import {
  StudentDocumentChecklist as ChecklistType,
  DocumentChecklistItem,
  Document,
} from '../types/documentManagement';
import {
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Upload,
  Eye,
  Download,
  FileText,
  Calendar,
} from 'lucide-react';
import {
  getDocumentStatusColor,
  getDocumentTypeLabel,
  isDocumentExpired,
  isDocumentExpiringSoon,
  getDaysUntilExpiry,
} from '../utils/documentManagement';

interface StudentDocumentChecklistProps {
  checklist: ChecklistType;
  onUpload: (requirementId: string) => void;
  onViewDocument: (document: Document) => void;
  canUpload?: boolean;
}

export default function StudentDocumentChecklist({
  checklist,
  onUpload,
  onViewDocument,
  canUpload = true,
}: StudentDocumentChecklistProps) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const toggleExpanded = (requirementId: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(requirementId)) {
      newExpanded.delete(requirementId);
    } else {
      newExpanded.add(requirementId);
    }
    setExpandedItems(newExpanded);
  };

  const getStatusIcon = (status: DocumentChecklistItem['status']) => {
    switch (status) {
      case 'complete':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'pending_review':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'incomplete':
        return <AlertCircle className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusLabel = (status: DocumentChecklistItem['status']) => {
    switch (status) {
      case 'complete':
        return 'Complete';
      case 'pending_review':
        return 'Pending Review';
      case 'rejected':
        return 'Rejected';
      case 'incomplete':
        return 'Incomplete';
    }
  };

  const getStatusColor = (status: DocumentChecklistItem['status']) => {
    switch (status) {
      case 'complete':
        return 'bg-green-100 text-green-700';
      case 'pending_review':
        return 'bg-yellow-100 text-yellow-700';
      case 'rejected':
        return 'bg-red-100 text-red-700';
      case 'incomplete':
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getProgressColor = () => {
    if (checklist.completionPercentage >= 100) return 'bg-green-500';
    if (checklist.completionPercentage >= 75) return 'bg-blue-500';
    if (checklist.completionPercentage >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="space-y-6">
      {/* Header with Progress */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Document Checklist</h2>
            <p className="text-sm text-gray-600 mt-1">
              {checklist.studentName} - Grade {checklist.grade}
              {checklist.program && ` - ${checklist.program}`}
            </p>
          </div>
          {checklist.isComplete ? (
            <div className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-lg">
              <CheckCircle className="w-5 h-5" />
              <span className="font-semibold">Complete</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-4 py-2 bg-yellow-100 text-yellow-700 rounded-lg">
              <AlertCircle className="w-5 h-5" />
              <span className="font-semibold">Incomplete</span>
            </div>
          )}
        </div>

        {/* Progress Bar */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Overall Progress</span>
            <span className="text-sm font-bold text-gray-800">{checklist.completionPercentage}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${getProgressColor()}`}
              style={{ width: `${checklist.completionPercentage}%` }}
            />
          </div>
          <div className="mt-2 text-xs text-gray-500">
            Last updated: {new Date(checklist.lastUpdated).toLocaleString()}
          </div>
        </div>
      </div>

      {/* Document Requirements */}
      <div className="space-y-3">
        {checklist.requirements.map((item) => {
          const isExpanded = expandedItems.has(item.requirementId);
          const hasDocuments = item.documents.length > 0;

          return (
            <div
              key={item.requirementId}
              className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden"
            >
              {/* Item Header */}
              <div
                className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => hasDocuments && toggleExpanded(item.requirementId)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {getStatusIcon(item.status)}
                      <div>
                        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                          {item.requirement.name}
                          {item.requirement.isMandatory && (
                            <span className="text-red-500 text-xs">*</span>
                          )}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {item.requirement.description}
                        </p>
                      </div>
                    </div>

                    {/* Additional Info */}
                    <div className="ml-8 flex items-center gap-4 text-xs text-gray-500">
                      {item.requirement.allowedFileTypes && (
                        <div>
                          Allowed: {item.requirement.allowedFileTypes.join(', ')}
                        </div>
                      )}
                      {item.requirement.maxFileSizeMB && (
                        <div>Max size: {item.requirement.maxFileSizeMB}MB</div>
                      )}
                      {hasDocuments && (
                        <div className="font-medium text-blue-600">
                          {item.documents.length} document{item.documents.length > 1 ? 's' : ''}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(item.status)}`}>
                      {getStatusLabel(item.status)}
                    </span>
                    {canUpload && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpload(item.requirementId);
                        }}
                        className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-1"
                      >
                        <Upload className="w-3 h-3" />
                        Upload
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Expanded Documents List */}
              {isExpanded && hasDocuments && (
                <div className="border-t border-gray-200 bg-gray-50 p-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">
                    Uploaded Documents
                  </h4>
                  <div className="space-y-2">
                    {item.documents.map((doc) => {
                      const daysUntilExpiry = getDaysUntilExpiry(doc);
                      const expired = isDocumentExpired(doc);
                      const expiringSoon = isDocumentExpiringSoon(doc);

                      return (
                        <div
                          key={doc.id}
                          className="bg-white border border-gray-200 rounded-lg p-3"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-start gap-3 flex-1">
                              <FileText className="w-5 h-5 text-gray-400 mt-0.5" />
                              <div className="flex-1">
                                <div className="font-medium text-gray-800">{doc.name}</div>
                                <div className="text-xs text-gray-500 mt-1">
                                  Uploaded {new Date(doc.uploadedAt).toLocaleDateString()} by{' '}
                                  {doc.uploadedBy.userName}
                                </div>
                                {doc.fileName && (
                                  <div className="text-xs text-gray-500">{doc.fileName}</div>
                                )}

                                {/* Expiry Warning */}
                                {doc.expiryDate && (
                                  <div className="mt-2 flex items-center gap-2">
                                    <Calendar className="w-3 h-3" />
                                    <span className="text-xs">
                                      Expires: {new Date(doc.expiryDate).toLocaleDateString()}
                                    </span>
                                    {expired && (
                                      <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded">
                                        Expired
                                      </span>
                                    )}
                                    {!expired && expiringSoon && (
                                      <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded">
                                        Expires in {daysUntilExpiry} days
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-1 rounded text-xs font-semibold ${getDocumentStatusColor(doc.status)}`}>
                                {doc.status.replace('_', ' ')}
                              </span>
                              <button
                                onClick={() => onViewDocument(doc)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                title="View document"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Instructions */}
              {item.requirement.instructions && (
                <div className="border-t border-gray-200 bg-blue-50 p-3">
                  <div className="text-xs text-blue-800">
                    <span className="font-semibold">Instructions: </span>
                    {item.requirement.instructions}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Summary Footer */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-800">
              {checklist.requirements.length}
            </div>
            <div className="text-sm text-gray-600">Total Requirements</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {checklist.requirements.filter(r => r.status === 'complete').length}
            </div>
            <div className="text-sm text-gray-600">Complete</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {checklist.requirements.filter(r => r.status === 'pending_review').length}
            </div>
            <div className="text-sm text-gray-600">Pending Review</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {checklist.requirements.filter(r => r.status === 'incomplete' || r.status === 'rejected').length}
            </div>
            <div className="text-sm text-gray-600">Incomplete/Rejected</div>
          </div>
        </div>
      </div>
    </div>
  );
}
