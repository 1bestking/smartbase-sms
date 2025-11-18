import React, { useState, useEffect, useMemo, useRef } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import Badge from '../ui/Badge';
import Modal from '../ui/Modal';
import { EnhancedResource, ResourceCategory, UserRole } from '../../types';
import {
  subscribeToLibraryResources,
  createLibraryResource,
  updateLibraryResource,
  deleteLibraryResource,
  toggleResourceVisibility,
  uploadLibraryFile,
  getResourceType,
  getLibraryAnalytics,
  approveResource,
  rejectResource
} from '../../services/libraryService';
import { BookOpenIcon } from '../icons/BookOpenIcon';
import { PlusCircleIcon } from '../icons/PlusCircleIcon';
import { DocumentArrowDownIcon } from '../icons/DocumentArrowDownIcon';
import { EyeIcon } from '../icons/EyeIcon';
import { EyeSlashIcon } from '../icons/EyeSlashIcon';
import { TrashIcon } from '../icons/TrashIcon';
import { PencilIcon } from '../icons/PencilIcon';
import { CloudArrowUpIcon } from '../icons/CloudArrowUpIcon';
import { CheckCircleIcon } from '../icons/CheckCircleIcon';
import { XCircleIcon } from '../icons/XCircleIcon';
import { ChartBarIcon } from '../icons/ChartBarIcon';
import { LinkIcon } from '../icons/LinkIcon';
import { DocumentTextIcon } from '../icons/DocumentTextIcon';
import { XMarkIcon } from '../icons/XMarkIcon';
import { StarIcon } from '../icons/StarIcon';

interface AdminLibraryProps {
  userRole: UserRole;
  currentUserId: string;
  currentUserName: string;
}

const AdminLibrary: React.FC<AdminLibraryProps> = ({ userRole, currentUserId, currentUserName }) => {
  const [resources, setResources] = useState<EnhancedResource[]>([]);
  const [filteredResources, setFilteredResources] = useState<EnhancedResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory | 'all'>('all');
  const [selectedGrade, setSelectedGrade] = useState<number | 'all'>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'approved' | 'pending' | 'rejected'>('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [analytics, setAnalytics] = useState<any>(null);

  const isAdmin = userRole === 'admin' || userRole === 'superAdmin';

  // Load resources with real-time subscription
  useEffect(() => {
    setLoading(true);
    
    // Subscribe to real-time updates for all resources (admins see everything)
    const unsubscribe = subscribeToLibraryResources(
      (data) => {
        setResources(data);
        setLoading(false);
      }
    );

    // Cleanup subscription on unmount
    return () => {
      unsubscribe();
    };
  }, []);

  // Load analytics
  const loadAnalytics = async () => {
    try {
      const data = await getLibraryAnalytics();
      setAnalytics(data);
    } catch (error) {
      console.error('Error loading analytics:', error);
    }
  };

  useEffect(() => {
    if (showAnalytics && !analytics) {
      loadAnalytics();
    }
  }, [showAnalytics]);

  // Filter resources
  useEffect(() => {
    let filtered = resources;

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(r =>
        r.title.toLowerCase().includes(term) ||
        r.description?.toLowerCase().includes(term) ||
        r.subject.toLowerCase().includes(term) ||
        r.tags.some(tag => tag.toLowerCase().includes(term))
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(r => r.category === selectedCategory);
    }

    // Filter by grade
    if (selectedGrade !== 'all') {
      filtered = filtered.filter(r => r.grade === selectedGrade);
    }

    // Filter by status
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(r => r.status === selectedStatus);
    }

    setFilteredResources(filtered);
  }, [resources, searchTerm, selectedCategory, selectedGrade, selectedStatus]);

  const handleToggleVisibility = async (resourceId: string, currentVisibility: boolean) => {
    try {
      await toggleResourceVisibility(resourceId, !currentVisibility);
      // Real-time listener will update automatically
    } catch (error) {
      console.error('Error toggling visibility:', error);
      alert('Failed to toggle visibility');
    }
  };

  const handleDeleteResource = async (resourceId: string) => {
    if (!confirm('Are you sure you want to delete this resource?')) return;

    try {
      await deleteLibraryResource(resourceId);
      // Real-time listener will update automatically
    } catch (error) {
      console.error('Error deleting resource:', error);
      alert('Failed to delete resource');
    }
  };

  const handleApprove = async (resourceId: string) => {
    try {
      await approveResource(resourceId, currentUserName);
      // Real-time listener will update automatically
    } catch (error) {
      console.error('Error approving resource:', error);
      alert('Failed to approve resource');
    }
  };

  const handleReject = async (resourceId: string) => {
    try {
      await rejectResource(resourceId);
      // Real-time listener will update automatically
    } catch (error) {
      console.error('Error rejecting resource:', error);
      alert('Failed to reject resource');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'success';
      case 'pending': return 'warning';
      case 'rejected': return 'error';
      default: return 'neutral';
    }
  };

  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'link':
        return <LinkIcon className="w-6 h-6 text-indigo-500" />;
      case 'video':
        return <DocumentArrowDownIcon className="w-6 h-6 text-rose-500" />;
      case 'image':
        return <DocumentArrowDownIcon className="w-6 h-6 text-amber-500" />;
      case 'audio':
        return <DocumentArrowDownIcon className="w-6 h-6 text-purple-500" />;
      case 'presentation':
        return <DocumentTextIcon className="w-6 h-6 text-orange-500" />;
      case 'spreadsheet':
        return <DocumentTextIcon className="w-6 h-6 text-green-500" />;
      default:
        return <DocumentArrowDownIcon className="w-6 h-6 text-emerald-500" />;
    }
  };

  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return '';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6">
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100 flex items-center">
              <BookOpenIcon className="w-6 h-6 mr-3 text-primary-500" />
              Library Management
            </h2>
            <p className="text-neutral-500 dark:text-neutral-400 mt-1">
              {filteredResources.length} of {resources.length} resources
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setShowAnalytics(!showAnalytics)}>
              <ChartBarIcon className="w-5 h-5 mr-2" />
              {showAnalytics ? 'Hide' : 'Show'} Analytics
            </Button>
            {isAdmin && (
              <Button onClick={() => setShowUploadModal(true)}>
                <PlusCircleIcon className="w-5 h-5 mr-2" />
                Add Resource
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Analytics Section */}
      {showAnalytics && analytics && (
        <div className="space-y-4">
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-neutral-500 dark:text-neutral-400">Total Resources</p>
                  <p className="text-3xl font-bold text-neutral-800 dark:text-neutral-100 mt-1">
                    {analytics.totalResources}
                  </p>
                </div>
                <div className="p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                  <BookOpenIcon className="w-6 h-6 text-primary-500" />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-neutral-500 dark:text-neutral-400">Total Downloads</p>
                  <p className="text-3xl font-bold text-neutral-800 dark:text-neutral-100 mt-1">
                    {analytics.totalDownloads}
                  </p>
                </div>
                <div className="p-3 bg-success-50 dark:bg-success-900/20 rounded-lg">
                  <DocumentArrowDownIcon className="w-6 h-6 text-success-500" />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-neutral-500 dark:text-neutral-400">Total Views</p>
                  <p className="text-3xl font-bold text-neutral-800 dark:text-neutral-100 mt-1">
                    {analytics.totalViews}
                  </p>
                </div>
                <div className="p-3 bg-warning-50 dark:bg-warning-900/20 rounded-lg">
                  <EyeIcon className="w-6 h-6 text-warning-500" />
                </div>
              </div>
            </Card>
          </div>

          {/* Top Resources */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-6">
              <h3 className="text-lg font-bold text-neutral-800 dark:text-neutral-100 mb-4 flex items-center">
                <DocumentArrowDownIcon className="w-5 h-5 mr-2 text-success-500" />
                Most Downloaded
              </h3>
              <div className="space-y-3">
                {analytics.topDownloaded.map((resource: EnhancedResource) => (
                  <div key={resource.id} className="flex items-center justify-between py-2 border-b border-neutral-200 dark:border-neutral-700 last:border-0">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-neutral-800 dark:text-neutral-100 truncate">
                        {resource.title}
                      </p>
                      <p className="text-xs text-neutral-500">{resource.subject}</p>
                    </div>
                    <span className="text-sm font-bold text-neutral-800 dark:text-neutral-100 ml-2">
                      {resource.downloadCount}
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-bold text-neutral-800 dark:text-neutral-100 mb-4 flex items-center">
                <EyeIcon className="w-5 h-5 mr-2 text-warning-500" />
                Most Viewed
              </h3>
              <div className="space-y-3">
                {analytics.topViewed.map((resource: EnhancedResource) => (
                  <div key={resource.id} className="flex items-center justify-between py-2 border-b border-neutral-200 dark:border-neutral-700 last:border-0">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-neutral-800 dark:text-neutral-100 truncate">
                        {resource.title}
                      </p>
                      <p className="text-xs text-neutral-500">{resource.subject}</p>
                    </div>
                    <span className="text-sm font-bold text-neutral-800 dark:text-neutral-100 ml-2">
                      {resource.viewCount}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Distribution Charts */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-6">
              <h3 className="text-lg font-bold text-neutral-800 dark:text-neutral-100 mb-4">By Category</h3>
              <div className="space-y-2">
                {Object.entries(analytics.byCategory).map(([category, count]) => (
                  <div key={category}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="capitalize">{category}</span>
                      <span className="font-bold">{count as number}</span>
                    </div>
                    <div className="w-full bg-neutral-200 dark:bg-neutral-700 rounded-full h-2">
                      <div
                        className="bg-primary-500 h-2 rounded-full"
                        style={{ width: `${((count as number) / analytics.totalResources) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-bold text-neutral-800 dark:text-neutral-100 mb-4">By Subject</h3>
              <div className="space-y-2">
                {Object.entries(analytics.bySubject).slice(0, 5).map(([subject, count]) => (
                  <div key={subject}>
                    <div className="flex justify-between text-sm mb-1">
                      <span>{subject}</span>
                      <span className="font-bold">{count as number}</span>
                    </div>
                    <div className="w-full bg-neutral-200 dark:bg-neutral-700 rounded-full h-2">
                      <div
                        className="bg-primary-500 h-2 rounded-full"
                        style={{ width: `${((count as number) / analytics.totalResources) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-bold text-neutral-800 dark:text-neutral-100 mb-4">By Grade</h3>
              <div className="space-y-2">
                {Object.entries(analytics.byGrade).map(([grade, count]) => (
                  <div key={grade}>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Grade {grade}</span>
                      <span className="font-bold">{count as number}</span>
                    </div>
                    <div className="w-full bg-neutral-200 dark:bg-neutral-700 rounded-full h-2">
                      <div
                        className="bg-primary-500 h-2 rounded-full"
                        style={{ width: `${((count as number) / analytics.totalResources) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Filters */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Input
            placeholder="Search resources..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as ResourceCategory | 'all')}
            className="px-3 py-2 border border-neutral-300 dark:border-neutral-600 rounded-md bg-white dark:bg-neutral-800"
          >
            <option value="all">All Categories</option>
            <option value="textbook">Textbooks</option>
            <option value="assignment">Assignments</option>
            <option value="lecture">Lecture Notes</option>
            <option value="reference">Reference</option>
            <option value="exam">Exams</option>
            <option value="project">Projects</option>
            <option value="multimedia">Multimedia</option>
            <option value="other">Other</option>
          </select>

          <select
            value={selectedGrade}
            onChange={(e) => setSelectedGrade(e.target.value === 'all' ? 'all' : parseInt(e.target.value))}
            className="px-3 py-2 border border-neutral-300 dark:border-neutral-600 rounded-md bg-white dark:bg-neutral-800"
          >
            <option value="all">All Grades</option>
            {[9, 10, 11, 12].map((grade) => (
              <option key={grade} value={grade}>Grade {grade}</option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as 'all' | 'approved' | 'pending' | 'rejected')}
            className="px-3 py-2 border border-neutral-300 dark:border-neutral-600 rounded-md bg-white dark:bg-neutral-800"
          >
            <option value="all">All Status</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </Card>

      {/* Resources List */}
      <div className="space-y-3">
        {loading ? (
          <Card className="p-12 text-center">
            <p className="text-neutral-500">Loading resources...</p>
          </Card>
        ) : filteredResources.length === 0 ? (
          <Card className="p-12 text-center">
            <BookOpenIcon className="w-16 h-16 mx-auto mb-4 text-neutral-400" />
            <p className="text-lg font-semibold text-neutral-600 dark:text-neutral-400">No resources found</p>
            <p className="text-sm text-neutral-500 mt-2">Try adjusting your filters or add a new resource</p>
          </Card>
        ) : (
          filteredResources.map((resource) => (
            <Card key={resource.id} className="p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div className="p-3 rounded-lg bg-neutral-100 dark:bg-neutral-700">
                  {getResourceIcon(resource.type)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-bold text-lg">{resource.title}</h4>
                        <Badge color={getStatusColor(resource.status)} size="sm">
                          {resource.status}
                        </Badge>
                        {!resource.isPublic && (
                          <Badge color="neutral" size="sm">Hidden</Badge>
                        )}
                        {resource.viewerRoles && resource.viewerRoles.length > 0 && (
                          <Badge color="info" size="sm">
                            {resource.viewerRoles.includes('teacher') && resource.viewerRoles.includes('student')
                              ? 'All'
                              : resource.viewerRoles.includes('teacher')
                              ? 'Teachers'
                              : 'Students'}
                          </Badge>
                        )}
                      </div>
                      {resource.description && (
                        <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-2">
                          {resource.description}
                        </p>
                      )}

                      {/* Metadata */}
                      <div className="flex flex-wrap gap-3 text-xs text-neutral-500">
                        <span className="flex items-center gap-1">
                          <Badge color="primary">{resource.category}</Badge>
                        </span>
                        <span>{resource.subject}</span>
                        {resource.grade && <span>Grade {resource.grade}</span>}
                        {resource.fileSize && <span>{formatFileSize(resource.fileSize)}</span>}
                        <span className="flex items-center gap-1">
                          <EyeIcon className="w-3 h-3" />
                          {resource.viewCount}
                        </span>
                        <span className="flex items-center gap-1">
                          <DocumentArrowDownIcon className="w-3 h-3" />
                          {resource.downloadCount}
                        </span>
                      </div>

                      {/* Tags */}
                      {resource.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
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

                      {/* Uploader Info */}
                      <p className="text-xs text-neutral-500 mt-2">
                        Uploaded by {resource.uploadedBy} on {new Date(resource.uploadedAt).toLocaleDateString()}
                      </p>
                    </div>

                    {/* Actions */}
                    {isAdmin && (
                      <div className="flex flex-col gap-2">
                        {resource.status === 'pending' && (
                          <>
                            <Button size="sm" onClick={() => handleApprove(resource.id)}>
                              <CheckCircleIcon className="w-4 h-4 mr-1" />
                              Approve
                            </Button>
                            <Button size="sm" variant="secondary" onClick={() => handleReject(resource.id)}>
                              <XCircleIcon className="w-4 h-4 mr-1" />
                              Reject
                            </Button>
                          </>
                        )}
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleToggleVisibility(resource.id, resource.isPublic)}
                        >
                          {resource.isPublic ? (
                            <>
                              <EyeSlashIcon className="w-4 h-4 mr-1" />
                              Hide
                            </>
                          ) : (
                            <>
                              <EyeIcon className="w-4 h-4 mr-1" />
                              Show
                            </>
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteResource(resource.id)}
                        >
                          <TrashIcon className="w-4 h-4 text-error-500" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <UploadResourceModal
          isOpen={showUploadModal}
          onClose={() => setShowUploadModal(false)}
          onSuccess={() => {
            setShowUploadModal(false);
            // Real-time listener will update automatically
          }}
          currentUserId={currentUserId}
          currentUserName={currentUserName}
        />
      )}
    </div>
  );
};

// Upload Resource Modal Component
interface UploadResourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  currentUserId: string;
  currentUserName: string;
}

const UploadResourceModal: React.FC<UploadResourceModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  currentUserId,
  currentUserName
}) => {
  const [uploadType, setUploadType] = useState<'file' | 'link'>('file');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ResourceCategory>('reference');
  const [subject, setSubject] = useState('');
  const [grade, setGrade] = useState<number | undefined>();
  const [tags, setTags] = useState('');
  const [url, setUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [viewerRoles, setViewerRoles] = useState<UserRole[]>(['teacher', 'student']);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
  const ALLOWED_FILE_TYPES = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'image/jpeg',
    'image/png',
    'image/gif',
    'video/mp4',
    'audio/mpeg',
    'audio/wav',
    'text/plain'
  ];

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileSelect = (file: File) => {
    setError('');

    if (file.size > MAX_FILE_SIZE) {
      setError('File size exceeds 100MB limit');
      return;
    }

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      setError('File type not supported');
      return;
    }

    setSelectedFile(file);
    if (!title) {
      setTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError('Please enter a title');
      return;
    }

    if (!subject.trim()) {
      setError('Please enter a subject');
      return;
    }

    if (uploadType === 'file' && !selectedFile) {
      setError('Please select a file');
      return;
    }

    if (uploadType === 'link' && !url.trim()) {
      setError('Please enter a URL');
      return;
    }

    try {
      setUploading(true);
      setError('');

      let fileUrl = url.trim();
      let fileSize: number | undefined;
      let fileFormat: string | undefined;
      let resourceType = 'link';

      if (uploadType === 'file' && selectedFile) {
        fileUrl = await uploadLibraryFile(selectedFile, setUploadProgress);
        fileSize = selectedFile.size;
        fileFormat = selectedFile.name.split('.').pop();
        resourceType = getResourceType(selectedFile);
      }

      const resourceData = {
        title: title.trim(),
        description: description.trim() || undefined,
        type: resourceType as any,
        category,
        subject: subject.trim(),
        grade: grade || undefined,
        url: fileUrl,
        fileSize,
        fileFormat,
        uploadedBy: currentUserName,
        uploadedById: currentUserId,
        status: 'approved' as const,
        tags: tags.split(',').map(t => t.trim()).filter(t => t),
        isFeatured: false,
        isPublic: true,
        viewerRoles
      };

      await createLibraryResource(resourceData);
      onSuccess();
    } catch (error) {
      console.error('Error uploading resource:', error);
      setError('Failed to upload resource');
      setUploading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Upload Resource" size="3xl">
      <div className="space-y-6">
        {/* Upload Type Selection */}
        <div className="flex gap-4">
          <button
            onClick={() => setUploadType('file')}
            className={`flex-1 p-4 border-2 rounded-lg transition-colors ${
              uploadType === 'file'
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                : 'border-neutral-300 dark:border-neutral-600'
            }`}
          >
            <DocumentTextIcon className="w-8 h-8 mx-auto mb-2 text-primary-500" />
            <p className="font-semibold">Upload File</p>
            <p className="text-xs text-neutral-500 mt-1">PDF, Word, Excel, Images, Videos</p>
          </button>
          <button
            onClick={() => setUploadType('link')}
            className={`flex-1 p-4 border-2 rounded-lg transition-colors ${
              uploadType === 'link'
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                : 'border-neutral-300 dark:border-neutral-600'
            }`}
          >
            <LinkIcon className="w-8 h-8 mx-auto mb-2 text-primary-500" />
            <p className="font-semibold">Add Link</p>
            <p className="text-xs text-neutral-500 mt-1">YouTube, Google Drive, Website</p>
          </button>
        </div>

        {/* File Upload Area */}
        {uploadType === 'file' && (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              isDragging
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                : 'border-neutral-300 dark:border-neutral-600'
            }`}
          >
            {selectedFile ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <DocumentTextIcon className="w-10 h-10 text-primary-500" />
                  <div className="text-left">
                    <p className="font-semibold">{selectedFile.name}</p>
                    <p className="text-sm text-neutral-500">{formatFileSize(selectedFile.size)}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedFile(null)}
                  className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded"
                >
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <>
                <CloudArrowUpIcon className="w-16 h-16 mx-auto mb-4 text-neutral-400" />
                <p className="text-lg font-semibold mb-2">Drag and drop your file here</p>
                <p className="text-sm text-neutral-500 mb-4">or</p>
                <Button onClick={() => fileInputRef.current?.click()}>Browse Files</Button>
                <p className="text-xs text-neutral-500 mt-4">
                  Supported: PDF, Word, Excel, PowerPoint, Images, Videos (Max 100MB)
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={handleFileInputChange}
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.mp4,.mp3,.wav,.txt"
                />
              </>
            )}
          </div>
        )}

        {/* Link URL Input */}
        {uploadType === 'link' && (
          <Input
            label="Resource URL *"
            placeholder="https://example.com/resource"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
        )}

        {/* Viewer Roles Selection */}
        <div>
          <label className="block text-sm font-medium mb-3">Who can view this resource? *</label>
          <div className="space-y-2">
            <label 
              className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                viewerRoles.includes('teacher') && viewerRoles.includes('student')
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-neutral-300 dark:border-neutral-600 hover:border-primary-500'
              }`}
            >
              <input
                type="radio"
                name="viewerRoles"
                checked={viewerRoles.includes('teacher') && viewerRoles.includes('student')}
                onChange={() => setViewerRoles(['teacher', 'student'])}
                className="w-5 h-5 text-primary-600 border-neutral-300 focus:ring-primary-500"
              />
              <div>
                <p className="font-medium text-neutral-800 dark:text-neutral-100">Both Teachers and Students</p>
                <p className="text-sm text-neutral-500">Resource will be visible to all users</p>
              </div>
            </label>
            
            <label 
              className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                viewerRoles.includes('teacher') && !viewerRoles.includes('student')
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-neutral-300 dark:border-neutral-600 hover:border-primary-500'
              }`}
            >
              <input
                type="radio"
                name="viewerRoles"
                checked={viewerRoles.includes('teacher') && !viewerRoles.includes('student')}
                onChange={() => setViewerRoles(['teacher'])}
                className="w-5 h-5 text-primary-600 border-neutral-300 focus:ring-primary-500"
              />
              <div>
                <p className="font-medium text-neutral-800 dark:text-neutral-100">Teachers Only</p>
                <p className="text-sm text-neutral-500">Only teachers can view this resource</p>
              </div>
            </label>
            
            <label 
              className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                !viewerRoles.includes('teacher') && viewerRoles.includes('student')
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-neutral-300 dark:border-neutral-600 hover:border-primary-500'
              }`}
            >
              <input
                type="radio"
                name="viewerRoles"
                checked={!viewerRoles.includes('teacher') && viewerRoles.includes('student')}
                onChange={() => setViewerRoles(['student'])}
                className="w-5 h-5 text-primary-600 border-neutral-300 focus:ring-primary-500"
              />
              <div>
                <p className="font-medium text-neutral-800 dark:text-neutral-100">Students Only</p>
                <p className="text-sm text-neutral-500">Only students can view this resource</p>
              </div>
            </label>
          </div>
        </div>

        {/* Resource Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Title *"
            placeholder="Enter resource title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <div>
            <label className="block text-sm font-medium mb-2">Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ResourceCategory)}
              className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-600 rounded-md bg-white dark:bg-neutral-800"
            >
              <option value="textbook">Textbook</option>
              <option value="assignment">Assignment</option>
              <option value="lecture">Lecture Notes</option>
              <option value="reference">Reference Material</option>
              <option value="exam">Exam/Quiz</option>
              <option value="project">Project</option>
              <option value="multimedia">Multimedia</option>
              <option value="other">Other</option>
            </select>
          </div>

          <Input
            label="Subject *"
            placeholder="e.g., Mathematics, Physics"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />

          <Input
            label="Grade Level (Optional)"
            type="number"
            placeholder="e.g., 10, 11, 12"
            value={grade || ''}
            onChange={(e) => setGrade(e.target.value ? parseInt(e.target.value) : undefined)}
          />
        </div>

        <Textarea
          label="Description (Optional)"
          placeholder="Add a brief description of the resource"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />

        <Input
          label="Tags (Optional)"
          placeholder="Separate tags with commas (e.g., algebra, calculus, homework)"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        />

        {/* Upload Progress */}
        {uploading && uploadProgress > 0 && uploadProgress < 100 && (
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>Uploading...</span>
              <span>{Math.round(uploadProgress)}%</span>
            </div>
            <div className="w-full bg-neutral-200 dark:bg-neutral-700 rounded-full h-2">
              <div
                className="bg-primary-500 h-2 rounded-full transition-all"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="p-3 bg-error-50 dark:bg-error-900/20 border border-error-500 rounded-lg">
            <p className="text-sm text-error-700 dark:text-error-400">{error}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={uploading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={uploading}>
            {uploading ? 'Uploading...' : 'Upload Resource'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default AdminLibrary;
