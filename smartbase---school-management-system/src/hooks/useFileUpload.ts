import { useState } from 'react';
import { 
  ref, 
  uploadBytesResumable, 
  getDownloadURL,
  deleteObject,
  UploadTaskSnapshot 
} from 'firebase/storage';
import { storage } from '../config/firebase';
import { useToast } from '../components/ui/Toast';

interface UploadProgress {
  bytesTransferred: number;
  totalBytes: number;
  percentage: number;
}

interface UploadResult {
  url: string;
  path: string;
  name: string;
  size: number;
  contentType: string;
}

export const useFileUpload = () => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState<UploadProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  const uploadFile = async (
    file: File,
    path: string,
    onProgressUpdate?: (progress: UploadProgress) => void
  ): Promise<UploadResult> => {
    try {
      setUploading(true);
      setError(null);
      setProgress(null);

      // Validate file size (max 10MB)
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (file.size > maxSize) {
        throw new Error('File size exceeds 10MB limit');
      }

      // Create storage reference
      const fileName = `${Date.now()}_${file.name}`;
      const storageRef = ref(storage, `${path}/${fileName}`);

      // Upload file
      const uploadTask = uploadBytesResumable(storageRef, file);

      return new Promise((resolve, reject) => {
        uploadTask.on(
          'state_changed',
          (snapshot: UploadTaskSnapshot) => {
            const progressData = {
              bytesTransferred: snapshot.bytesTransferred,
              totalBytes: snapshot.totalBytes,
              percentage: Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100),
            };
            
            setProgress(progressData);
            
            if (onProgressUpdate) {
              onProgressUpdate(progressData);
            }
          },
          (uploadError) => {
            setUploading(false);
            setError(uploadError.message);
            toast.error(`Upload failed: ${uploadError.message}`);
            reject(uploadError);
          },
          async () => {
            // Upload completed successfully
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            
            const result: UploadResult = {
              url: downloadURL,
              path: uploadTask.snapshot.ref.fullPath,
              name: file.name,
              size: file.size,
              contentType: file.type,
            };

            setUploading(false);
            setProgress(null);
            toast.success('File uploaded successfully');
            resolve(result);
          }
        );
      });
    } catch (err: any) {
      setUploading(false);
      setError(err.message);
      toast.error(err.message || 'Upload failed');
      throw err;
    }
  };

  const uploadMultipleFiles = async (
    files: File[],
    path: string,
    onProgressUpdate?: (fileIndex: number, progress: UploadProgress) => void
  ): Promise<UploadResult[]> => {
    try {
      setUploading(true);
      setError(null);

      const uploadPromises = files.map((file, index) =>
        uploadFile(file, path, (progress) => {
          if (onProgressUpdate) {
            onProgressUpdate(index, progress);
          }
        })
      );

      const results = await Promise.all(uploadPromises);
      
      setUploading(false);
      toast.success(`${files.length} files uploaded successfully`);
      return results;
    } catch (err: any) {
      setUploading(false);
      setError(err.message);
      toast.error(err.message || 'Failed to upload files');
      throw err;
    }
  };

  const deleteFile = async (filePath: string): Promise<void> => {
    try {
      const fileRef = ref(storage, filePath);
      await deleteObject(fileRef);
      toast.success('File deleted successfully');
    } catch (err: any) {
      console.error('Error deleting file:', err);
      toast.error(err.message || 'Failed to delete file');
      throw err;
    }
  };

  const getFileUrl = async (filePath: string): Promise<string> => {
    try {
      const fileRef = ref(storage, filePath);
      const url = await getDownloadURL(fileRef);
      return url;
    } catch (err: any) {
      console.error('Error getting file URL:', err);
      toast.error(err.message || 'Failed to get file URL');
      throw err;
    }
  };

  return {
    uploading,
    progress,
    error,
    uploadFile,
    uploadMultipleFiles,
    deleteFile,
    getFileUrl,
  };
};

export default useFileUpload;
