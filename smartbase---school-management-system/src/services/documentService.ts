/**
 * Document Management Service
 * Provides Firebase Storage and Firestore integration for managing student and staff documents
 */

import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
  listAll,
  getMetadata,
} from 'firebase/storage';
import { db, storage } from '../config/firebase';

// ============= INTERFACES =============

export interface Document {
  id?: string;
  schoolId: string;
  userId: string; // Student or Staff ID
  userType: 'student' | 'staff' | 'teacher';
  userName: string;
  documentType: string;
  documentName: string;
  description?: string;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  uploadedBy: string;
  uploadedByName: string;
  status: 'pending' | 'approved' | 'rejected';
  verifiedBy?: string;
  verifiedByName?: string;
  verifiedAt?: any;
  expiryDate?: string;
  metadata?: Record<string, any>;
  createdAt?: any;
  updatedAt?: any;
}

export interface DocumentType {
  id: string;
  name: string;
  description?: string;
  required: boolean;
  applicableTo: ('student' | 'staff' | 'teacher')[];
  maxFileSize: number; // in bytes
  allowedFormats: string[];
}

// Predefined document types
export const STUDENT_DOCUMENT_TYPES: DocumentType[] = [
  {
    id: 'birth_certificate',
    name: 'Birth Certificate',
    description: 'Official birth certificate',
    required: true,
    applicableTo: ['student'],
    maxFileSize: 5 * 1024 * 1024, // 5MB
    allowedFormats: ['pdf', 'jpg', 'jpeg', 'png'],
  },
  {
    id: 'previous_school_report',
    name: 'Previous School Report',
    description: 'Report card from previous school',
    required: false,
    applicableTo: ['student'],
    maxFileSize: 10 * 1024 * 1024,
    allowedFormats: ['pdf', 'jpg', 'jpeg', 'png'],
  },
  {
    id: 'medical_records',
    name: 'Medical Records',
    description: 'Medical history and vaccination records',
    required: false,
    applicableTo: ['student'],
    maxFileSize: 5 * 1024 * 1024,
    allowedFormats: ['pdf', 'jpg', 'jpeg', 'png'],
  },
  {
    id: 'passport_photo',
    name: 'Passport Photo',
    description: 'Recent passport-sized photograph',
    required: true,
    applicableTo: ['student'],
    maxFileSize: 2 * 1024 * 1024,
    allowedFormats: ['jpg', 'jpeg', 'png'],
  },
  {
    id: 'id_card',
    name: 'ID Card / Proof of Identity',
    description: 'National ID or other identity proof',
    required: false,
    applicableTo: ['student'],
    maxFileSize: 3 * 1024 * 1024,
    allowedFormats: ['pdf', 'jpg', 'jpeg', 'png'],
  },
  {
    id: 'transfer_certificate',
    name: 'Transfer Certificate',
    description: 'Transfer certificate from previous school',
    required: false,
    applicableTo: ['student'],
    maxFileSize: 5 * 1024 * 1024,
    allowedFormats: ['pdf', 'jpg', 'jpeg', 'png'],
  },
];

export const STAFF_DOCUMENT_TYPES: DocumentType[] = [
  {
    id: 'resume_cv',
    name: 'Resume / CV',
    description: 'Curriculum vitae or resume',
    required: true,
    applicableTo: ['staff', 'teacher'],
    maxFileSize: 5 * 1024 * 1024,
    allowedFormats: ['pdf', 'doc', 'docx'],
  },
  {
    id: 'degree_certificate',
    name: 'Degree Certificate',
    description: 'Educational qualification certificates',
    required: true,
    applicableTo: ['staff', 'teacher'],
    maxFileSize: 10 * 1024 * 1024,
    allowedFormats: ['pdf', 'jpg', 'jpeg', 'png'],
  },
  {
    id: 'teaching_license',
    name: 'Teaching License',
    description: 'Professional teaching license or certification',
    required: true,
    applicableTo: ['teacher'],
    maxFileSize: 5 * 1024 * 1024,
    allowedFormats: ['pdf', 'jpg', 'jpeg', 'png'],
  },
  {
    id: 'background_check',
    name: 'Background Check',
    description: 'Police clearance or background verification',
    required: true,
    applicableTo: ['staff', 'teacher'],
    maxFileSize: 5 * 1024 * 1024,
    allowedFormats: ['pdf'],
  },
  {
    id: 'employment_contract',
    name: 'Employment Contract',
    description: 'Signed employment agreement',
    required: false,
    applicableTo: ['staff', 'teacher'],
    maxFileSize: 5 * 1024 * 1024,
    allowedFormats: ['pdf'],
  },
  {
    id: 'passport_photo',
    name: 'Passport Photo',
    description: 'Recent passport-sized photograph',
    required: true,
    applicableTo: ['staff', 'teacher'],
    maxFileSize: 2 * 1024 * 1024,
    allowedFormats: ['jpg', 'jpeg', 'png'],
  },
  {
    id: 'id_card',
    name: 'ID Card / Proof of Identity',
    description: 'National ID or other identity proof',
    required: true,
    applicableTo: ['staff', 'teacher'],
    maxFileSize: 3 * 1024 * 1024,
    allowedFormats: ['pdf', 'jpg', 'jpeg', 'png'],
  },
  {
    id: 'reference_letters',
    name: 'Reference Letters',
    description: 'Letters of recommendation',
    required: false,
    applicableTo: ['staff', 'teacher'],
    maxFileSize: 5 * 1024 * 1024,
    allowedFormats: ['pdf', 'jpg', 'jpeg', 'png'],
  },
];

// ============= HELPER FUNCTIONS =============

/**
 * Validate file before upload
 */
export const validateFile = (
  file: File,
  documentType: DocumentType
): { valid: boolean; error?: string } => {
  // Check file size
  if (file.size > documentType.maxFileSize) {
    return {
      valid: false,
      error: `File size exceeds maximum allowed size of ${documentType.maxFileSize / (1024 * 1024)}MB`,
    };
  }

  // Check file format
  const fileExtension = file.name.split('.').pop()?.toLowerCase();
  if (!fileExtension || !documentType.allowedFormats.includes(fileExtension)) {
    return {
      valid: false,
      error: `Invalid file format. Allowed formats: ${documentType.allowedFormats.join(', ')}`,
    };
  }

  return { valid: true };
};

/**
 * Generate storage path for document
 */
const getStoragePath = (
  schoolId: string,
  userType: string,
  userId: string,
  documentType: string,
  fileName: string
): string => {
  const timestamp = Date.now();
  const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
  return `schools/${schoolId}/${userType}/${userId}/${documentType}/${timestamp}_${sanitizedFileName}`;
};

// ============= DOCUMENT CRUD FUNCTIONS =============

/**
 * Upload a document
 */
export const uploadDocument = async (
  file: File,
  metadata: Omit<Document, 'id' | 'fileUrl' | 'fileName' | 'fileSize' | 'fileType' | 'createdAt' | 'updatedAt'>
): Promise<Document> => {
  try {
    // Generate storage path
    const storagePath = getStoragePath(
      metadata.schoolId,
      metadata.userType,
      metadata.userId,
      metadata.documentType,
      file.name
    );

    // Upload file to Firebase Storage
    const storageRef = ref(storage, storagePath);
    const uploadResult = await uploadBytes(storageRef, file, {
      contentType: file.type,
      customMetadata: {
        uploadedBy: metadata.uploadedBy,
        uploadedByName: metadata.uploadedByName,
        documentType: metadata.documentType,
        userId: metadata.userId,
        userType: metadata.userType,
      },
    });

    // Get download URL
    const fileUrl = await getDownloadURL(uploadResult.ref);

    // Create document record in Firestore
    const documentData: Document = {
      ...metadata,
      fileUrl,
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      status: 'pending',
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    const documentsRef = collection(db, 'documents');
    const docRef = await addDoc(documentsRef, documentData);

    console.log('Document uploaded with ID:', docRef.id);

    return {
      id: docRef.id,
      ...documentData,
    };
  } catch (error) {
    console.error('Error uploading document:', error);
    throw error;
  }
};

/**
 * Get all documents for a user
 */
export const getUserDocuments = async (
  userId: string,
  userType?: 'student' | 'staff' | 'teacher'
): Promise<Document[]> => {
  try {
    const documentsRef = collection(db, 'documents');
    let q = query(documentsRef, where('userId', '==', userId));

    if (userType) {
      q = query(q, where('userType', '==', userType));
    }

    q = query(q, orderBy('createdAt', 'desc'));

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Document[];
  } catch (error) {
    console.error('Error fetching user documents:', error);
    throw error;
  }
};

/**
 * Get all documents for a school
 */
export const getSchoolDocuments = async (
  schoolId: string,
  filters?: {
    userType?: 'student' | 'staff' | 'teacher';
    documentType?: string;
    status?: 'pending' | 'approved' | 'rejected';
  }
): Promise<Document[]> => {
  try {
    const documentsRef = collection(db, 'documents');
    let q = query(documentsRef, where('schoolId', '==', schoolId));

    if (filters?.userType) {
      q = query(q, where('userType', '==', filters.userType));
    }

    if (filters?.documentType) {
      q = query(q, where('documentType', '==', filters.documentType));
    }

    if (filters?.status) {
      q = query(q, where('status', '==', filters.status));
    }

    q = query(q, orderBy('createdAt', 'desc'));

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Document[];
  } catch (error) {
    console.error('Error fetching school documents:', error);
    throw error;
  }
};

/**
 * Get a single document by ID
 */
export const getDocument = async (documentId: string): Promise<Document | null> => {
  try {
    const documentRef = doc(db, 'documents', documentId);
    const documentDoc = await getDoc(documentRef);

    if (documentDoc.exists()) {
      return { id: documentDoc.id, ...documentDoc.data() } as Document;
    }
    return null;
  } catch (error) {
    console.error('Error fetching document:', error);
    throw error;
  }
};

/**
 * Update document metadata
 */
export const updateDocumentMetadata = async (
  documentId: string,
  updates: Partial<Document>
): Promise<void> => {
  try {
    const documentRef = doc(db, 'documents', documentId);
    await updateDoc(documentRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    });
    console.log('Document metadata updated:', documentId);
  } catch (error) {
    console.error('Error updating document metadata:', error);
    throw error;
  }
};

/**
 * Approve a document
 */
export const approveDocument = async (
  documentId: string,
  verifiedBy: string,
  verifiedByName: string
): Promise<void> => {
  try {
    const documentRef = doc(db, 'documents', documentId);
    await updateDoc(documentRef, {
      status: 'approved',
      verifiedBy,
      verifiedByName,
      verifiedAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    console.log('Document approved:', documentId);
  } catch (error) {
    console.error('Error approving document:', error);
    throw error;
  }
};

/**
 * Reject a document
 */
export const rejectDocument = async (
  documentId: string,
  verifiedBy: string,
  verifiedByName: string,
  reason?: string
): Promise<void> => {
  try {
    const documentRef = doc(db, 'documents', documentId);
    await updateDoc(documentRef, {
      status: 'rejected',
      verifiedBy,
      verifiedByName,
      verifiedAt: Timestamp.now(),
      description: reason ? `Rejected: ${reason}` : 'Rejected',
      updatedAt: Timestamp.now(),
    });
    console.log('Document rejected:', documentId);
  } catch (error) {
    console.error('Error rejecting document:', error);
    throw error;
  }
};

/**
 * Delete a document (removes from both Storage and Firestore)
 */
export const deleteDocument = async (documentId: string): Promise<void> => {
  try {
    // Get document metadata
    const document = await getDocument(documentId);
    if (!document) {
      throw new Error('Document not found');
    }

    // Extract storage path from fileUrl
    const storageUrl = new URL(document.fileUrl);
    const pathMatch = storageUrl.pathname.match(/\/o\/(.+)\?/);
    if (pathMatch) {
      const storagePath = decodeURIComponent(pathMatch[1]);
      
      // Delete file from Storage
      const storageRef = ref(storage, storagePath);
      await deleteObject(storageRef);
      console.log('File deleted from storage:', storagePath);
    }

    // Delete document record from Firestore
    const documentRef = doc(db, 'documents', documentId);
    await deleteDoc(documentRef);
    console.log('Document record deleted from Firestore:', documentId);
  } catch (error) {
    console.error('Error deleting document:', error);
    throw error;
  }
};

/**
 * Get document download URL
 */
export const getDocumentDownloadUrl = async (documentId: string): Promise<string> => {
  try {
    const document = await getDocument(documentId);
    if (!document) {
      throw new Error('Document not found');
    }
    return document.fileUrl;
  } catch (error) {
    console.error('Error getting document download URL:', error);
    throw error;
  }
};

// ============= DOCUMENT STATISTICS =============

/**
 * Get document statistics for a user
 */
export const getUserDocumentStats = async (
  userId: string,
  userType: 'student' | 'staff' | 'teacher'
): Promise<{
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  required: number;
  uploaded: number;
}> => {
  try {
    const documents = await getUserDocuments(userId, userType);
    const requiredTypes =
      userType === 'student' ? STUDENT_DOCUMENT_TYPES : STAFF_DOCUMENT_TYPES;

    const requiredCount = requiredTypes.filter(
      (dt) => dt.required && dt.applicableTo.includes(userType)
    ).length;

    return {
      total: documents.length,
      pending: documents.filter((d) => d.status === 'pending').length,
      approved: documents.filter((d) => d.status === 'approved').length,
      rejected: documents.filter((d) => d.status === 'rejected').length,
      required: requiredCount,
      uploaded: documents.length,
    };
  } catch (error) {
    console.error('Error calculating document stats:', error);
    throw error;
  }
};

/**
 * Get document statistics for a school
 */
export const getSchoolDocumentStats = async (
  schoolId: string
): Promise<{
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  byUserType: Record<string, number>;
}> => {
  try {
    const documents = await getSchoolDocuments(schoolId);

    const byUserType: Record<string, number> = {};
    documents.forEach((doc) => {
      byUserType[doc.userType] = (byUserType[doc.userType] || 0) + 1;
    });

    return {
      total: documents.length,
      pending: documents.filter((d) => d.status === 'pending').length,
      approved: documents.filter((d) => d.status === 'approved').length,
      rejected: documents.filter((d) => d.status === 'rejected').length,
      byUserType,
    };
  } catch (error) {
    console.error('Error calculating school document stats:', error);
    throw error;
  }
};

export default {
  uploadDocument,
  getUserDocuments,
  getSchoolDocuments,
  getDocument,
  updateDocumentMetadata,
  approveDocument,
  rejectDocument,
  deleteDocument,
  getDocumentDownloadUrl,
  getUserDocumentStats,
  getSchoolDocumentStats,
  STUDENT_DOCUMENT_TYPES,
  STAFF_DOCUMENT_TYPES,
  validateFile,
};
