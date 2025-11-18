/**
 * Notification Badge Component
 * Displays unread notification count in the header
 */

import React from 'react';
import { Bell } from 'lucide-react';
import { usePaymentNotifications } from '../../hooks/usePaymentNotifications';

interface NotificationBadgeProps {
  studentId: string | null;
  onClick?: () => void;
}

const NotificationBadge: React.FC<NotificationBadgeProps> = ({ studentId, onClick }) => {
  const { unreadCount, loading } = usePaymentNotifications(studentId, 50);

  if (loading) {
    return (
      <button
        className="relative p-2 rounded-full hover:bg-gray-100 transition-colors"
        onClick={onClick}
      >
        <Bell size={24} className="text-gray-600" />
      </button>
    );
  }

  return (
    <button
      className="relative p-2 rounded-full hover:bg-gray-100 transition-colors"
      onClick={onClick}
      aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
    >
      <Bell size={24} className="text-gray-600" />
      {unreadCount > 0 && (
        <span className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center px-1 border-2 border-white">
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </button>
  );
};

export default NotificationBadge;
