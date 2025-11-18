import React, { useState, useMemo, useEffect } from 'react';
import { useNotifications } from '../../hooks/useNotifications';
import { useAuth } from '../../src/context/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import { BellIcon } from '../icons/BellIcon';
import { MagnifyingGlassIcon } from '../icons/MagnifyingGlassIcon';
import NotificationDiagnostics from './NotificationDiagnostics';
import toast from 'react-hot-toast';

type FilterType = 'all' | 'announcement' | 'grade' | 'assignment' | 'attendance' | 'payment' | 'general';
type FilterStatus = 'all' | 'unread' | 'read';

interface SelectedAnnouncement {
  title: string;
  content: string;
  date: string;
}

const NotificationsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { 
    notifications, 
    loading, 
    error,
    unreadCount,
    markAsRead, 
    markAllAsRead, 
    deleteNotification,
    clearAll 
  } = useNotifications({ userId: currentUser?.id, limitCount: 100 });

  // Debug logging
  useEffect(() => {
    console.log('[NotificationsPage] Current User:', currentUser);
    console.log('[NotificationsPage] User ID:', currentUser?.id);
    console.log('[NotificationsPage] Notifications count:', notifications.length);
    console.log('[NotificationsPage] Loading:', loading);
    console.log('[NotificationsPage] Error:', error);
  }, [currentUser, notifications, loading, error]);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [selectedNotifications, setSelectedNotifications] = useState<Set<string>>(new Set());
  const [announcementModal, setAnnouncementModal] = useState<SelectedAnnouncement | null>(null);
  const [showDiagnostics, setShowDiagnostics] = useState(false);

  // Filter and search notifications
  const filteredNotifications = useMemo(() => {
    return notifications.filter(notification => {
      // Filter by type
      if (filterType !== 'all' && notification.type !== filterType) {
        return false;
      }

      // Filter by status
      if (filterStatus === 'unread' && notification.isRead) {
        return false;
      }
      if (filterStatus === 'read' && !notification.isRead) {
        return false;
      }

      // Search filter
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        return (
          notification.title.toLowerCase().includes(searchLower) ||
          notification.message.toLowerCase().includes(searchLower)
        );
      }

      return true;
    });
  }, [notifications, filterType, filterStatus, searchTerm]);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'grade':
        return '📊';
      case 'assignment':
        return '📝';
      case 'attendance':
        return '📅';
      case 'announcement':
        return '📢';
      case 'payment':
        return '💳';
      default:
        return '🔔';
    }
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'high':
        return 'border-l-4 border-red-500';
      case 'medium':
        return 'border-l-4 border-yellow-500';
      case 'low':
        return 'border-l-4 border-blue-500';
      default:
        return '';
    }
  };

  const handleNotificationClick = async (notification: any) => {
    // Mark as read
    if (!notification.isRead) {
      await markAsRead(notification.id);
    }
    
    // If it's an announcement, show modal with full content
    if (notification.type === 'announcement') {
      setAnnouncementModal({
        title: notification.title,
        content: notification.message,
        date: notification.createdAt
      });
    } else if (notification.link) {
      // Navigate to link for other notification types
      window.location.href = notification.link;
    }
  };

  const handleSelectNotification = (notificationId: string) => {
    const newSelected = new Set(selectedNotifications);
    if (newSelected.has(notificationId)) {
      newSelected.delete(notificationId);
    } else {
      newSelected.add(notificationId);
    }
    setSelectedNotifications(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedNotifications.size === filteredNotifications.length) {
      setSelectedNotifications(new Set());
    } else {
      setSelectedNotifications(new Set(filteredNotifications.map(n => n.id)));
    }
  };

  const handleDeleteSelected = async () => {
    if (window.confirm(`Delete ${selectedNotifications.size} notification(s)?`)) {
      for (const id of selectedNotifications) {
        await deleteNotification(id);
      }
      setSelectedNotifications(new Set());
    }
  };

  const handleMarkSelectedAsRead = async () => {
    for (const id of selectedNotifications) {
      const notification = notifications.find(n => n.id === id);
      if (notification && !notification.isRead) {
        await markAsRead(id);
      }
    }
    setSelectedNotifications(new Set());
  };

  // Show loading state while fetching notifications
  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spinner size="lg" />
      </div>
    );
  }

  // Show error if there's a loading error
  if (error) {
    return (
      <div className="p-6 text-center">
        <p className="text-red-500">Error loading notifications: {error}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Main Card Container */}
      <Card className="p-6 md:p-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div className="flex items-start">
            <div className="bg-blue-100 dark:bg-blue-900/50 p-3 rounded-lg mr-4">
              <BellIcon className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">Notifications</h2>
              <p className="text-neutral-500 dark:text-neutral-400 mt-1">
                {unreadCount > 0 ? (
                  <>
                    <span className="font-medium text-blue-600 dark:text-blue-400">
                      {unreadCount} unread
                    </span>
                    {" "}· {notifications.length} total
                  </>
                ) : (
                  notifications.length > 0 ? 'All caught up!' : 'No notifications yet'
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Debug Toggle (Development Only) */}
            {process.env.NODE_ENV === 'development' && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowDiagnostics(!showDiagnostics)}
                className="text-xs"
              >
                <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
                {showDiagnostics ? 'Hide Debug' : 'Debug'}
              </Button>
            )}
            
            {/* Quick Actions */}
            {unreadCount > 0 && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={markAllAsRead}
                className="whitespace-nowrap"
              >
                <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Mark All Read
              </Button>
            )}
            
            {notifications.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (window.confirm('Clear all notifications?')) {
                    clearAll();
                    toast.success('All notifications cleared');
                  }
                }}
                className="whitespace-nowrap text-red-600 hover:text-red-700"
              >
                <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d='M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16' />
                </svg>
                Clear All
              </Button>
            )}
          </div>
        </div>

        {/* Diagnostics Panel */}
        {showDiagnostics && (
          <div className="mb-8">
            <NotificationDiagnostics />
          </div>
        )}
        {/* Filters Section */}
        <div className="space-y-4 mb-6">
          {/* Search Bar */}
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search notifications..."
              className="w-full pl-10 pr-4 py-3 text-sm border border-neutral-300 dark:border-neutral-600 rounded-lg bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Filter Tags */}
          <div className="flex flex-wrap gap-2">
            {/* Type Filters */}
            <button
              onClick={() => setFilterType('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filterType === 'all'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
              }`}
            >
              All Types
            </button>
            {[
              { value: 'announcement', label: 'Announcements', icon: '📢' },
              { value: 'grade', label: 'Grades', icon: '📊' },
              { value: 'assignment', label: 'Assignments', icon: '📝' },
              { value: 'attendance', label: 'Attendance', icon: '📅' },
              { value: 'payment', label: 'Payments', icon: '💳' },
              { value: 'general', label: 'General', icon: '🔔' },
            ].map((type) => (
              <button
                key={type.value}
                onClick={() => setFilterType(type.value as FilterType)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  filterType === type.value
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                }`}
              >
                {type.icon} {type.label}
              </button>
            ))}
          </div>

          {/* Status Filters */}
          <div className="flex gap-2">
            {[
              { value: 'all', label: 'All' },
              { value: 'unread', label: 'Unread' },
              { value: 'read', label: 'Read' },
            ].map((status) => (
              <button
                key={status.value}
                onClick={() => setFilterStatus(status.value as FilterStatus)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  filterStatus === status.value
                    ? 'bg-green-600 text-white shadow-sm'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                }`}
              >
                {status.label}
                {status.value === 'unread' && unreadCount > 0 && (
                  <span className="ml-1.5 px-1.5 py-0.5 bg-white/20 rounded text-xs">
                    {unreadCount}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Bulk Actions Bar */}
        {selectedNotifications.size > 0 && (
          <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-blue-900 dark:text-blue-100">
                📦 {selectedNotifications.size} notification{selectedNotifications.size !== 1 ? 's' : ''} selected
              </span>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleMarkSelectedAsRead}
                  className="bg-white dark:bg-neutral-800"
                >
                  <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Mark Read
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleDeleteSelected}
                  className="bg-white dark:bg-neutral-800 text-red-600 hover:text-red-700"
                >
                  <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Delete
                </Button>
                <Button 
                  variant="secondary" 
                  size="sm" 
                  onClick={() => setSelectedNotifications(new Set())}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Notifications Grid */}
        {filteredNotifications.length === 0 ? (
          <div className="py-16 text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-neutral-100 dark:bg-neutral-800 rounded-full mb-4">
              <BellIcon className="w-10 h-10 text-neutral-400 dark:text-neutral-500" />
            </div>
            <h3 className="text-lg font-medium text-neutral-700 dark:text-neutral-300 mb-2">
              {searchTerm || filterType !== 'all' || filterStatus !== 'all'
                ? 'No notifications found'
                : 'No notifications yet'}
            </h3>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              {searchTerm || filterType !== 'all' || filterStatus !== 'all'
                ? 'Try adjusting your filters'
                : 'When you receive notifications, they\'ll appear here'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Select All Bar */}
            <div className="flex items-center justify-between p-3 bg-neutral-50 dark:bg-neutral-800/50 rounded-lg border border-neutral-200 dark:border-neutral-700">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedNotifications.size === filteredNotifications.length}
                  onChange={handleSelectAll}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                  Select all ({filteredNotifications.length})
                </span>
              </label>
              
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                {filteredNotifications.filter(n => !n.isRead).length} unread
              </span>
            </div>

            {/* Notification Cards */}
            {filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`
                  relative rounded-lg border transition-all duration-200 overflow-hidden
                  ${
                    !notification.isRead
                      ? 'bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-800 shadow-sm'
                      : 'bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 hover:shadow-md'
                  }
                  ${getPriorityColor(notification.data?.priority)}
                `}
              >
                <div className="flex items-start gap-4 p-4">
                  {/* Checkbox */}
                  <div className="flex-shrink-0 pt-1">
                    <input
                      type="checkbox"
                      checked={selectedNotifications.has(notification.id)}
                      onChange={(e) => {
                        e.stopPropagation();
                        handleSelectNotification(notification.id);
                      }}
                      className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 cursor-pointer"
                    />
                  </div>

                  {/* Icon */}
                  <div className="flex-shrink-0 text-3xl">
                    {getNotificationIcon(notification.type)}
                  </div>

                  {/* Content */}
                  <div 
                    className="flex-1 min-w-0 cursor-pointer"
                    onClick={() => handleNotificationClick(notification)}
                  >
                    {/* Title Row */}
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <h3 className={`
                          text-base font-semibold line-clamp-1
                          ${
                            !notification.isRead
                              ? 'text-neutral-900 dark:text-neutral-50'
                              : 'text-neutral-700 dark:text-neutral-300'
                          }
                        `}>
                          {notification.title}
                        </h3>
                        {!notification.isRead && (
                          <div className="w-2.5 h-2.5 bg-blue-600 rounded-full flex-shrink-0 animate-pulse" />
                        )}
                      </div>
                      
                      {/* Priority Badge */}
                      {notification.data?.priority && (
                        <span className={`
                          px-2 py-1 text-xs font-medium rounded-full flex-shrink-0
                          ${
                            notification.data.priority === 'high'
                              ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                              : notification.data.priority === 'medium'
                              ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                              : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                          }
                        `}>
                          {notification.data.priority}
                        </span>
                      )}
                    </div>
                    
                    {/* Message */}
                    <p className="text-sm text-neutral-600 dark:text-neutral-400 line-clamp-2 mb-3">
                      {notification.message}
                    </p>
                    
                    {/* Metadata Row */}
                    <div className="flex items-center gap-3 text-xs">
                      <span className="flex items-center gap-1 text-neutral-500 dark:text-neutral-500">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                      </span>
                      
                      <span className="px-2 py-1 rounded-full bg-neutral-100 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-300 font-medium capitalize">
                        {notification.type}
                      </span>
                    </div>
                  </div>

                  {/* Delete Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm('Delete this notification?')) {
                        deleteNotification(notification.id);
                        toast.success('Notification deleted');
                      }
                    }}
                    className="flex-shrink-0 p-2 text-neutral-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                    aria-label="Delete notification"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d='M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16' />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Results Summary */}
        {filteredNotifications.length > 0 && (
          <div className="mt-6 pt-6 border-t border-neutral-200 dark:border-neutral-700">
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-600 dark:text-neutral-400">
                Showing <span className="font-semibold text-neutral-900 dark:text-neutral-100">{filteredNotifications.length}</span> of <span className="font-semibold text-neutral-900 dark:text-neutral-100">{notifications.length}</span> notification{notifications.length !== 1 ? 's' : ''}
              </span>
              
              {(searchTerm || filterType !== 'all' || filterStatus !== 'all') && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setFilterType('all');
                    setFilterStatus('all');
                  }}
                  className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium flex items-center gap-1"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Clear filters
                </button>
              )}
            </div>
          </div>
        )}
      </Card>

      {/* Announcement Modal */}
      {announcementModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-neutral-800 rounded-xl max-w-3xl w-full max-h-[85vh] overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-start justify-between p-6 border-b border-neutral-200 dark:border-neutral-700">
              <div className="flex items-start gap-3 flex-1">
                <div className="text-3xl">📢</div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100 mb-2">
                    {announcementModal.title}
                  </h2>
                  <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    {new Date(announcementModal.date).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setAnnouncementModal(null)}
                className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors ml-4"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(85vh-180px)]">
              <div className="prose prose-neutral dark:prose-invert max-w-none">
                <p className="text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap leading-relaxed">
                  {announcementModal.content}
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-neutral-200 dark:border-neutral-700 flex justify-end">
              <Button onClick={() => setAnnouncementModal(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
