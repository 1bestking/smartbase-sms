import React, { useState, useRef } from 'react';
import { DocumentRequirement, DocumentType } from '../types/documentManagement';
import { Upload, X, FileText, AlertCircle, CheckCircle, Calendar } from 'lucide-react';
import { validateDocumentUpload, formatFileSize, getDocumentTypeLabel } from '../utils/documentManagement';

interface DocumentUploadModalProps {
  requirement: DocumentRequirement;
  studentId: string;
  studentName: string;
  onUpload: (data: {
    file: File;
    name: string;
    description?: string;
    expiryDate?: string;
  }) => Promise<void>;
  onClose: () => void;
}

export default function DocumentUploadModal({
  requirement,
  studentId,
  studentName,
  onUpload,
  onClose,
}: DocumentUploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (selectedFile: File) => {
    const validation = validateDocumentUpload(selectedFile, requirement);
    
    if (!validation.valid) {
      setErrors(validation.errors);
      setFile(null);
      return;
    }

    setFile(selectedFile);
    setErrors([]);
    
    // Auto-fill name if empty
    if (!name) {
      const fileName = selectedFile.name.split('.').slice(0, -1).join('.');
      setName(fileName);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async () => {
    if (!file || !name.trim()) {
      setErrors(['Please select a file and provide a name']);
      return;
    }

    if (requirement.expiryRequired && !expiryDate) {
      setErrors(['Expiry date is required for this document']);
      return;
    }

    setIsUploading(true);
    setErrors([]);

    try {
      await onUpload({
        file,
        name: name.trim(),
        description: description.trim() || undefined,
        expiryDate: expiryDate || undefined,
      });
      onClose();
    } catch (error) {
      setErrors([error instanceof Error ? error.message : 'Upload failed']);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[95vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b bg-gradient-to-r from-blue-50 to-purple-50">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Upload Document</h2>
              <p className="text-sm text-gray-600 mt-1">
                {requirement.name} for {studentName}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Document Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-2">Document Requirements</h3>
            <div className="text-sm text-blue-800 space-y-1">
              <p>{requirement.description}</p>
              {requirement.allowedFileTypes && requirement.allowedFileTypes.length > 0 && (
                <p>
                  <span className="font-medium">Allowed types:</span>{' '}
                  {requirement.allowedFileTypes.join(', ')}
                </p>
              )}
              {requirement.maxFileSizeMB && (
                <p>
                  <span className="font-medium">Max size:</span> {requirement.maxFileSizeMB}MB
                </p>
              )}
              {requirement.isMandatory && (
                <p className="text-red-600 font-medium">This document is mandatory</p>
              )}
            </div>
          </div>

          {/* Errors */}
          {errors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-semibold text-red-900 mb-1">Upload Errors</h3>
                  <ul className="text-sm text-red-800 list-disc list-inside space-y-1">
                    {errors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* File Upload Area */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select File {requirement.isMandatory && <span className="text-red-500">*</span>}
            </label>
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive
                  ? 'border-blue-500 bg-blue-50'
                  : file
                  ? 'border-green-500 bg-green-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              {file ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-center">
                    <CheckCircle className="w-12 h-12 text-green-600" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-800">{file.name}</div>
                    <div className="text-sm text-gray-600">{formatFileSize(file.size)}</div>
                  </div>
                  <button
                    onClick={() => setFile(null)}
                    className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors text-sm font-medium"
                  >
                    Remove File
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-center">
                    <Upload className="w-12 h-12 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-gray-700 font-medium">
                      Drag and drop your file here, or click to browse
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {requirement.allowedFileTypes
                        ? requirement.allowedFileTypes.join(', ')
                        : 'Any file type'}
                    </p>
                  </div>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    Choose File
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept={requirement.allowedFileTypes?.map(t => `.${t}`).join(',')}
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileSelect(e.target.files[0]);
                      }
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Document Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Document Name {requirement.isMandatory && <span className="text-red-500">*</span>}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., John Doe Birth Certificate"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              rows={3}
              placeholder="Add any additional notes about this document..."
            />
          </div>

          {/* Expiry Date */}
          {requirement.expiryRequired && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Expiry Date <span className="text-red-500">*</span>
                </div>
              </label>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          )}

          {/* Instructions */}
          {requirement.instructions && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h3 className="font-semibold text-yellow-900 mb-2">Additional Instructions</h3>
              <p className="text-sm text-yellow-800">{requirement.instructions}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 bg-gray-50 border-t flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            disabled={isUploading}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!file || !name.trim() || isUploading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUploading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Upload Document
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
