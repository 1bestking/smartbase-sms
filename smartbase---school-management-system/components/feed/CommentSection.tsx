import React, { useState } from 'react';
import { HeartIcon, ChatBubbleLeftIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { FeedComment } from '../../types/feed';
import { User } from '../../types';

interface CommentSectionProps {
  postId: string;
  comments: FeedComment[];
  currentUser: User;
  onComment: (postId: string, content: string, parentCommentId?: string) => void;
}

const CommentSection: React.FC<CommentSectionProps> = ({
  postId,
  comments,
  currentUser,
  onComment,
}) => {
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    onComment(postId, newComment.trim());
    setNewComment('');
  };

  const handleSubmitReply = (commentId: string) => {
    if (!replyContent.trim()) return;

    onComment(postId, replyContent.trim(), commentId);
    setReplyContent('');
    setReplyingTo(null);
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m`;
    if (diffHours < 24) return `${diffHours}h`;
    return `${Math.floor(diffHours / 24)}d`;
  };

  const CommentItem: React.FC<{ comment: FeedComment; isReply?: boolean }> = ({
    comment,
    isReply = false,
  }) => {
    const [isLiked, setIsLiked] = useState(
      comment.likes.includes(currentUser.id)
    );

    return (
      <div className={`${isReply ? 'ml-12' : ''}`}>
        <div className="flex items-start space-x-3 py-3">
          <img
            src={comment.authorAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(comment.authorName)}`}
            alt={comment.authorName}
            className="w-8 h-8 rounded-full object-cover flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="bg-gray-50 rounded-2xl px-4 py-2">
              <p className="font-semibold text-sm text-gray-900">
                {comment.authorName}
              </p>
              <p className="text-gray-800 text-sm mt-1 break-words">
                {comment.content}
              </p>
            </div>

            <div className="flex items-center space-x-4 mt-1 px-2">
              <button
                onClick={() => setIsLiked(!isLiked)}
                className={`text-xs font-medium ${
                  isLiked ? 'text-red-600' : 'text-gray-600'
                } hover:underline flex items-center space-x-1`}
              >
                {isLiked ? (
                  <HeartSolidIcon className="w-3 h-3" />
                ) : (
                  <HeartIcon className="w-3 h-3" />
                )}
                <span>
                  {isLiked
                    ? comment.likesCount > 0
                      ? `Like (${comment.likesCount})`
                      : 'Like'
                    : comment.likesCount > 0
                    ? `Like (${comment.likesCount})`
                    : 'Like'}
                </span>
              </button>

              {!isReply && (
                <button
                  onClick={() => setReplyingTo(comment.id)}
                  className="text-xs font-medium text-gray-600 hover:underline"
                >
                  Reply
                </button>
              )}

              <span className="text-xs text-gray-500">
                {formatTimeAgo(comment.createdAt)}
              </span>
            </div>

            {/* Reply Input */}
            {replyingTo === comment.id && (
              <div className="mt-2 ml-2">
                <div className="flex items-start space-x-2">
                  <img
                    src={currentUser.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name || currentUser.firstName + ' ' + currentUser.lastName)}`}
                    alt="You"
                    className="w-7 h-7 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <input
                      type="text"
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      placeholder={`Reply to ${comment.authorName}...`}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-full text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      autoFocus
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleSubmitReply(comment.id);
                        }
                      }}
                    />
                    <div className="flex items-center space-x-2 mt-2">
                      <button
                        onClick={() => handleSubmitReply(comment.id)}
                        className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                      >
                        Post
                      </button>
                      <button
                        onClick={() => {
                          setReplyingTo(null);
                          setReplyContent('');
                        }}
                        className="text-xs font-medium text-gray-600 hover:text-gray-700"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Nested Replies */}
            {comment.replies && comment.replies.length > 0 && (
              <div className="mt-2">
                {comment.replies.map((reply) => (
                  <CommentItem key={reply.id} comment={reply} isReply={true} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6">
      {/* Comments List */}
      {comments.length > 0 ? (
        <div className="space-y-2 mb-4 max-h-96 overflow-y-auto">
          {comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} />
          ))}
        </div>
      ) : (
        <p className="text-gray-500 text-sm text-center py-4">
          No comments yet. Be the first to comment!
        </p>
      )}

      {/* Add Comment Input */}
      <form onSubmit={handleSubmitComment} className="mt-4 border-t border-gray-100 pt-4">
        <div className="flex items-start space-x-3">
          <img
            src={currentUser.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name || currentUser.firstName + ' ' + currentUser.lastName)}`}
            alt="You"
            className="w-10 h-10 rounded-full object-cover"
          />
          <div className="flex-1">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a comment..."
              className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-full focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
        </div>
      </form>
    </div>
  );
};

export default CommentSection;
