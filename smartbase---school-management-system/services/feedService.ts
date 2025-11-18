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
  limit,
  startAfter,
  Timestamp,
  arrayUnion,
  arrayRemove,
  increment,
  onSnapshot,
  QueryDocumentSnapshot
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '../src/config/firebase';
import { 
  FeedPost, 
  FeedComment, 
  Story, 
  StoryGroup,
  CreatePostInput, 
  CreateCommentInput, 
  CreateStoryInput,
  FeedFilters 
} from '../types/feed';

// ==================== POSTS ====================

/**
 * Fetch feed posts with optional filters and pagination
 */
export async function fetchFeedPosts(
  filters?: FeedFilters,
  pageSize: number = 20,
  lastDoc?: QueryDocumentSnapshot
): Promise<{ posts: FeedPost[]; lastDoc: QueryDocumentSnapshot | null }> {
  try {
    let q = query(
      collection(db, 'feed_posts'),
      where('status', '==', 'published'),
      orderBy('publishedAt', 'desc')
    );

    // Apply filters
    if (filters?.schoolId) {
      q = query(q, where('schoolId', '==', filters.schoolId));
    }
    if (filters?.type && filters.type.length > 0) {
      q = query(q, where('type', 'in', filters.type));
    }
    if (filters?.visibility && filters.visibility.length > 0) {
      q = query(q, where('visibility', 'in', filters.visibility));
    }

    // Pagination
    if (lastDoc) {
      q = query(q, startAfter(lastDoc));
    }
    q = query(q, limit(pageSize));

    const snapshot = await getDocs(q);
    const posts = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      updatedAt: doc.data().updatedAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      publishedAt: doc.data().publishedAt?.toDate?.()?.toISOString() || new Date().toISOString(),
    })) as FeedPost[];

    const lastVisible = snapshot.docs[snapshot.docs.length - 1] || null;

    return { posts, lastDoc: lastVisible };
  } catch (error) {
    console.error('Error fetching feed posts:', error);
    throw error;
  }
}

/**
 * Fetch a single post by ID
 */
export async function fetchPostById(postId: string): Promise<FeedPost | null> {
  try {
    const postDoc = await getDoc(doc(db, 'feed_posts', postId));
    if (!postDoc.exists()) return null;

    const data = postDoc.data();
    return {
      id: postDoc.id,
      ...data,
      createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      updatedAt: data.updatedAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      publishedAt: data.publishedAt?.toDate?.()?.toISOString() || new Date().toISOString(),
    } as FeedPost;
  } catch (error) {
    console.error('Error fetching post:', error);
    throw error;
  }
}

/**
 * Create a new feed post
 */
export async function createFeedPost(
  input: CreatePostInput,
  authorId: string,
  authorName: string,
  authorRole: string,
  authorAvatar?: string,
  schoolId?: string,
  schoolName?: string
): Promise<string> {
  try {
    // Upload media files first
    const imageUrls = await uploadMediaFiles(input.images || [], 'posts/images');
    const videoUrls = await uploadMediaFiles(input.videos || [], 'posts/videos');
    const documentUrls = await uploadDocumentFiles(input.documents || [], 'posts/documents');

    const now = Timestamp.now();
    const postData = {
      authorId,
      authorName,
      authorRole,
      authorAvatar: authorAvatar || null,
      schoolId: schoolId || null,
      schoolName: schoolName || null,
      title: input.title || null,
      content: input.content,
      type: input.type,
      images: imageUrls,
      videos: videoUrls,
      documents: documentUrls,
      eventDate: input.eventDate || null,
      eventTime: input.eventTime || null,
      eventLocation: input.eventLocation || null,
      eventRegistrationUrl: input.eventRegistrationUrl || null,
      likes: [],
      likesCount: 0,
      comments: [],
      commentsCount: 0,
      shares: [],
      sharesCount: 0,
      views: 0,
      visibility: input.visibility,
      targetGrades: input.targetGrades || null,
      isPinned: input.isPinned || false,
      isFeatured: input.isFeatured || false,
      status: 'published',
      tags: input.tags || [],
      category: input.category || null,
      createdAt: now,
      updatedAt: now,
      publishedAt: now,
    };

    const docRef = await addDoc(collection(db, 'feed_posts'), postData);
    return docRef.id;
  } catch (error) {
    console.error('Error creating post:', error);
    throw error;
  }
}

/**
 * Update an existing post
 */
export async function updateFeedPost(postId: string, updates: Partial<FeedPost>): Promise<void> {
  try {
    const postRef = doc(db, 'feed_posts', postId);
    await updateDoc(postRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating post:', error);
    throw error;
  }
}

/**
 * Delete a post
 */
export async function deleteFeedPost(postId: string): Promise<void> {
  try {
    // Delete post media from storage first
    const post = await fetchPostById(postId);
    if (post) {
      await deleteMediaUrls(post.images || []);
      await deleteMediaUrls(post.videos || []);
    }

    await deleteDoc(doc(db, 'feed_posts', postId));
  } catch (error) {
    console.error('Error deleting post:', error);
    throw error;
  }
}

// ==================== LIKES ====================

/**
 * Toggle like on a post
 */
export async function togglePostLike(postId: string, userId: string): Promise<boolean> {
  try {
    const postRef = doc(db, 'feed_posts', postId);
    const postSnap = await getDoc(postRef);
    
    if (!postSnap.exists()) throw new Error('Post not found');
    
    const likes = postSnap.data().likes || [];
    const isLiked = likes.includes(userId);

    if (isLiked) {
      // Unlike
      await updateDoc(postRef, {
        likes: arrayRemove(userId),
        likesCount: increment(-1),
      });
      return false;
    } else {
      // Like
      await updateDoc(postRef, {
        likes: arrayUnion(userId),
        likesCount: increment(1),
      });
      return true;
    }
  } catch (error) {
    console.error('Error toggling like:', error);
    throw error;
  }
}

/**
 * Toggle like on a comment
 */
export async function toggleCommentLike(commentId: string, userId: string): Promise<boolean> {
  try {
    const commentRef = doc(db, 'feed_comments', commentId);
    const commentSnap = await getDoc(commentRef);
    
    if (!commentSnap.exists()) throw new Error('Comment not found');
    
    const likes = commentSnap.data().likes || [];
    const isLiked = likes.includes(userId);

    if (isLiked) {
      await updateDoc(commentRef, {
        likes: arrayRemove(userId),
        likesCount: increment(-1),
      });
      return false;
    } else {
      await updateDoc(commentRef, {
        likes: arrayUnion(userId),
        likesCount: increment(1),
      });
      return true;
    }
  } catch (error) {
    console.error('Error toggling comment like:', error);
    throw error;
  }
}

// ==================== COMMENTS ====================

/**
 * Fetch comments for a post
 */
export async function fetchPostComments(postId: string): Promise<FeedComment[]> {
  try {
    const q = query(
      collection(db, 'feed_comments'),
      where('postId', '==', postId),
      where('isApproved', '==', true),
      orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(q);
    const comments = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      updatedAt: doc.data().updatedAt?.toDate?.()?.toISOString() || new Date().toISOString(),
    })) as FeedComment[];

    return comments;
  } catch (error) {
    console.error('Error fetching comments:', error);
    throw error;
  }
}

/**
 * Create a comment on a post
 */
export async function createComment(
  input: CreateCommentInput,
  authorId: string,
  authorName: string,
  authorRole: string,
  authorAvatar?: string
): Promise<string> {
  try {
    const now = Timestamp.now();
    const commentData = {
      postId: input.postId,
      authorId,
      authorName,
      authorRole,
      authorAvatar: authorAvatar || null,
      content: input.content,
      likes: [],
      likesCount: 0,
      replies: [],
      parentCommentId: input.parentCommentId || null,
      isApproved: true, // Auto-approve for now
      isFlagged: false,
      createdAt: now,
      updatedAt: now,
    };

    const commentRef = await addDoc(collection(db, 'feed_comments'), commentData);

    // Update post comment count
    const postRef = doc(db, 'feed_posts', input.postId);
    await updateDoc(postRef, {
      commentsCount: increment(1),
    });

    return commentRef.id;
  } catch (error) {
    console.error('Error creating comment:', error);
    throw error;
  }
}

/**
 * Delete a comment
 */
export async function deleteComment(commentId: string, postId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'feed_comments', commentId));

    // Update post comment count
    const postRef = doc(db, 'feed_posts', postId);
    await updateDoc(postRef, {
      commentsCount: increment(-1),
    });
  } catch (error) {
    console.error('Error deleting comment:', error);
    throw error;
  }
}

// ==================== SHARES ====================

/**
 * Share a post
 */
export async function sharePost(postId: string, userId: string): Promise<void> {
  try {
    const postRef = doc(db, 'feed_posts', postId);
    await updateDoc(postRef, {
      shares: arrayUnion(userId),
      sharesCount: increment(1),
    });
  } catch (error) {
    console.error('Error sharing post:', error);
    throw error;
  }
}

// ==================== STORIES ====================

/**
 * Fetch active stories grouped by author
 */
export async function fetchActiveStories(currentUserId: string): Promise<StoryGroup[]> {
  try {
    const now = new Date();
    const q = query(
      collection(db, 'stories'),
      where('isActive', '==', true),
      where('expiresAt', '>', Timestamp.fromDate(now)),
      orderBy('expiresAt', 'desc'),
      orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(q);
    const stories = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      expiresAt: doc.data().expiresAt?.toDate?.()?.toISOString() || new Date().toISOString(),
    })) as Story[];

    // Group stories by author
    const groupedMap = new Map<string, StoryGroup>();
    
    stories.forEach(story => {
      const existing = groupedMap.get(story.authorId);
      const hasUnviewed = !story.views.includes(currentUserId);
      
      if (existing) {
        existing.stories.push(story);
        if (hasUnviewed) existing.hasUnviewed = true;
      } else {
        groupedMap.set(story.authorId, {
          authorId: story.authorId,
          authorName: story.authorName,
          authorAvatar: story.authorAvatar,
          stories: [story],
          hasUnviewed,
          latestStoryTime: story.createdAt,
        });
      }
    });

    return Array.from(groupedMap.values()).sort((a, b) => 
      new Date(b.latestStoryTime).getTime() - new Date(a.latestStoryTime).getTime()
    );
  } catch (error) {
    console.error('Error fetching stories:', error);
    throw error;
  }
}

/**
 * Create a new story
 */
export async function createStory(
  input: CreateStoryInput,
  authorId: string,
  authorName: string,
  authorRole: 'admin' | 'superAdmin',
  authorAvatar?: string,
  schoolId?: string,
  schoolName?: string
): Promise<string> {
  try {
    // Upload media file
    const mediaUrl = await uploadSingleMedia(input.mediaFile, 'stories');

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 hours

    const storyData = {
      userId: authorId, // Match Firestore rules field name
      authorId, // Keep for backwards compatibility
      authorName,
      authorRole,
      authorAvatar: authorAvatar || null,
      schoolId: schoolId || null,
      schoolName: schoolName || null,
      mediaType: input.mediaType,
      mediaUrl,
      caption: input.caption || null,
      backgroundColor: input.backgroundColor || null,
      views: [],
      viewsCount: 0,
      duration: input.duration || (input.mediaType === 'image' ? 5 : 15),
      expiresAt: Timestamp.fromDate(expiresAt),
      isActive: true,
      createdAt: Timestamp.fromDate(now),
    };

    const storyRef = await addDoc(collection(db, 'stories'), storyData);
    return storyRef.id;
  } catch (error) {
    console.error('Error creating story:', error);
    throw error;
  }
}

/**
 * Mark story as viewed
 */
export async function markStoryAsViewed(storyId: string, userId: string): Promise<void> {
  try {
    const storyRef = doc(db, 'stories', storyId);
    await updateDoc(storyRef, {
      views: arrayUnion(userId),
      viewsCount: increment(1),
    });
  } catch (error) {
    console.error('Error marking story as viewed:', error);
    throw error;
  }
}

/**
 * Delete a story
 */
export async function deleteStory(storyId: string): Promise<void> {
  try {
    const story = await getDoc(doc(db, 'stories', storyId));
    if (story.exists() && story.data().mediaUrl) {
      await deleteMediaUrl(story.data().mediaUrl);
    }
    
    await deleteDoc(doc(db, 'stories', storyId));
  } catch (error) {
    console.error('Error deleting story:', error);
    throw error;
  }
}

// ==================== REAL-TIME LISTENERS ====================

/**
 * Listen to real-time post updates
 */
export function subscribeToPosts(
  callback: (posts: FeedPost[]) => void,
  filters?: FeedFilters
) {
  let q = query(
    collection(db, 'feed_posts'),
    where('status', '==', 'published'),
    orderBy('publishedAt', 'desc'),
    limit(20)
  );

  if (filters?.schoolId) {
    q = query(q, where('schoolId', '==', filters.schoolId));
  }

  return onSnapshot(q, (snapshot) => {
    const posts = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      updatedAt: doc.data().updatedAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      publishedAt: doc.data().publishedAt?.toDate?.()?.toISOString() || new Date().toISOString(),
    })) as FeedPost[];
    
    callback(posts);
  });
}

// ==================== HELPER FUNCTIONS ====================

async function uploadMediaFiles(files: File[], path: string): Promise<string[]> {
  const urls: string[] = [];
  for (const file of files) {
    const url = await uploadSingleMedia(file, path);
    urls.push(url);
  }
  return urls;
}

async function uploadDocumentFiles(files: File[], path: string): Promise<{ name: string; url: string }[]> {
  const docs: { name: string; url: string }[] = [];
  for (const file of files) {
    const url = await uploadSingleMedia(file, path);
    docs.push({ name: file.name, url });
  }
  return docs;
}

async function uploadSingleMedia(file: File, path: string): Promise<string> {
  const timestamp = Date.now();
  const filename = `${timestamp}_${file.name}`;
  const storageRef = ref(storage, `${path}/${filename}`);
  
  await uploadBytes(storageRef, file);
  const downloadUrl = await getDownloadURL(storageRef);
  return downloadUrl;
}

async function deleteMediaUrl(url: string): Promise<void> {
  try {
    const storageRef = ref(storage, url);
    await deleteObject(storageRef);
  } catch (error) {
    console.warn('Could not delete media file:', error);
  }
}

async function deleteMediaUrls(urls: string[]): Promise<void> {
  for (const url of urls) {
    await deleteMediaUrl(url);
  }
}
