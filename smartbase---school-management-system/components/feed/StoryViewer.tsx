import React, { useState, useEffect } from 'react';
import {
  XMarkIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PauseIcon,
  PlayIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';
import { Story, StoryGroup } from '../../types/feed';

interface StoryViewerProps {
  storyGroups: StoryGroup[];
  initialGroupIndex: number;
  currentUserId: string;
  onClose: () => void;
  onStoryViewed: (storyId: string) => void;
}

const StoryViewer: React.FC<StoryViewerProps> = ({
  storyGroups,
  initialGroupIndex,
  currentUserId,
  onClose,
  onStoryViewed,
}) => {
  const [currentGroupIndex, setCurrentGroupIndex] = useState(initialGroupIndex);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const currentGroup = storyGroups[currentGroupIndex];
  const currentStory = currentGroup?.stories[currentStoryIndex];

  // Progress bar animation
  useEffect(() => {
    if (!currentStory || isPaused) return;

    const duration = currentStory.duration * 1000; // Convert to milliseconds
    const interval = 50; // Update every 50ms
    const increment = (interval / duration) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          nextStory();
          return 0;
        }
        return prev + increment;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [currentStory, isPaused, currentStoryIndex, currentGroupIndex]);

  // Mark story as viewed
  useEffect(() => {
    if (currentStory && !currentStory.views.includes(currentUserId)) {
      // Defer to next tick to avoid updating parent during child render
      const timer = setTimeout(() => {
        onStoryViewed(currentStory.id);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [currentStory?.id, currentUserId, onStoryViewed]);

  const nextStory = () => {
    setProgress(0);
    if (currentStoryIndex < currentGroup.stories.length - 1) {
      setCurrentStoryIndex((prev) => prev + 1);
    } else {
      nextGroup();
    }
  };

  const previousStory = () => {
    setProgress(0);
    if (currentStoryIndex > 0) {
      setCurrentStoryIndex((prev) => prev - 1);
    } else {
      previousGroup();
    }
  };

  const nextGroup = () => {
    setProgress(0);
    if (currentGroupIndex < storyGroups.length - 1) {
      setCurrentGroupIndex((prev) => prev + 1);
      setCurrentStoryIndex(0);
    } else {
      onClose();
    }
  };

  const previousGroup = () => {
    setProgress(0);
    if (currentGroupIndex > 0) {
      setCurrentGroupIndex((prev) => prev - 1);
      setCurrentStoryIndex(0);
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
  };

  if (!currentStory) return null;

  return (
    <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
      {/* Close Button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 text-white hover:bg-white/20 rounded-full transition-colors z-50"
      >
        <XMarkIcon className="w-6 h-6" />
      </button>

      {/* Navigation Arrows */}
      {currentGroupIndex > 0 && (
        <button
          onClick={previousGroup}
          className="absolute left-4 p-3 text-white bg-black/30 hover:bg-black/50 rounded-full transition-colors z-50"
        >
          <ChevronLeftIcon className="w-6 h-6" />
        </button>
      )}
      {currentGroupIndex < storyGroups.length - 1 && (
        <button
          onClick={nextGroup}
          className="absolute right-4 p-3 text-white bg-black/30 hover:bg-black/50 rounded-full transition-colors z-50"
        >
          <ChevronRightIcon className="w-6 h-6" />
        </button>
      )}

      {/* Story Container */}
      <div className="relative w-full max-w-md h-[90vh] bg-black rounded-2xl overflow-hidden shadow-2xl">
        {/* Progress Bars */}
        <div className="absolute top-0 left-0 right-0 z-40 flex space-x-1 p-2">
          {currentGroup.stories.map((_, index) => (
            <div
              key={index}
              className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden"
            >
              <div
                className="h-full bg-white rounded-full transition-all"
                style={{
                  width: `${
                    index < currentStoryIndex
                      ? 100
                      : index === currentStoryIndex
                      ? progress
                      : 0
                  }%`,
                }}
              />
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="absolute top-4 left-0 right-0 z-40 px-4">
          <div className="flex items-center space-x-3 mt-3">
            <img
              src={currentGroup.authorAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentGroup.authorName)}`}
              alt={currentGroup.authorName}
              className="w-10 h-10 rounded-full border-2 border-white object-cover"
            />
            <div className="flex-1">
              <p className="text-white font-semibold text-sm">
                {currentGroup.authorName}
              </p>
              <p className="text-white/80 text-xs">
                {formatTimeAgo(currentStory.createdAt)}
              </p>
            </div>

            {/* Pause/Play Button */}
            <button
              onClick={() => setIsPaused(!isPaused)}
              className="p-2 text-white hover:bg-white/20 rounded-full transition-colors"
            >
              {isPaused ? (
                <PlayIcon className="w-5 h-5" />
              ) : (
                <PauseIcon className="w-5 h-5" />
              )}
            </button>

            {/* Views Count (if user is the author) */}
            {currentStory.authorId === currentUserId && (
              <div className="flex items-center space-x-1 text-white">
                <EyeIcon className="w-5 h-5" />
                <span className="text-sm font-medium">
                  {currentStory.viewsCount}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Story Media */}
        <div 
          className="absolute inset-0 flex items-center justify-center"
          style={{ backgroundColor: currentStory.backgroundColor || '#000' }}
        >
          {currentStory.mediaType === 'image' ? (
            <img
              src={currentStory.mediaUrl}
              alt="Story"
              className="w-full h-full object-contain"
              onClick={() => setIsPaused(!isPaused)}
            />
          ) : (
            <video
              src={currentStory.mediaUrl}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-contain"
              onEnded={nextStory}
              onClick={() => setIsPaused(!isPaused)}
            />
          )}
        </div>

        {/* Caption */}
        {currentStory.caption && (
          <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-30">
            <p className="text-white text-base leading-relaxed">
              {currentStory.caption}
            </p>
          </div>
        )}

        {/* Click Areas for Navigation */}
        <div className="absolute inset-0 flex z-20">
          <div
            className="flex-1 cursor-pointer"
            onClick={previousStory}
          />
          <div
            className="flex-1 cursor-pointer"
            onClick={nextStory}
          />
        </div>
      </div>
    </div>
  );
};

export default StoryViewer;
