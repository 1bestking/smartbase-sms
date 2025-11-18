import { getStorage, ref, getDownloadURL, getBlob } from 'firebase/storage';

/**
 * Download a file from Firebase Storage or any URL
 * This function handles both Firebase Storage URLs and external URLs
 * 
 * @param fileUrl - The Firebase Storage URL or external URL
 * @param fileName - The desired filename for the download
 * @returns Promise<void>
 */
export async function downloadFile(fileUrl: string, fileName: string): Promise<void> {
  try {
    // Check if it's a Firebase Storage URL
    const isFirebaseStorage = fileUrl.includes('firebasestorage.googleapis.com') || 
                              fileUrl.includes('firebase');
    
    if (isFirebaseStorage) {
      // For Firebase Storage, use getBlob for better cross-origin handling
      await downloadFromFirebaseStorage(fileUrl, fileName);
    } else {
      // For external URLs, use fetch
      await downloadFromExternalURL(fileUrl, fileName);
    }
  } catch (error) {
    console.error('Error downloading file:', error);
    // Fallback: try direct download
    fallbackDownload(fileUrl, fileName);
  }
}

/**
 * Download from Firebase Storage using getBlob
 */
async function downloadFromFirebaseStorage(fileUrl: string, fileName: string): Promise<void> {
  try {
    const storage = getStorage();
    
    // Extract the storage path from the URL
    const url = new URL(fileUrl);
    const pathMatch = url.pathname.match(/\/o\/(.+?)(\?|$)/);
    
    if (pathMatch) {
      const storagePath = decodeURIComponent(pathMatch[1]);
      const fileRef = ref(storage, storagePath);
      
      // Get the blob directly from Firebase Storage
      const blob = await getBlob(fileRef);
      
      // Create a download link
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up the blob URL
      setTimeout(() => URL.revokeObjectURL(blobUrl), 100);
      
      console.log('✅ File downloaded successfully from Firebase Storage');
    } else {
      // If we can't extract the path, try fetching directly
      await downloadFromExternalURL(fileUrl, fileName);
    }
  } catch (error) {
    console.error('Error downloading from Firebase Storage:', error);
    // Fallback to external URL method
    await downloadFromExternalURL(fileUrl, fileName);
  }
}

/**
 * Download from external URL using fetch
 */
async function downloadFromExternalURL(fileUrl: string, fileName: string): Promise<void> {
  try {
    const response = await fetch(fileUrl, {
      mode: 'cors',
      credentials: 'omit'
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up the blob URL
    setTimeout(() => URL.revokeObjectURL(blobUrl), 100);
    
    console.log('✅ File downloaded successfully from external URL');
  } catch (error) {
    console.error('Error downloading from external URL:', error);
    throw error;
  }
}

/**
 * Fallback: Use simple anchor tag download (may open in new tab for cross-origin)
 */
function fallbackDownload(fileUrl: string, fileName: string): void {
  console.warn('⚠️ Using fallback download method');
  const link = document.createElement('a');
  link.href = fileUrl;
  link.download = fileName;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * View a file in a new tab
 */
export function viewFile(fileUrl: string): void {
  window.open(fileUrl, '_blank', 'noopener,noreferrer');
}

/**
 * Check if a file can be downloaded (vs view-only)
 */
export function canDownloadFile(allowDownload: boolean): boolean {
  return allowDownload === true;
}

/**
 * Get file extension from filename
 */
export function getFileExtension(fileName: string): string {
  const parts = fileName.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
}

/**
 * Get file type display name
 */
export function getFileTypeDisplay(fileName: string): string {
  const ext = getFileExtension(fileName);
  
  const typeMap: Record<string, string> = {
    pdf: 'PDF Document',
    doc: 'Word Document',
    docx: 'Word Document',
    xls: 'Excel Spreadsheet',
    xlsx: 'Excel Spreadsheet',
    ppt: 'PowerPoint Presentation',
    pptx: 'PowerPoint Presentation',
    txt: 'Text File',
    csv: 'CSV File',
    zip: 'ZIP Archive',
    png: 'PNG Image',
    jpg: 'JPEG Image',
    jpeg: 'JPEG Image',
    gif: 'GIF Image',
    svg: 'SVG Image'
  };
  
  return typeMap[ext] || ext.toUpperCase() + ' File';
}
