import React from 'react';
import { useNotifications } from '../../hooks/useNotifications';
import { useAuth } from '../../src/context/AuthContext';
import { BellIcon } from '../icons/BellIcon';

interface NotificationsBellProps {
  onNavigateToNotifications?: () => void;
}

/**
 * Simplified NotificationsBell component
 * Shows unread count and navigates to full NotificationsPage
 * No dropdown - keeps UI simple and consistent
 */
const NotificationsBell: React.FC<NotificationsBellProps> = ({ onNavigateToNotifications }) => {
  const { currentUser } = useAuth();
  const { unreadCount } = useNotifications({ userId: currentUser?.id, limitCount: 20 });

  const handleClick = () => {
    if (onNavigateToNotifications) {
      onNavigateToNotifications();
    }
  };

  return (
    <button
      onClick={handleClick}
      className="relative p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
      aria-label="View notifications"
      title="View notifications"
    >
      <BellIcon className="w-6 h-6 text-neutral-700 dark:text-neutral-300" />
      
      {/* Unread Count Badge */}
      {unreadCount > 0 && (
        <span className="absolute top-1 right-1 flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-red-500 rounded-full animate-pulse">
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}
    </button>
  );
};

export default NotificationsBell;
