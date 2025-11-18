import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  getSchoolDocuments,
  uploadDocument,
  deleteDocument,
  approveDocument,
  rejectDocument,
  STUDENT_DOCUMENT_TYPES,
  STAFF_DOCUMENT_TYPES,
  validateFile,
  Document,
  DocumentType,
} from '../../services/documentService';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { downloadFile } from '../../utils/fileDownload';
import { showToast } from '../../utils/toast';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  role: string;
  grade?: number;
}

export const DocumentManagement: React.FC = () => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [filter, setFilter] = useState<{
    userType?: 'student' | 'staff' | 'teacher';
    status?: 'pending' | 'approved' | 'rejected';
  }>({});

  const [uploadFormData, setUploadFormData] = useState({
    userId: '',
    userType: 'student' as 'student' | 'staff' | 'teacher',
    documentType: '',
    documentName: '',
    description: '',
    selectedFile: null as File | null,
  });

  useEffect(() => {
    if (user?.schoolId) {
      loadData();
    }
  }, [user?.schoolId, filter]);

  const loadData = async () => {
    if (!user?.schoolId) return;

    try {
      setLoading(true);

      // Load documents
      const fetchedDocuments = await getSchoolDocuments(user.schoolId, filter);
      setDocuments(fetchedDocuments);

      // Load users (students, staff, teachers)
      const usersRef = collection(db, 'users');
      const usersQuery = query(usersRef, where('schoolId', '==', user.schoolId));
      const usersSnapshot = await getDocs(usersQuery);
      const usersData = usersSnapshot.docs
        .map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
        .filter(
          (u: any) => u.role === 'student' || u.role === 'staff' || u.role === 'teacher'
        ) as User[];
      setUsers(usersData);
    } catch (error) {
      console.error('Error loading data:', error);
      alert('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const documentTypes =
      uploadFormData.userType === 'student' ? STUDENT_DOCUMENT_TYPES : STAFF_DOCUMENT_TYPES;
    const selectedDocType = documentTypes.find((dt) => dt.id === uploadFormData.documentType);

    if (selectedDocType) {
      const validation = validateFile(file, selectedDocType);
      if (!validation.valid) {
        alert(validation.error);
        return;
      }
    }

    setUploadFormData({ ...uploadFormData, selectedFile: file });
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.schoolId || !uploadFormData.selectedFile) return;

    try {
      setUploading(true);

      const selectedUser = users.find((u) => u.id === uploadFormData.userId);
      if (!selectedUser) {
        alert('Please select a valid user');
        return;
      }

      await uploadDocument(uploadFormData.selectedFile, {
        schoolId: user.schoolId,
        userId: selectedUser.id,
        userType: uploadFormData.userType,
        userName: `${selectedUser.firstName} ${selectedUser.lastName}`,
        documentType: uploadFormData.documentType,
        documentName: uploadFormData.documentName,
        description: uploadFormData.description,
        uploadedBy: user.uid,
        uploadedByName: `${user.firstName} ${user.lastName}`,
        status: 'pending',
      } as any);

      alert('Document uploaded successfully');
      setShowUploadModal(false);
      resetUploadForm();
      loadData();
    } catch (error) {
      console.error('Error uploading document:', error);
      alert('Failed to upload document');
    } finally {
      setUploading(false);
    }
  };

  const handleApprove = async (documentId: string) => {
    if (!user) return;

    try {
      await approveDocument(documentId, user.uid, `${user.firstName} ${user.lastName}`);
      alert('Document approved');
      loadData();
    } catch (error) {
      console.error('Error approving document:', error);
      alert('Failed to approve document');
    }
  };

  const handleReject = async (documentId: string) => {
    if (!user) return;

    const reason = prompt('Enter rejection reason:');
    if (!reason) return;

    try {
      await rejectDocument(documentId, user.uid, `${user.firstName} ${user.lastName}`, reason);
      alert('Document rejected');
      loadData();
    } catch (error) {
      console.error('Error rejecting document:', error);
      alert('Failed to reject document');
    }
  };

  const handleDelete = async (documentId: string) => {
    if (!confirm('Are you sure you want to delete this document? This action cannot be undone.'))
      return;

    try {
      await deleteDocument(documentId);
      alert('Document deleted successfully');
      loadData();
    } catch (error) {
      console.error('Error deleting document:', error);
      alert('Failed to delete document');
    }
  };

  const handleDownload = async (fileUrl: string, fileName: string) => {
    try {
      showToast.loading('Downloading document...');
      await downloadFile(fileUrl, fileName);
      showToast.success(`Downloaded ${fileName}`);
    } catch (error) {
      console.error('Download error:', error);
      showToast.error('Failed to download document');
    }
  };

  const resetUploadForm = () => {
    setUploadFormData({
      userId: '',
      userType: 'student',
      documentType: '',
      documentName: '',
      description: '',
      selectedFile: null,
    });
  };

  const getDocumentTypeLabel = (docTypeId: string, userType: string): string => {
    const documentTypes = userType === 'student' ? STUDENT_DOCUMENT_TYPES : STAFF_DOCUMENT_TYPES;
    const docType = documentTypes.find((dt) => dt.id === docTypeId);
    return docType?.name || docTypeId;
  };

  const getAvailableDocumentTypes = (): DocumentType[] => {
    return uploadFormData.userType === 'student' ? STUDENT_DOCUMENT_TYPES : STAFF_DOCUMENT_TYPES;
  };

  const filteredUsers = users.filter((u) => u.role === uploadFormData.userType);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-600">Loading documents...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Document Management</h2>
          <p className="text-gray-600 mt-1">Manage student and staff documents</p>
        </div>
        <button
          onClick={() => {
            resetUploadForm();
            setShowUploadModal(true);
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          + Upload Document
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">User Type</label>
            <div className="flex gap-2">
              {['all', 'student', 'staff', 'teacher'].map((type) => (
                <button
                  key={type}
                  onClick={() =>
                    setFilter({ ...filter, userType: type === 'all' ? undefined : (type as any) })
                  }
                  className={`px-4 py-2 rounded-lg transition-colors capitalize ${
                    (type === 'all' && !filter.userType) || filter.userType === type
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <div className="flex gap-2">
              {['all', 'pending', 'approved', 'rejected'].map((status) => (
                <button
                  key={status}
                  onClick={() =>
                    setFilter({ ...filter, status: status === 'all' ? undefined : (status as any) })
                  }
                  className={`px-4 py-2 rounded-lg transition-colors capitalize ${
                    (status === 'all' && !filter.status) || filter.status === status
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Documents Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Document Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  File Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Size
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Uploaded By
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {documents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    No documents found. Click "Upload Document" to add one.
                  </td>
                </tr>
              ) : (
                documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{doc.userName}</div>
                      <div className="text-sm text-gray-500 capitalize">{doc.userType}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">
                        {getDocumentTypeLabel(doc.documentType, doc.userType)}
                      </div>
                      {doc.description && (
                        <div className="text-sm text-gray-500">{doc.description}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{doc.fileName}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {(doc.fileSize / 1024).toFixed(1)} KB
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          doc.status === 'approved'
                            ? 'bg-green-100 text-green-800'
                            : doc.status === 'rejected'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-orange-100 text-orange-800'
                        }`}
                      >
                        {doc.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">{doc.uploadedByName}</td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => handleDownload(doc.fileUrl, doc.fileName)}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        Download
                      </button>
                      {doc.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApprove(doc.id!)}
                            className="text-green-600 hover:text-green-800 text-sm font-medium"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleReject(doc.id!)}
                            className="text-orange-600 hover:text-orange-800 text-sm font-medium"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => handleDelete(doc.id!)}
                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-xl font-bold mb-4">Upload Document</h3>
              <form onSubmit={handleUpload} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    User Type *
                  </label>
                  <div className="flex gap-2">
                    {['student', 'staff', 'teacher'].map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() =>
                          setUploadFormData({
                            ...uploadFormData,
                            userType: type as any,
                            userId: '',
                            documentType: '',
                          })
                        }
                        className={`px-4 py-2 rounded-lg transition-colors capitalize ${
                          uploadFormData.userType === type
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">User *</label>
                  <select
                    required
                    value={uploadFormData.userId}
                    onChange={(e) =>
                      setUploadFormData({ ...uploadFormData, userId: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select a user</option>
                    {filteredUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.firstName} {u.lastName}{' '}
                        {u.grade ? `(Grade ${u.grade})` : `(${u.role})`}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Document Type *
                  </label>
                  <select
                    required
                    value={uploadFormData.documentType}
                    onChange={(e) =>
                      setUploadFormData({ ...uploadFormData, documentType: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select document type</option>
                    {getAvailableDocumentTypes().map((docType) => (
                      <option key={docType.id} value={docType.id}>
                        {docType.name} {docType.required && '(Required)'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Document Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={uploadFormData.documentName}
                    onChange={(e) =>
                      setUploadFormData({ ...uploadFormData, documentName: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={uploadFormData.description}
                    onChange={(e) =>
                      setUploadFormData({ ...uploadFormData, description: e.target.value })
                    }
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Select File *
                  </label>
                  <input
                    type="file"
                    required
                    onChange={handleFileSelect}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  {uploadFormData.selectedFile && (
                    <div className="mt-2 text-sm text-gray-600">
                      Selected: {uploadFormData.selectedFile.name} (
                      {(uploadFormData.selectedFile.size / 1024).toFixed(1)} KB)
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t">
                  <button
                    type="button"
                    onClick={() => {
                      setShowUploadModal(false);
                      resetUploadForm();
                    }}
                    disabled={uploading}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={uploading}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    {uploading ? 'Uploading...' : 'Upload Document'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentManagement;
