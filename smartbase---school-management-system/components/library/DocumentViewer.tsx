import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { EnhancedResource } from '../../types';
import { XMarkIcon } from '../icons/XMarkIcon';
import { DocumentArrowDownIcon } from '../icons/DocumentArrowDownIcon';
import { ArrowsPointingOutIcon } from '../icons/ArrowsPointingOutIcon';

interface DocumentViewerProps {
  resource: EnhancedResource | null;
  isOpen: boolean;
  onClose: () => void;
  onDownload: () => void;
}

const DocumentViewer: React.FC<DocumentViewerProps> = ({
  resource,
  isOpen,
  onClose,
  onDownload
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (resource) {
      setIsLoading(true);
      setError(null);
      // Simulate loading
      setTimeout(() => setIsLoading(false), 500);
    }
  }, [resource]);

  if (!resource) return null;

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-neutral-600 dark:text-neutral-400">Loading document...</p>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <XMarkIcon className="w-16 h-16 text-error-500 mx-auto mb-4" />
            <p className="text-lg font-semibold text-neutral-800 dark:text-neutral-200 mb-2">
              Failed to load document
            </p>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-4">{error}</p>
            <Button onClick={onDownload}>
              <DocumentArrowDownIcon className="w-4 h-4 mr-2" />
              Download Instead
            </Button>
          </div>
        </div>
      );
    }

    // Handle different file types
    switch (resource.type) {
      case 'document':
        // For PDFs and documents
        if (resource.fileFormat === 'pdf' || resource.url.includes('.pdf')) {
          return (
            <div className="w-full h-[600px] bg-neutral-100 dark:bg-neutral-900 rounded-lg overflow-hidden">
              <iframe
                src={`${resource.url}#view=FitH`}
                className="w-full h-full"
                title={resource.title}
                onError={() => setError('Could not load PDF. Please download the file instead.')}
              />
            </div>
          );
        } else {
          // For other documents (Word, Excel, etc.), use Google Docs Viewer
          return (
            <div className="w-full h-[600px] bg-neutral-100 dark:bg-neutral-900 rounded-lg overflow-hidden">
              <iframe
                src={`https://docs.google.com/gview?url=${encodeURIComponent(resource.url)}&embedded=true`}
                className="w-full h-full"
                title={resource.title}
                onError={() => setError('Could not load document. Please download the file instead.')}
              />
            </div>
          );
        }

      case 'image':
        return (
          <div className="flex items-center justify-center bg-neutral-100 dark:bg-neutral-900 rounded-lg p-4">
            <img
              src={resource.url}
              alt={resource.title}
              className="max-w-full max-h-[600px] object-contain rounded"
              onError={() => setError('Could not load image.')}
            />
          </div>
        );

      case 'video':
        return (
          <div className="w-full bg-neutral-100 dark:bg-neutral-900 rounded-lg overflow-hidden">
            <video
              src={resource.url}
              controls
              className="w-full max-h-[600px]"
              onError={() => setError('Could not load video.')}
            >
              Your browser does not support the video tag.
            </video>
          </div>
        );

      case 'audio':
        return (
          <div className="flex items-center justify-center bg-neutral-100 dark:bg-neutral-900 rounded-lg p-8">
            <div className="w-full max-w-2xl">
              <audio
                src={resource.url}
                controls
                className="w-full"
                onError={() => setError('Could not load audio.')}
              >
                Your browser does not support the audio tag.
              </audio>
              <p className="text-center text-neutral-600 dark:text-neutral-400 mt-4">
                {resource.title}
              </p>
            </div>
          </div>
        );

      case 'presentation':
      case 'spreadsheet':
        // Use Google Docs Viewer for presentations and spreadsheets
        return (
          <div className="w-full h-[600px] bg-neutral-100 dark:bg-neutral-900 rounded-lg overflow-hidden">
            <iframe
              src={`https://docs.google.com/gview?url=${encodeURIComponent(resource.url)}&embedded=true`}
              className="w-full h-full"
              title={resource.title}
              onError={() => setError('Could not load document. Please download the file instead.')}
            />
          </div>
        );

      case 'link':
        // For external links, show in iframe or redirect
        return (
          <div className="w-full h-[600px] bg-neutral-100 dark:bg-neutral-900 rounded-lg overflow-hidden">
            <iframe
              src={resource.url}
              className="w-full h-full"
              title={resource.title}
              sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
              onError={() => setError('Could not load external content.')}
            />
          </div>
        );

      default:
        // Fallback for unsupported types
        return (
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <DocumentArrowDownIcon className="w-16 h-16 text-neutral-400 mx-auto mb-4" />
              <p className="text-lg font-semibold text-neutral-800 dark:text-neutral-200 mb-2">
                Preview not available
              </p>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-4">
                This file type cannot be previewed. Please download to view.
              </p>
              <Button onClick={onDownload}>
                <DocumentArrowDownIcon className="w-4 h-4 mr-2" />
                Download File
              </Button>
            </div>
          </div>
        );
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={resource.title} size="5xl">
      <div className="space-y-4">
        {/* Document Info */}
        <div className="flex items-center justify-between bg-neutral-50 dark:bg-neutral-800 p-4 rounded-lg">
          <div>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              <span className="font-medium">{resource.subject}</span>
              {resource.grade && ` • Grade ${resource.grade}`}
              {resource.fileFormat && ` • ${resource.fileFormat.toUpperCase()}`}
              {resource.fileSize && ` • ${formatFileSize(resource.fileSize)}`}
            </p>
            {resource.description && (
              <p className="text-sm text-neutral-500 mt-1">{resource.description}</p>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => window.open(resource.url, '_blank')}
              title="Open in new tab"
            >
              <ArrowsPointingOutIcon className="w-4 h-4 mr-1" />
              Open
            </Button>
            {resource.type !== 'link' && (
              <Button size="sm" onClick={onDownload}>
                <DocumentArrowDownIcon className="w-4 h-4 mr-1" />
                Download
              </Button>
            )}
          </div>
        </div>

        {/* Document Content */}
        {renderContent()}
      </div>
    </Modal>
  );
};

// Helper function
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

export default DocumentViewer;
