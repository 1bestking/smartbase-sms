/**
 * Payment Notifications Component
 * Displays real-time payment notifications for students
 */

import React, { useState } from 'react';
import { Bell, BellOff, Check, CheckCheck, DollarSign, AlertTriangle, Info } from 'lucide-react';
import { usePaymentNotifications } from '../../hooks/usePaymentNotifications';
import { PaymentNotification } from '../../services/paymentNotificationService';

interface PaymentNotificationsProps {
  studentId: string | null;
  showAll?: boolean;
  limit?: number;
}

const PaymentNotifications: React.FC<PaymentNotificationsProps> = ({
  studentId,
  showAll = false,
  limit = 10,
}) => {
  const {
    notifications,
    unreadCount,
    loading,
    error,
    markAsRead,
    markAllAsRead,
  } = usePaymentNotifications(studentId, limit);

  const [expandedNotificationId, setExpandedNotificationId] = useState<string | null>(null);

  const getNotificationIcon = (type: PaymentNotification['type'], priority: string) => {
    switch (type) {
      case 'payment_received':
        return <DollarSign className="text-green-600" size={20} />;
      case 'payment_overdue':
        return <AlertTriangle className="text-red-600" size={20} />;
      case 'payment_reminder':
        return <Info className="text-blue-600" size={20} />;
      default:
        return <Bell className="text-gray-600" size={20} />;
    }
  };

  const getNotificationBgColor = (status: string, priority: string) => {
    if (status === 'read') {
      return 'bg-gray-50';
    }
    
    switch (priority) {
      case 'high':
        return 'bg-red-50 border-l-4 border-red-500';
      case 'medium':
        return 'bg-blue-50 border-l-4 border-blue-500';
      case 'low':
        return 'bg-green-50 border-l-4 border-green-500';
      default:
        return 'bg-white';
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString();
  };

  const handleNotificationClick = async (notification: PaymentNotification) => {
    if (notification.id) {
      if (expandedNotificationId === notification.id) {
        setExpandedNotificationId(null);
      } else {
        setExpandedNotificationId(notification.id);
        if (notification.status === 'unread') {
          await markAsRead(notification.id);
        }
      }
    }
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
  };

  const displayedNotifications = showAll
    ? notifications
    : notifications.slice(0, limit);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800 text-sm">{error}</p>
      </div>
    );
  }

  if (!studentId) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <p className="text-gray-600 text-sm">No student selected</p>
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
        <BellOff className="mx-auto mb-3 text-gray-400" size={48} />
        <p className="text-gray-600">No notifications yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="text-gray-700" size={24} />
          <h3 className="text-lg font-semibold text-gray-900">Payment Notifications</h3>
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold rounded-full px-2 py-1">
              {unreadCount}
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
          >
            <CheckCheck size={16} />
            Mark all as read
          </button>
        )}
      </div>

      {/* Notifications List */}
      <div className="space-y-2">
        {displayedNotifications.map((notification) => (
          <div
            key={notification.id}
            onClick={() => handleNotificationClick(notification)}
            className={`${getNotificationBgColor(
              notification.status,
              notification.priority
            )} rounded-lg p-4 cursor-pointer hover:shadow-md transition-all duration-200`}
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-1">
                {getNotificationIcon(notification.type, notification.priority)}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-semibold text-gray-900 text-sm">
                    {notification.title}
                  </h4>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {notification.status === 'read' ? (
                      <Check className="text-gray-400" size={16} />
                    ) : (
                      <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    )}
                    <span className="text-xs text-gray-500">
                      {formatDate(notification.createdAt)}
                    </span>
                  </div>
                </div>
                
                <p className="text-sm text-gray-700 mt-1 leading-relaxed">
                  {notification.message}
                </p>

                {expandedNotificationId === notification.id && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-gray-500">Amount:</span>
                        <span className="ml-1 font-semibold text-gray-900">
                          ${notification.amount.toFixed(2)}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Fee:</span>
                        <span className="ml-1 font-semibold text-gray-900">
                          {notification.feeName}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {!showAll && notifications.length > limit && (
        <div className="text-center pt-2">
          <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
            View all notifications ({notifications.length})
          </button>
        </div>
      )}
    </div>
  );
};

export default PaymentNotifications;
