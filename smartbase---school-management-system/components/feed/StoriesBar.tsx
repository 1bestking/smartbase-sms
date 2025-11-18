import React from 'react';
import { PlusIcon } from '@heroicons/react/24/outline';
import { StoryGroup } from '../../types/feed';
import { User } from '../../types';

interface StoriesBarProps {
  storyGroups: StoryGroup[];
  currentUser: User;
  onStoryClick: (groupIndex: number) => void;
  onCreateStory: () => void;
  canCreateStory: boolean; // Only admin and superAdmin can create
}

const StoriesBar: React.FC<StoriesBarProps> = ({
  storyGroups,
  currentUser,
  onStoryClick,
  onCreateStory,
  canCreateStory,
}) => {
  return (
    <div className="bg-white rounded-2xl shadow-md p-4 mb-6 border border-gray-100">
      <div className="flex items-center space-x-4 overflow-x-auto scrollbar-hide pb-2">
        {/* Add Story Button (for admin/superAdmin) */}
        {canCreateStory && (
          <button
            onClick={onCreateStory}
            className="flex-shrink-0 flex flex-col items-center space-y-2 group"
          >
            <div className="relative">
              <img
                src={currentUser.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name || currentUser.firstName + ' ' + currentUser.lastName)}`}
                alt="Your Story"
                className="w-16 h-16 rounded-full object-cover border-2 border-gray-200"
              />
              <div className="absolute bottom-0 right-0 w-6 h-6 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full flex items-center justify-center border-2 border-white group-hover:scale-110 transition-transform">
                <PlusIcon className="w-4 h-4 text-white" />
              </div>
            </div>
            <span className="text-xs font-medium text-gray-700 text-center max-w-[80px] truncate">
              Add Story
            </span>
          </button>
        )}

        {/* Story Groups */}
        {storyGroups.map((group, index) => {
          const latestStory = group.stories[0]; // Get the most recent story
          return (
            <button
              key={group.authorId}
              onClick={() => onStoryClick(index)}
              className="flex-shrink-0 flex flex-col items-center space-y-2 group"
            >
              <div className="relative">
                {/* Story Ring */}
                <div
                  className={`w-[68px] h-[68px] rounded-full p-[3px] ${
                    group.hasUnviewed
                      ? 'bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600'
                      : 'bg-gray-300'
                  } group-hover:scale-110 transition-transform`}
                >
                  <div className="w-full h-full rounded-full bg-white p-[2px]">
                    {/* Story Content Preview */}
                    {latestStory.mediaType === 'image' ? (
                      <img
                        src={latestStory.mediaUrl}
                        alt={group.authorName}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <video
                        src={latestStory.mediaUrl}
                        className="w-full h-full rounded-full object-cover"
                        muted
                      />
                    )}
                  </div>
                </div>

                {/* Story Count Badge */}
                {group.stories.length > 1 && (
                  <div className="absolute -bottom-1 right-0 w-5 h-5 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xs font-bold border-2 border-white">
                    {group.stories.length}
                  </div>
                )}
              </div>

              <span className="text-xs font-medium text-gray-700 text-center max-w-[80px] truncate">
                {group.authorName}
              </span>
            </button>
          );
        })}

        {/* Empty State */}
        {storyGroups.length === 0 && !canCreateStory && (
          <div className="flex-1 text-center py-4">
            <p className="text-gray-500 text-sm">No stories available</p>
          </div>
        )}
      </div>

      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default StoriesBar;
