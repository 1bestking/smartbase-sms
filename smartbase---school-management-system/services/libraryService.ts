import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  Timestamp,
  increment,
  arrayUnion,
  arrayRemove,
  onSnapshot,
  Unsubscribe
} from 'firebase/firestore';
import { 
  ref, 
  uploadBytesResumable, 
  getDownloadURL, 
  deleteObject 
} from 'firebase/storage';
import { db, storage } from '../config/firebase';
import { EnhancedResource, ResourceCategory, ResourceType, ResourceStatus } from '../types';

const RESOURCES_COLLECTION = 'libraryResources';
const FAVORITES_COLLECTION = 'libraryFavorites';
const DOWNLOADS_COLLECTION = 'libraryDownloads';

/**
 * Upload a file to Firebase Storage
 */
export const uploadLibraryFile = async (
  file: File,
  onProgress?: (progress: number) => void
): Promise<string> => {
  const timestamp = Date.now();
  const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filePath = `library/${timestamp}_${sanitizedFileName}`;
  const storageRef = ref(storage, filePath);
  
  const uploadTask = uploadBytesResumable(storageRef, file);

  return new Promise((resolve, reject) => {
    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        if (onProgress) {
          onProgress(progress);
        }
      },
      (error) => {
        console.error('Error uploading file:', error);
        reject(error);
      },
      async () => {
        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
        resolve(downloadURL);
      }
    );
  });
};

/**
 * Delete a file from Firebase Storage
 */
export const deleteLibraryFile = async (fileUrl: string): Promise<void> => {
  try {
    const fileRef = ref(storage, fileUrl);
    await deleteObject(fileRef);
  } catch (error) {
    console.error('Error deleting file:', error);
    throw error;
  }
};

/**
 * Get resource type from file
 */
export const getResourceType = (file: File): ResourceType => {
  if (file.type.startsWith('image/')) return 'image';
  if (file.type.startsWith('video/')) return 'video';
  if (file.type.startsWith('audio/')) return 'audio';
  if (file.type.includes('presentation') || file.type.includes('powerpoint')) return 'presentation';
  if (file.type.includes('spreadsheet') || file.type.includes('excel')) return 'spreadsheet';
  if (file.type.includes('pdf') || file.type.includes('word') || file.type.includes('document')) return 'document';
  return 'file';
};

/**
 * Create a new library resource
 */
export const createLibraryResource = async (
  resourceData: Omit<EnhancedResource, 'id' | 'uploadedAt' | 'downloadCount' | 'viewCount' | 'rating'>
): Promise<string> => {
  try {
    // Filter out undefined values (Firestore doesn't accept undefined)
    const cleanData = Object.entries(resourceData).reduce((acc, [key, value]) => {
      if (value !== undefined) {
        acc[key] = value;
      }
      return acc;
    }, {} as any);

    const resourceRef = await addDoc(collection(db, RESOURCES_COLLECTION), {
      ...cleanData,
      uploadedAt: Timestamp.now(),
      downloadCount: 0,
      viewCount: 0,
      rating: {
        average: 0,
        count: 0,
        distribution: {}
      },
      viewerRoles: cleanData.viewerRoles || ['teacher', 'student'], // Default: visible to both teachers and students
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
    
    return resourceRef.id;
  } catch (error) {
    console.error('Error creating library resource:', error);
    throw error;
  }
};

/**
 * Get all library resources (with optional filters)
 */
export const getLibraryResources = async (filters?: {
  status?: ResourceStatus;
  category?: ResourceCategory;
  subject?: string;
  grade?: number;
  uploadedById?: string;
  isPublic?: boolean;
}): Promise<EnhancedResource[]> => {
  try {
    const resourcesRef = collection(db, RESOURCES_COLLECTION);
    let q = query(resourcesRef, orderBy('uploadedAt', 'desc'));
    
    if (filters?.status) {
      q = query(resourcesRef, where('status', '==', filters.status), orderBy('uploadedAt', 'desc'));
    }
    if (filters?.category) {
      q = query(resourcesRef, where('category', '==', filters.category), orderBy('uploadedAt', 'desc'));
    }
    if (filters?.subject) {
      q = query(resourcesRef, where('subject', '==', filters.subject), orderBy('uploadedAt', 'desc'));
    }
    if (filters?.grade !== undefined) {
      q = query(resourcesRef, where('grade', '==', filters.grade), orderBy('uploadedAt', 'desc'));
    }
    if (filters?.uploadedById) {
      q = query(resourcesRef, where('uploadedById', '==', filters.uploadedById), orderBy('uploadedAt', 'desc'));
    }
    if (filters?.isPublic !== undefined) {
      q = query(resourcesRef, where('isPublic', '==', filters.isPublic), orderBy('uploadedAt', 'desc'));
    }

    const snapshot = await getDocs(q);
    const resources: EnhancedResource[] = [];
    
    snapshot.forEach((doc) => {
      const data = doc.data();
      resources.push({
        id: doc.id,
        ...data,
        uploadedAt: data.uploadedAt?.toDate().toISOString() || new Date().toISOString(),
        approvedAt: data.approvedAt?.toDate().toISOString(),
      } as EnhancedResource);
    });
    
    return resources;
  } catch (error) {
    console.error('Error getting library resources:', error);
    throw error;
  }
};

/**
 * Get a single library resource by ID
 */
export const getLibraryResource = async (resourceId: string): Promise<EnhancedResource | null> => {
  try {
    const resourceRef = doc(db, RESOURCES_COLLECTION, resourceId);
    const resourceDoc = await getDoc(resourceRef);
    
    if (!resourceDoc.exists()) {
      return null;
    }
    
    const data = resourceDoc.data();
    return {
      id: resourceDoc.id,
      ...data,
      uploadedAt: data.uploadedAt?.toDate().toISOString() || new Date().toISOString(),
      approvedAt: data.approvedAt?.toDate().toISOString(),
    } as EnhancedResource;
  } catch (error) {
    console.error('Error getting library resource:', error);
    throw error;
  }
};

/**
 * Update a library resource
 */
export const updateLibraryResource = async (
  resourceId: string,
  updates: Partial<EnhancedResource>
): Promise<void> => {
  try {
    const resourceRef = doc(db, RESOURCES_COLLECTION, resourceId);
    await updateDoc(resourceRef, {
      ...updates,
      updatedAt: Timestamp.now()
    });
  } catch (error) {
    console.error('Error updating library resource:', error);
    throw error;
  }
};

/**
 * Delete a library resource
 */
export const deleteLibraryResource = async (resourceId: string): Promise<void> => {
  try {
    // Get the resource first to delete its file if it exists
    const resource = await getLibraryResource(resourceId);
    
    if (resource && resource.type !== 'link' && resource.url) {
      // Delete the file from storage
      try {
        await deleteLibraryFile(resource.url);
      } catch (error) {
        console.warn('Could not delete file from storage:', error);
      }
    }
    
    // Delete the resource document
    const resourceRef = doc(db, RESOURCES_COLLECTION, resourceId);
    await deleteDoc(resourceRef);
  } catch (error) {
    console.error('Error deleting library resource:', error);
    throw error;
  }
};

/**
 * Toggle resource visibility (isPublic)
 */
export const toggleResourceVisibility = async (
  resourceId: string,
  isPublic: boolean
): Promise<void> => {
  try {
    const resourceRef = doc(db, RESOURCES_COLLECTION, resourceId);
    await updateDoc(resourceRef, {
      isPublic,
      updatedAt: Timestamp.now()
    });
  } catch (error) {
    console.error('Error toggling resource visibility:', error);
    throw error;
  }
};

/**
 * Approve a resource
 */
export const approveResource = async (
  resourceId: string,
  approvedBy: string
): Promise<void> => {
  try {
    const resourceRef = doc(db, RESOURCES_COLLECTION, resourceId);
    await updateDoc(resourceRef, {
      status: 'approved',
      approvedBy,
      approvedAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
  } catch (error) {
    console.error('Error approving resource:', error);
    throw error;
  }
};

/**
 * Reject a resource
 */
export const rejectResource = async (resourceId: string): Promise<void> => {
  try {
    const resourceRef = doc(db, RESOURCES_COLLECTION, resourceId);
    await updateDoc(resourceRef, {
      status: 'rejected',
      updatedAt: Timestamp.now()
    });
  } catch (error) {
    console.error('Error rejecting resource:', error);
    throw error;
  }
};

/**
 * Increment view count
 */
export const incrementViewCount = async (resourceId: string): Promise<void> => {
  try {
    const resourceRef = doc(db, RESOURCES_COLLECTION, resourceId);
    await updateDoc(resourceRef, {
      viewCount: increment(1)
    });
  } catch (error) {
    console.error('Error incrementing view count:', error);
    throw error;
  }
};

/**
 * Increment download count and track download
 */
export const trackDownload = async (
  resourceId: string,
  userId: string
): Promise<void> => {
  try {
    // Increment download count
    const resourceRef = doc(db, RESOURCES_COLLECTION, resourceId);
    await updateDoc(resourceRef, {
      downloadCount: increment(1)
    });
    
    // Track download in separate collection
    await addDoc(collection(db, DOWNLOADS_COLLECTION), {
      resourceId,
      userId,
      downloadedAt: Timestamp.now()
    });
  } catch (error) {
    console.error('Error tracking download:', error);
    throw error;
  }
};

/**
 * Toggle favorite for a user
 */
export const toggleFavorite = async (
  resourceId: string,
  userId: string
): Promise<boolean> => {
  try {
    const favoritesRef = collection(db, FAVORITES_COLLECTION);
    const q = query(
      favoritesRef,
      where('resourceId', '==', resourceId),
      where('userId', '==', userId)
    );
    
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      // Add favorite
      await addDoc(favoritesRef, {
        resourceId,
        userId,
        createdAt: Timestamp.now()
      });
      return true;
    } else {
      // Remove favorite
      const favoriteDoc = snapshot.docs[0];
      await deleteDoc(doc(db, FAVORITES_COLLECTION, favoriteDoc.id));
      return false;
    }
  } catch (error) {
    console.error('Error toggling favorite:', error);
    throw error;
  }
};

/**
 * Get user favorites
 */
export const getUserFavorites = async (userId: string): Promise<string[]> => {
  try {
    const favoritesRef = collection(db, FAVORITES_COLLECTION);
    const q = query(favoritesRef, where('userId', '==', userId));
    const snapshot = await getDocs(q);
    
    const favoriteIds: string[] = [];
    snapshot.forEach((doc) => {
      favoriteIds.push(doc.data().resourceId);
    });
    
    return favoriteIds;
  } catch (error) {
    console.error('Error getting user favorites:', error);
    throw error;
  }
};

/**
 * Check if resource is favorited by user
 */
export const isResourceFavorited = async (
  resourceId: string,
  userId: string
): Promise<boolean> => {
  try {
    const favoritesRef = collection(db, FAVORITES_COLLECTION);
    const q = query(
      favoritesRef,
      where('resourceId', '==', resourceId),
      where('userId', '==', userId)
    );
    
    const snapshot = await getDocs(q);
    return !snapshot.empty;
  } catch (error) {
    console.error('Error checking if resource is favorited:', error);
    return false;
  }
};

/**
 * Get library analytics
 */
export const getLibraryAnalytics = async (): Promise<{
  totalResources: number;
  totalDownloads: number;
  totalViews: number;
  byCategory: Record<string, number>;
  bySubject: Record<string, number>;
  byGrade: Record<number, number>;
  topDownloaded: EnhancedResource[];
  topViewed: EnhancedResource[];
}> => {
  try {
    const resources = await getLibraryResources({ status: 'approved' });
    
    const analytics = {
      totalResources: resources.length,
      totalDownloads: resources.reduce((sum, r) => sum + r.downloadCount, 0),
      totalViews: resources.reduce((sum, r) => sum + r.viewCount, 0),
      byCategory: {} as Record<string, number>,
      bySubject: {} as Record<string, number>,
      byGrade: {} as Record<number, number>,
      topDownloaded: resources
        .sort((a, b) => b.downloadCount - a.downloadCount)
        .slice(0, 5),
      topViewed: resources
        .sort((a, b) => b.viewCount - a.viewCount)
        .slice(0, 5),
    };
    
    resources.forEach((resource) => {
      // Count by category
      analytics.byCategory[resource.category] = (analytics.byCategory[resource.category] || 0) + 1;
      
      // Count by subject
      analytics.bySubject[resource.subject] = (analytics.bySubject[resource.subject] || 0) + 1;
      
      // Count by grade
      if (resource.grade) {
        analytics.byGrade[resource.grade] = (analytics.byGrade[resource.grade] || 0) + 1;
      }
    });
    
    return analytics;
  } catch (error) {
    console.error('Error getting library analytics:', error);
    throw error;
  }
};

/**
 * Subscribe to library resources in real-time
 * Returns an unsubscribe function to clean up the listener
 */
export const subscribeToLibraryResources = (
  callback: (resources: EnhancedResource[]) => void,
  filters?: {
    status?: ResourceStatus;
    category?: ResourceCategory;
    subject?: string;
    grade?: number;
    uploadedById?: string;
    isPublic?: boolean;
    userRole?: string; // Filter by user role (teacher, student)
  }
): Unsubscribe => {
  try {
    const resourcesRef = collection(db, RESOURCES_COLLECTION);
    const constraints: any[] = [];
    
    // Apply filters
    if (filters?.status) {
      constraints.push(where('status', '==', filters.status));
    }
    if (filters?.category) {
      constraints.push(where('category', '==', filters.category));
    }
    if (filters?.subject) {
      constraints.push(where('subject', '==', filters.subject));
    }
    if (filters?.grade !== undefined) {
      constraints.push(where('grade', '==', filters.grade));
    }
    if (filters?.uploadedById) {
      constraints.push(where('uploadedById', '==', filters.uploadedById));
    }
    if (filters?.isPublic !== undefined) {
      constraints.push(where('isPublic', '==', filters.isPublic));
    }
    
    // Always order by uploadedAt
    constraints.push(orderBy('uploadedAt', 'desc'));
    
    const q = query(resourcesRef, ...constraints);

    // Set up real-time listener
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const resources: EnhancedResource[] = [];
      
      console.log('📚 Library subscription triggered. Filter userRole:', filters?.userRole);
      console.log('📚 Total documents from Firestore:', snapshot.size);
      
      snapshot.forEach((doc) => {
        const data = doc.data();
        const resource = {
          id: doc.id,
          ...data,
          uploadedAt: data.uploadedAt?.toDate().toISOString() || new Date().toISOString(),
          approvedAt: data.approvedAt?.toDate().toISOString(),
          viewerRoles: data.viewerRoles || ['teacher', 'student'], // Default if not set
        } as EnhancedResource;
        
        console.log(`📚 Resource "${resource.title}" - viewerRoles:`, resource.viewerRoles);
        
        // Filter by user role if specified
        if (filters?.userRole) {
          const shouldInclude = resource.viewerRoles.includes(filters.userRole as any);
          console.log(`   ✅ User role "${filters.userRole}" check:`, shouldInclude);
          if (shouldInclude) {
            resources.push(resource);
          }
        } else {
          console.log('   ℹ️ No role filter, including resource');
          resources.push(resource);
        }
      });
      
      console.log('📚 Final filtered resources count:', resources.length);
      callback(resources);
    }, (error) => {
      console.error('Error in library resources subscription:', error);
    });

    return unsubscribe;
  } catch (error) {
    console.error('Error setting up library resources subscription:', error);
    // Return a no-op unsubscribe function in case of error
    return () => {};
  }
};
