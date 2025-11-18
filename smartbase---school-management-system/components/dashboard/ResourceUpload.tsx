import React, { useState, useRef } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import { EnhancedResource, ResourceType, ResourceCategory } from '../../types';
import { CloudArrowUpIcon } from '../icons/CloudArrowUpIcon';
import { DocumentTextIcon } from '../icons/DocumentTextIcon';
import { XMarkIcon } from '../icons/XMarkIcon';
import { CheckCircleIcon } from '../icons/CheckCircleIcon';

interface ResourceUploadProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (resource: Partial<EnhancedResource>) => void;
  currentUserId: string;
  currentUserName: string;
}

const ResourceUpload: React.FC<ResourceUploadProps> = ({
  isOpen,
  onClose,
  onUpload,
  currentUserId,
  currentUserName,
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
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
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

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      setError('File size exceeds 50MB limit');
      return;
    }

    // Validate file type
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      setError('File type not supported. Please upload PDF, Word, Excel, PowerPoint, images, or video files.');
      return;
    }

    setSelectedFile(file);
    if (!title) {
      setTitle(file.name.replace(/\.[^/.]+$/, '')); // Set filename as title (without extension)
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

  const getResourceType = (file: File): ResourceType => {
    if (file.type.startsWith('image/')) return 'image';
    if (file.type.startsWith('video/')) return 'video';
    if (file.type.startsWith('audio/')) return 'audio';
    if (file.type.includes('presentation')) return 'presentation';
    if (file.type.includes('spreadsheet') || file.type.includes('excel')) return 'spreadsheet';
    if (file.type.includes('pdf') || file.type.includes('word')) return 'document';
    return 'file';
  };

  const handleSubmit = async () => {
    // Validate required fields
    if (!title.trim()) {
      setError('Please enter a title');
      return;
    }

    if (!subject.trim()) {
      setError('Please enter a subject');
      return;
    }

    if (uploadType === 'file' && !selectedFile) {
      setError('Please select a file to upload');
      return;
    }

    if (uploadType === 'link' && !url.trim()) {
      setError('Please enter a URL');
      return;
    }

    setUploading(true);
    setError('');

    // Simulate file upload with progress
    if (uploadType === 'file' && selectedFile) {
      // In production, this would upload to a server/cloud storage
      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 10;
        });
      }, 200);

      await new Promise((resolve) => setTimeout(resolve, 2000));
    }

    const newResource: Partial<EnhancedResource> = {
      id: `res-${Date.now()}`,
      title: title.trim(),
      description: description.trim() || undefined,
      type: uploadType === 'file' ? getResourceType(selectedFile!) : 'link',
      category,
      subject: subject.trim(),
      grade: grade || undefined,
      url: uploadType === 'file' ? `/uploads/${selectedFile!.name}` : url.trim(),
      fileSize: uploadType === 'file' ? selectedFile!.size : undefined,
      fileFormat: uploadType === 'file' ? selectedFile!.name.split('.').pop() : undefined,
      uploadedBy: currentUserName,
      uploadedById: currentUserId,
      uploadedAt: new Date().toISOString(),
      status: 'pending', // Requires approval
      tags: tags.split(',').map(t => t.trim()).filter(t => t),
      downloadCount: 0,
      viewCount: 0,
      rating: {
        average: 0,
        count: 0,
        distribution: {},
      },
      isFeatured: false,
      isPublic: true,
    };

    onUpload(newResource);
    handleClose();
  };

  const handleClose = () => {
    setTitle('');
    setDescription('');
    setCategory('reference');
    setSubject('');
    setGrade(undefined);
    setTags('');
    setUrl('');
    setSelectedFile(null);
    setUploading(false);
    setUploadProgress(0);
    setError('');
    setIsDragging(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Upload Resource" size="3xl">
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
            <CloudArrowUpIcon className="w-8 h-8 mx-auto mb-2 text-primary-500" />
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
                  Supported: PDF, Word, Excel, PowerPoint, Images, Videos (Max 50MB)
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={handleFileInputChange}
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.mp4,.mp3"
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
        {uploading && uploadProgress > 0 && (
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>Uploading...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full bg-neutral-200 dark:bg-neutral-700 rounded-full h-2">
              <div
                className="bg-primary-500 h-2 rounded-full transition-all"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="p-3 bg-error-50 dark:bg-error-900/20 border border-error-500 rounded-lg">
            <p className="text-sm text-error-700 dark:text-error-400">{error}</p>
          </div>
        )}

        {/* Success Message */}
        {uploadProgress === 100 && (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-500 rounded-lg flex items-center gap-2">
            <CheckCircleIcon className="w-5 h-5 text-emerald-600" />
            <p className="text-sm text-emerald-700 dark:text-emerald-400">Upload complete!</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={handleClose} disabled={uploading}>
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

export default ResourceUpload;
