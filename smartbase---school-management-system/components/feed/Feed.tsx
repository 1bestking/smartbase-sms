import React, { useState, useEffect, useCallback, useRef } from 'react';
import { PlusCircleIcon, SparklesIcon } from '@heroicons/react/24/outline';
import { User } from '../../types';
import { FeedPost, StoryGroup, CreatePostInput, CreateStoryInput } from '../../types/feed';
import {
  fetchFeedPosts,
  fetchActiveStories,
  createFeedPost,
  createStory,
  togglePostLike,
  createComment,
  sharePost,
  deleteFeedPost,
  markStoryAsViewed,
} from '../../services/feedService';
import PostComposer from './PostComposer';
import PostCard from './PostCard';
import StoriesBar from './StoriesBar';
import StoryCreator from './StoryCreator';
import StoryViewer from './StoryViewer';
import Spinner from '../ui/Spinner';
import toast from 'react-hot-toast';

interface FeedProps {
  currentUser: User;
  showHeader?: boolean;
}

const Feed: React.FC<FeedProps> = ({ currentUser, showHeader = true }) => {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [storyGroups, setStoryGroups] = useState<StoryGroup[]>([]);
  const [showPostComposer, setShowPostComposer] = useState(false);
  const [showStoryCreator, setShowStoryCreator] = useState(false);
  const [showStoryViewer, setShowStoryViewer] = useState(false);
  const [selectedStoryIndex, setSelectedStoryIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [lastDoc, setLastDoc] = useState<any>(null);

  const observerTarget = useRef<HTMLDivElement>(null);

  // Can create content (admin and superAdmin only)
  const canCreatePost = currentUser.role === 'admin' || currentUser.role === 'superAdmin';
  const canCreateStory = currentUser.role === 'admin' || currentUser.role === 'superAdmin';

  // Initial data load
  useEffect(() => {
    loadInitialData();
  }, []);

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore) {
          loadMorePosts();
        }
      },
      { threshold: 0.5 }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => {
      if (observerTarget.current) {
        observer.unobserve(observerTarget.current);
      }
    };
  }, [hasMore, loadingMore, lastDoc]);

  const loadInitialData = async () => {
    try {
      setLoading(true);

      // Load posts and stories in parallel
      const [postsData, storiesData] = await Promise.all([
        fetchFeedPosts(undefined, 20),
        fetchActiveStories(currentUser.id),
      ]);

      setPosts(postsData.posts);
      setLastDoc(postsData.lastDoc);
      setHasMore(postsData.posts.length === 20);
      setStoryGroups(storiesData);
    } catch (error) {
      console.error('Error loading feed:', error);
      toast.error('Failed to load feed');
    } finally {
      setLoading(false);
    }
  };

  const loadMorePosts = async () => {
    if (!lastDoc || loadingMore) return;

    try {
      setLoadingMore(true);
      const { posts: newPosts, lastDoc: newLastDoc } = await fetchFeedPosts(
        undefined,
        20,
        lastDoc
      );

      setPosts((prev) => [...prev, ...newPosts]);
      setLastDoc(newLastDoc);
      setHasMore(newPosts.length === 20);
    } catch (error) {
      console.error('Error loading more posts:', error);
      toast.error('Failed to load more posts');
    } finally {
      setLoadingMore(false);
    }
  };

  const handleCreatePost = async (postData: CreatePostInput) => {
    try {
      const schoolName = currentUser.schoolId ? 'School Name' : undefined; // TODO: Get actual school name

      await createFeedPost(
        postData,
        currentUser.id,
        currentUser.name || `${currentUser.firstName} ${currentUser.lastName}`,
        currentUser.role,
        currentUser.avatar,
        currentUser.schoolId,
        schoolName
      );

      toast.success('Post created successfully!');
      setShowPostComposer(false);

      // Reload posts
      await loadInitialData();
    } catch (error) {
      console.error('Error creating post:', error);
      throw error;
    }
  };

  const handleCreateStory = async (storyData: CreateStoryInput) => {
    try {
      const schoolName = currentUser.schoolId ? 'School Name' : undefined;

      await createStory(
        storyData,
        currentUser.id,
        currentUser.name || `${currentUser.firstName} ${currentUser.lastName}`,
        currentUser.role as 'admin' | 'superAdmin',
        currentUser.avatar,
        currentUser.schoolId,
        schoolName
      );

      toast.success('Story added successfully!');
      setShowStoryCreator(false);

      // Reload stories
      const storiesData = await fetchActiveStories(currentUser.id);
      setStoryGroups(storiesData);
    } catch (error) {
      console.error('Error creating story:', error);
      throw error;
    }
  };

  const handleLike = async (postId: string) => {
    try {
      // Optimistic update
      setPosts((prev) =>
        prev.map((post) => {
          if (post.id === postId) {
            const isLiked = post.likes.includes(currentUser.id);
            return {
              ...post,
              likes: isLiked
                ? post.likes.filter((id) => id !== currentUser.id)
                : [...post.likes, currentUser.id],
              likesCount: isLiked ? post.likesCount - 1 : post.likesCount + 1,
            };
          }
          return post;
        })
      );

      await togglePostLike(postId, currentUser.id);
    } catch (error) {
      console.error('Error liking post:', error);
      toast.error('Failed to like post');
      // Revert optimistic update
      await loadInitialData();
    }
  };

  const handleComment = async (postId: string, content: string, parentCommentId?: string) => {
    try {
      await createComment(
        { postId, content, parentCommentId },
        currentUser.id,
        currentUser.name || `${currentUser.firstName} ${currentUser.lastName}`,
        currentUser.role,
        currentUser.avatar
      );

      // Reload posts to show new comment
      await loadInitialData();
      toast.success('Comment added');
    } catch (error) {
      console.error('Error adding comment:', error);
      toast.error('Failed to add comment');
    }
  };

  const handleShare = async (postId: string) => {
    try {
      await sharePost(postId, currentUser.id);

      // Optimistic update
      setPosts((prev) =>
        prev.map((post) => {
          if (post.id === postId) {
            return {
              ...post,
              shares: [...post.shares, currentUser.id],
              sharesCount: post.sharesCount + 1,
            };
          }
          return post;
        })
      );

      toast.success('Post shared!');
    } catch (error) {
      console.error('Error sharing post:', error);
      toast.error('Failed to share post');
    }
  };

  const handleDeletePost = async (postId: string) => {
    try {
      await deleteFeedPost(postId);
      setPosts((prev) => prev.filter((post) => post.id !== postId));
      toast.success('Post deleted');
    } catch (error) {
      console.error('Error deleting post:', error);
      toast.error('Failed to delete post');
    }
  };

  const handleStoryClick = (groupIndex: number) => {
    setSelectedStoryIndex(groupIndex);
    setShowStoryViewer(true);
  };

  const handleStoryViewed = async (storyId: string) => {
    try {
      await markStoryAsViewed(storyId, currentUser.id);
      // Update local state
      setStoryGroups((prev) =>
        prev.map((group) => ({
          ...group,
          stories: group.stories.map((story) =>
            story.id === storyId
              ? {
                  ...story,
                  views: [...story.views, currentUser.id],
                  viewsCount: story.viewsCount + 1,
                }
              : story
          ),
        }))
      );
    } catch (error) {
      console.error('Error marking story as viewed:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-indigo-50">
      {/* Header */}
      {showHeader && (
        <div className="bg-white border-b border-gray-200 sticky top-0 z-30">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
                  <SparklesIcon className="w-7 h-7 text-indigo-600" />
                  <span>Feed</span>
                </h1>
                <p className="text-sm text-gray-600 mt-1">
                  Stay connected with your school community
                </p>
              </div>

              {canCreatePost && (
                <button
                  onClick={() => setShowPostComposer(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
                >
                  <PlusCircleIcon className="w-5 h-5" />
                  <span>Create Post</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Stories Bar */}
        {(storyGroups.length > 0 || canCreateStory) && (
          <StoriesBar
            storyGroups={storyGroups}
            currentUser={currentUser}
            onStoryClick={handleStoryClick}
            onCreateStory={() => setShowStoryCreator(true)}
            canCreateStory={canCreateStory}
          />
        )}

        {/* Post Composer */}
        {showPostComposer && (
          <PostComposer
            currentUser={currentUser}
            onPost={handleCreatePost}
            onCancel={() => setShowPostComposer(false)}
          />
        )}

        {/* Quick Post Button (when composer is hidden) */}
        {!showPostComposer && canCreatePost && (
          <button
            onClick={() => setShowPostComposer(true)}
            className="w-full bg-white rounded-2xl shadow-md p-4 mb-6 border border-gray-100 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center space-x-3">
              <img
                src={currentUser.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name || currentUser.firstName + ' ' + currentUser.lastName)}`}
                alt="You"
                className="w-10 h-10 rounded-full object-cover"
              />
              <div className="flex-1 text-left">
                <p className="text-gray-500">What's on your mind?</p>
              </div>
              <PlusCircleIcon className="w-6 h-6 text-indigo-600" />
            </div>
          </button>
        )}

        {/* Posts Feed */}
        <div className="space-y-6">
          {posts.length > 0 ? (
            <>
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  currentUser={currentUser}
                  onLike={handleLike}
                  onComment={handleComment}
                  onShare={handleShare}
                  onDeletePost={handleDeletePost}
                  isOwnPost={post.authorId === currentUser.id}
                />
              ))}

              {/* Infinite Scroll Observer */}
              {hasMore && (
                <div ref={observerTarget} className="flex justify-center py-8">
                  {loadingMore && <Spinner />}
                </div>
              )}

              {!hasMore && posts.length > 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-500">You've reached the end of the feed</p>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16">
              <div className="w-24 h-24 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <SparklesIcon className="w-12 h-12 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No posts yet</h3>
              <p className="text-gray-600">
                {canCreatePost
                  ? 'Be the first to share something with your community!'
                  : 'Check back later for updates'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Story Creator Modal */}
      {showStoryCreator && (
        <StoryCreator
          currentUser={currentUser}
          onCreateStory={handleCreateStory}
          onClose={() => setShowStoryCreator(false)}
        />
      )}

      {/* Story Viewer */}
      {showStoryViewer && storyGroups.length > 0 && (
        <StoryViewer
          storyGroups={storyGroups}
          initialGroupIndex={selectedStoryIndex}
          currentUserId={currentUser.id}
          onClose={() => setShowStoryViewer(false)}
          onStoryViewed={handleStoryViewed}
        />
      )}
    </div>
  );
};

export default Feed;
