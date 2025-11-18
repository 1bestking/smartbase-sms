export interface FeedPost {
  id: string;
  
  // Author Information
  authorId: string;
  authorName: string;
  authorRole: 'admin' | 'superAdmin' | 'teacher' | 'student';
  authorAvatar?: string;
  
  // School/Platform Context
  schoolId?: string; // null for platform-wide posts
  schoolName?: string;
  
  // Content
  title?: string;
  content: string;
  type: 'announcement' | 'event' | 'achievement' | 'news' | 'enrollment' | 'field_trip' | 'general' | 'celebration';
  
  // Media
  images?: string[];
  videos?: string[];
  documents?: { name: string; url: string }[];
  
  // Event Details (for event type posts)
  eventDate?: string;
  eventTime?: string;
  eventLocation?: string;
  eventRegistrationUrl?: string;
  
  // Engagement Metrics
  likes: string[]; // Array of user IDs who liked
  likesCount: number;
  comments: FeedComment[];
  commentsCount: number;
  shares: string[]; // Array of user IDs who shared
  sharesCount: number;
  views: number;
  
  // Visibility & Status
  visibility: 'public' | 'school_only' | 'platform' | 'grade_specific';
  targetGrades?: number[]; // For grade-specific posts
  isPinned: boolean;
  isFeatured: boolean;
  status: 'draft' | 'published' | 'archived';
  
  // Metadata
  tags?: string[];
  category?: string;
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export interface FeedComment {
  id: string;
  postId: string;
  
  // Author
  authorId: string;
  authorName: string;
  authorRole: string;
  authorAvatar?: string;
  
  // Content
  content: string;
  
  // Engagement
  likes: string[]; // Array of user IDs who liked
  likesCount: number;
  
  // Nested Comments (Replies)
  replies?: FeedComment[];
  parentCommentId?: string;
  
  // Moderation
  isApproved: boolean;
  isFlagged: boolean;
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
}

export interface Story {
  id: string;
  
  // Author
  authorId: string;
  authorName: string;
  authorRole: 'admin' | 'superAdmin';
  authorAvatar?: string;
  
  // School Context
  schoolId?: string; // null for platform-wide stories
  schoolName?: string;
  
  // Content
  mediaType: 'image' | 'video';
  mediaUrl: string;
  caption?: string;
  backgroundColor?: string; // For text-only stories
  
  // Engagement
  views: string[]; // Array of user IDs who viewed
  viewsCount: number;
  
  // Duration & Expiry
  duration: number; // seconds (default 5 for images, video length for videos)
  expiresAt: string; // 24 hours from creation
  
  // Status
  isActive: boolean;
  
  // Timestamps
  createdAt: string;
}

export interface StoryGroup {
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  stories: Story[];
  hasUnviewed: boolean; // Has stories the current user hasn't seen
  latestStoryTime: string;
}

export interface FeedInteraction {
  id: string;
  userId: string;
  postId?: string;
  commentId?: string;
  storyId?: string;
  type: 'like' | 'comment' | 'share' | 'view';
  timestamp: string;
}

export interface CreatePostInput {
  title?: string;
  content: string;
  type: FeedPost['type'];
  images?: File[];
  videos?: File[];
  documents?: File[];
  eventDate?: string;
  eventTime?: string;
  eventLocation?: string;
  eventRegistrationUrl?: string;
  visibility: FeedPost['visibility'];
  targetGrades?: number[];
  tags?: string[];
  category?: string;
  isPinned?: boolean;
  isFeatured?: boolean;
}

export interface CreateCommentInput {
  postId: string;
  content: string;
  parentCommentId?: string;
}

export interface CreateStoryInput {
  mediaType: 'image' | 'video';
  mediaFile: File;
  caption?: string;
  backgroundColor?: string;
  duration?: number;
}

export interface FeedFilters {
  type?: FeedPost['type'][];
  visibility?: FeedPost['visibility'][];
  schoolId?: string;
  authorRole?: string[];
  dateFrom?: string;
  dateTo?: string;
  tags?: string[];
  searchQuery?: string;
}
