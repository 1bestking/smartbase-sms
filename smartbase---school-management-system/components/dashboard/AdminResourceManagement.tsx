import React, { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import Input from '../ui/Input';
import { EnhancedResource, UserRole } from '../../types';
import { CheckCircleIcon } from '../icons/CheckCircleIcon';
import { XCircleIcon } from '../icons/XCircleIcon';
import { ClockIcon } from '../icons/ClockIcon';
import { DocumentArrowDownIcon } from '../icons/DocumentArrowDownIcon';
import { TrashIcon } from '../icons/TrashIcon';
import { EyeIcon } from '../icons/EyeIcon';
import { FlagIcon } from '../icons/FlagIcon';

interface AdminResourceManagementProps {
  resources: EnhancedResource[];
  currentUserName: string;
  onApprove: (resourceId: string, approverName: string) => void;
  onReject: (resourceId: string, reason: string) => void;
  onDelete: (resourceId: string) => void;
  onToggleFeatured: (resourceId: string) => void;
}

const AdminResourceManagement: React.FC<AdminResourceManagementProps> = ({
  resources,
  currentUserName,
  onApprove,
  onReject,
  onDelete,
  onToggleFeatured,
}) => {
  const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedResource, setSelectedResource] = useState<EnhancedResource | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);

  const filteredResources = resources.filter((r) => {
    const matchesStatus = r.status === activeTab;
    const matchesSearch =
      r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.uploadedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.subject.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const pendingCount = resources.filter((r) => r.status === 'pending').length;
  const approvedCount = resources.filter((r) => r.status === 'approved').length;
  const rejectedCount = resources.filter((r) => r.status === 'rejected').length;

  const handleApprove = (resourceId: string) => {
    if (confirm('Are you sure you want to approve this resource?')) {
      onApprove(resourceId, currentUserName);
    }
  };

  const handleRejectClick = (resource: EnhancedResource) => {
    setSelectedResource(resource);
    setShowRejectModal(true);
  };

  const handleRejectConfirm = () => {
    if (selectedResource && rejectReason.trim()) {
      onReject(selectedResource.id, rejectReason);
      setShowRejectModal(false);
      setRejectReason('');
      setSelectedResource(null);
    } else {
      alert('Please provide a reason for rejection');
    }
  };

  const handleDelete = (resourceId: string) => {
    if (confirm('Are you sure you want to permanently delete this resource?')) {
      onDelete(resourceId);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return '';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <Badge color="warning" className="flex items-center gap-1">
            <ClockIcon className="w-3 h-3" />
            Pending
          </Badge>
        );
      case 'approved':
        return (
          <Badge color="success" className="flex items-center gap-1">
            <CheckCircleIcon className="w-3 h-3" />
            Approved
          </Badge>
        );
      case 'rejected':
        return (
          <Badge color="error" className="flex items-center gap-1">
            <XCircleIcon className="w-3 h-3" />
            Rejected
          </Badge>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6">
        <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100 flex items-center mb-4">
          <FlagIcon className="w-6 h-6 mr-3 text-primary-500" />
          Resource Management
        </h2>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="p-4 bg-warning-50 dark:bg-warning-900/20 rounded-lg">
            <p className="text-sm text-warning-600 dark:text-warning-400 mb-1">Pending Approval</p>
            <p className="text-3xl font-bold text-warning-700 dark:text-warning-300">{pendingCount}</p>
          </div>
          <div className="p-4 bg-success-50 dark:bg-success-900/20 rounded-lg">
            <p className="text-sm text-success-600 dark:text-success-400 mb-1">Approved</p>
            <p className="text-3xl font-bold text-success-700 dark:text-success-300">{approvedCount}</p>
          </div>
          <div className="p-4 bg-error-50 dark:bg-error-900/20 rounded-lg">
            <p className="text-sm text-error-600 dark:text-error-400 mb-1">Rejected</p>
            <p className="text-3xl font-bold text-error-700 dark:text-error-300">{rejectedCount}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-neutral-200 dark:border-neutral-700">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'pending'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-neutral-500 hover:text-neutral-700'
            }`}
          >
            Pending ({pendingCount})
          </button>
          <button
            onClick={() => setActiveTab('approved')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'approved'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-neutral-500 hover:text-neutral-700'
            }`}
          >
            Approved ({approvedCount})
          </button>
          <button
            onClick={() => setActiveTab('rejected')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'rejected'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-neutral-500 hover:text-neutral-700'
            }`}
          >
            Rejected ({rejectedCount})
          </button>
        </div>
      </Card>

      {/* Search */}
      <Card className="p-4">
        <Input
          placeholder="Search by title, uploader, or subject..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </Card>

      {/* Resources List */}
      <div className="space-y-4">
        {filteredResources.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-lg font-semibold text-neutral-600 dark:text-neutral-400">
              No {activeTab} resources found
            </p>
          </Card>
        ) : (
          filteredResources.map((resource) => (
            <Card key={resource.id} className="p-6">
              <div className="flex flex-col md:flex-row gap-6">
                {/* Resource Info */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-neutral-800 dark:text-neutral-100">
                          {resource.title}
                        </h3>
                        {getStatusBadge(resource.status)}
                        {resource.isFeatured && (
                          <Badge color="primary" className="flex items-center gap-1">
                            ⭐ Featured
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-3">
                        {resource.description}
                      </p>
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm mb-4">
                    <div>
                      <p className="text-neutral-500 text-xs">Uploaded By</p>
                      <p className="font-medium text-neutral-800 dark:text-neutral-100">
                        {resource.uploadedBy}
                      </p>
                    </div>
                    <div>
                      <p className="text-neutral-500 text-xs">Upload Date</p>
                      <p className="font-medium text-neutral-800 dark:text-neutral-100">
                        {formatDate(resource.uploadedAt)}
                      </p>
                    </div>
                    <div>
                      <p className="text-neutral-500 text-xs">Category</p>
                      <p className="font-medium text-neutral-800 dark:text-neutral-100 capitalize">
                        {resource.category}
                      </p>
                    </div>
                    <div>
                      <p className="text-neutral-500 text-xs">Subject / Grade</p>
                      <p className="font-medium text-neutral-800 dark:text-neutral-100">
                        {resource.subject} / Grade {resource.grade || 'N/A'}
                      </p>
                    </div>
                  </div>

                  {/* Additional Info */}
                  <div className="flex flex-wrap gap-4 text-xs text-neutral-500">
                    {resource.fileSize && (
                      <span className="flex items-center gap-1">
                        <DocumentArrowDownIcon className="w-3 h-3" />
                        {formatFileSize(resource.fileSize)}
                      </span>
                    )}
                    {resource.fileFormat && (
                      <span className="uppercase font-medium">{resource.fileFormat}</span>
                    )}
                    <span className="flex items-center gap-1">
                      <EyeIcon className="w-3 h-3" />
                      {resource.viewCount} views
                    </span>
                    <span className="flex items-center gap-1">
                      <DocumentArrowDownIcon className="w-3 h-3" />
                      {resource.downloadCount} downloads
                    </span>
                  </div>

                  {/* Tags */}
                  {resource.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {resource.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-1 bg-neutral-100 dark:bg-neutral-700 rounded text-xs"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Approval/Rejection Info */}
                  {resource.status === 'approved' && resource.approvedBy && (
                    <div className="mt-3 p-3 bg-success-50 dark:bg-success-900/20 rounded-lg text-sm">
                      <p className="text-success-700 dark:text-success-300">
                        Approved by {resource.approvedBy} on {formatDate(resource.approvedAt!)}
                      </p>
                    </div>
                  )}
                  {resource.status === 'rejected' && resource.rejectionReason && (
                    <div className="mt-3 p-3 bg-error-50 dark:bg-error-900/20 rounded-lg text-sm">
                      <p className="text-error-700 dark:text-error-300 font-medium mb-1">
                        Rejection Reason:
                      </p>
                      <p className="text-error-600 dark:text-error-400">{resource.rejectionReason}</p>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex md:flex-col gap-2 md:w-48">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => window.open(resource.url, '_blank')}
                    className="flex-1 md:flex-none"
                  >
                    <EyeIcon className="w-4 h-4 mr-2" />
                    Preview
                  </Button>

                  {resource.status === 'pending' && (
                    <>
                      <Button
                        size="sm"
                        variant="success"
                        onClick={() => handleApprove(resource.id)}
                        className="flex-1 md:flex-none"
                      >
                        <CheckCircleIcon className="w-4 h-4 mr-2" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="error"
                        onClick={() => handleRejectClick(resource)}
                        className="flex-1 md:flex-none"
                      >
                        <XCircleIcon className="w-4 h-4 mr-2" />
                        Reject
                      </Button>
                    </>
                  )}

                  {resource.status === 'approved' && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => onToggleFeatured(resource.id)}
                      className="flex-1 md:flex-none"
                    >
                      {resource.isFeatured ? '★ Unfeature' : '☆ Feature'}
                    </Button>
                  )}

                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDelete(resource.id)}
                    className="flex-1 md:flex-none"
                  >
                    <TrashIcon className="w-4 h-4 mr-2 text-error-500" />
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Reject Modal */}
      {showRejectModal && selectedResource && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100 mb-4">
              Reject Resource
            </h3>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-4">
              You are rejecting: <strong>{selectedResource.title}</strong>
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Rejection Reason *
              </label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-600 rounded-md bg-white dark:bg-neutral-800 min-h-[100px]"
                placeholder="Provide a clear reason for rejection..."
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button
                variant="secondary"
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectReason('');
                  setSelectedResource(null);
                }}
              >
                Cancel
              </Button>
              <Button variant="error" onClick={handleRejectConfirm}>
                Confirm Rejection
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AdminResourceManagement;
