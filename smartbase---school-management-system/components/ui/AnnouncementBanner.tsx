import React from 'react';
// FIX: Corrected import path for Announcement type.
import { Announcement } from '../../types';
import { MegaphoneIcon } from '../icons/MegaphoneIcon';
import { XMarkIcon } from '../icons/XMarkIcon';

interface AnnouncementBannerProps {
  announcement: Announcement;
  onDismiss: () => void;
}

const AnnouncementBanner: React.FC<AnnouncementBannerProps> = ({ announcement, onDismiss }) => {
  return (
    <div className="bg-primary-500 text-white">
      <div className="max-w-7xl mx-auto py-3 px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between flex-wrap">
          <div className="w-0 flex-1 flex items-center">
            <span className="flex p-2 rounded-lg bg-primary-700">
              <MegaphoneIcon className="h-6 w-6 text-white" aria-hidden="true" />
            </span>
            <p className="ml-3 font-medium truncate">
              <span className="md:hidden">{announcement.title}</span>
              <span className="hidden md:inline">
                <strong>{announcement.title}:</strong> {announcement.content}
              </span>
            </p>
          </div>
          <div className="order-2 flex-shrink-0 sm:order-3 sm:ml-3">
            <button
              type="button"
              onClick={onDismiss}
              className="-mr-1 flex p-2 rounded-md hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-white sm:-mr-2"
              aria-label="Dismiss"
            >
              <XMarkIcon className="h-6 w-6 text-white" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementBanner;