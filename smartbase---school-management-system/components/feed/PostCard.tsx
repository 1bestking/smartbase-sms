import React, { useState } from 'react';
import {
  HeartIcon,
  ChatBubbleLeftIcon,
  ShareIcon,
  MapPinIcon,
  CalendarIcon,
  ClockIcon,
  TrophyIcon,
  MegaphoneIcon,
  NewspaperIcon,
  EllipsisHorizontalIcon,
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { FeedPost, FeedComment } from '../../types/feed';
import { User } from '../../types';
import CommentSection from './CommentSection';

interface PostCardProps {
  post: FeedPost;
  currentUser: User;
  onLike: (postId: string) => void;
  onComment: (postId: string, content: string, parentCommentId?: string) => void;
  onShare: (postId: string) => void;
  onDeletePost?: (postId: string) => void;
  isOwnPost: boolean;
}

const PostCard: React.FC<PostCardProps> = ({
  post,
  currentUser,
  onLike,
  onComment,
  onShare,
  onDeletePost,
  isOwnPost,
}) => {
  const [showComments, setShowComments] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const isLiked = post.likes.includes(currentUser.id);

  const getPostIcon = (type: string) => {
    switch (type) {
      case 'achievement':
        return <TrophyIcon className="w-5 h-5 text-yellow-500" />;
      case 'announcement':
        return <MegaphoneIcon className="w-5 h-5 text-blue-500" />;
      case 'event':
        return <CalendarIcon className="w-5 h-5 text-purple-500" />;
      case 'news':
        return <NewspaperIcon className="w-5 h-5 text-green-500" />;
      default:
        return null;
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-shadow mb-6 border border-gray-100 overflow-hidden">
      {/* Post Header */}
      <div className="p-6 pb-4">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <img
              src={post.authorAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(post.authorName)}`}
              alt={post.authorName}
              className="w-12 h-12 rounded-full object-cover"
            />
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-semibold text-gray-900">{post.authorName}</h3>
                {post.authorRole === 'superAdmin' && (
                  <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-full">
                    Super Admin
                  </span>
                )}
                {post.authorRole === 'admin' && (
                  <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-semibold rounded-full">
                    Admin
                  </span>
                )}
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                {post.schoolName && <span>{post.schoolName}</span>}
                {post.schoolName && <span>•</span>}
                <span>{formatTimeAgo(post.publishedAt || post.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* Post Menu */}
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <EllipsisHorizontalIcon className="w-5 h-5 text-gray-500" />
            </button>
            {showMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-10">
                {isOwnPost && onDeletePost && (
                  <button
                    onClick={() => {
                      if (confirm('Are you sure you want to delete this post?')) {
                        onDeletePost(post.id);
                      }
                      setShowMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left text-red-600 hover:bg-red-50 transition-colors"
                  >
                    Delete Post
                  </button>
                )}
                <button
                  onClick={() => setShowMenu(false)}
                  className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Report Post
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Post Content */}
        <div>
          {post.title && (
            <h2 className="text-xl font-bold text-gray-900 mb-2 flex items-center space-x-2">
              {getPostIcon(post.type)}
              <span>{post.title}</span>
            </h2>
          )}
          <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">{post.content}</p>

          {/* Event Details */}
          {post.type === 'event' && (post.eventDate || post.eventLocation) && (
            <div className="mt-4 p-4 bg-purple-50 rounded-lg border border-purple-200">
              <div className="flex flex-col space-y-2">
                {post.eventDate && (
                  <div className="flex items-center space-x-2 text-sm text-purple-900">
                    <CalendarIcon className="w-4 h-4" />
                    <span className="font-medium">{formatDate(post.eventDate)}</span>
                    {post.eventTime && (
                      <>
                        <ClockIcon className="w-4 h-4 ml-2" />
                        <span>{post.eventTime}</span>
                      </>
                    )}
                  </div>
                )}
                {post.eventLocation && (
                  <div className="flex items-center space-x-2 text-sm text-purple-900">
                    <MapPinIcon className="w-4 h-4" />
                    <span>{post.eventLocation}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Post Media */}
      {post.images && post.images.length > 0 && (
        <div className={`grid ${post.images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'} gap-1`}>
          {post.images.slice(0, 4).map((image, index) => (
            <div
              key={index}
              className={`relative ${
                post.images!.length === 1 ? 'h-96' : 'h-64'
              } ${index === 3 && post.images!.length > 4 ? 'relative' : ''}`}
            >
              <img
                src={image}
                alt={`Post media ${index + 1}`}
                className="w-full h-full object-cover"
              />
              {index === 3 && post.images!.length > 4 && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <span className="text-white text-3xl font-bold">
                    +{post.images!.length - 4}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {post.videos && post.videos.length > 0 && (
        <div className="w-full">
          <video
            src={post.videos[0]}
            controls
            className="w-full max-h-96 object-contain bg-black"
          />
        </div>
      )}

      {/* Engagement Stats */}
      <div className="px-6 py-3 border-t border-gray-100">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <button
            onClick={() => {}}
            className="hover:underline"
          >
            {post.likesCount} {post.likesCount === 1 ? 'like' : 'likes'}
          </button>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowComments(!showComments)}
              className="hover:underline"
            >
              {post.commentsCount} {post.commentsCount === 1 ? 'comment' : 'comments'}
            </button>
            <span>{post.sharesCount} {post.sharesCount === 1 ? 'share' : 'shares'}</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="px-6 py-3 border-t border-gray-100">
        <div className="flex items-center justify-around">
          <button
            onClick={() => onLike(post.id)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
              isLiked
                ? 'text-red-600 hover:bg-red-50'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {isLiked ? (
              <HeartSolidIcon className="w-6 h-6" />
            ) : (
              <HeartIcon className="w-6 h-6" />
            )}
            <span className="font-medium">Like</span>
          </button>

          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center space-x-2 px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <ChatBubbleLeftIcon className="w-6 h-6" />
            <span className="font-medium">Comment</span>
          </button>

          <button
            onClick={() => onShare(post.id)}
            className="flex items-center space-x-2 px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <ShareIcon className="w-6 h-6" />
            <span className="font-medium">Share</span>
          </button>
        </div>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="border-t border-gray-100">
          <CommentSection
            postId={post.id}
            comments={post.comments}
            currentUser={currentUser}
            onComment={onComment}
          />
        </div>
      )}

      {/* Pinned Badge */}
      {post.isPinned && (
        <div className="absolute top-4 right-4 px-3 py-1 bg-yellow-100 text-yellow-700 text-xs font-semibold rounded-full flex items-center space-x-1">
          <span>📌</span>
          <span>Pinned</span>
        </div>
      )}
    </div>
  );
};

export default PostCard;
