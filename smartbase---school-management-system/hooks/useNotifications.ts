import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  limit,
  onSnapshot, 
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  Timestamp,
  writeBatch
} from 'firebase/firestore';
import { db } from '../src/config/firebase';
import toast from 'react-hot-toast';

export interface Notification {
  id: string;
  userId: string;
  type: 'grade' | 'assignment' | 'attendance' | 'announcement' | 'payment' | 'general';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  link?: string;
  data?: any;
}

interface UseNotificationsOptions {
  userId?: string;
  unreadOnly?: boolean;
  limitCount?: number;
}

interface UseNotificationsReturn {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  clearAll: () => Promise<void>;
  createNotification: (notification: Omit<Notification, 'id' | 'isRead' | 'createdAt'>) => Promise<string>;
}

/**
 * Real-time Notifications Hook
 * 
 * Manages user notifications with real-time Firestore synchronization
 */
export function useNotifications(options: UseNotificationsOptions = {}): UseNotificationsReturn {
  const { userId, unreadOnly = false, limitCount = 50 } = options;
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Calculate unread count
  const unreadCount = notifications.filter(n => !n.isRead).length;

  // Subscribe to real-time notifications
  useEffect(() => {
    if (!userId) {
      console.log('[useNotifications] No userId provided, skipping subscription');
      setNotifications([]);
      setLoading(false);
      return;
    }

    console.log('[useNotifications] Setting up real-time listener for userId:', userId);
    console.log('[useNotifications] Options:', { unreadOnly, limitCount });
    setLoading(true);
    setError(null);

    try {
      const notificationsRef = collection(db, 'notifications');
      let q = query(
        notificationsRef,
        where('userId', '==', userId),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );

      // Filter for unread only if specified
      if (unreadOnly) {
        q = query(
          notificationsRef,
          where('userId', '==', userId),
          where('isRead', '==', false),
          orderBy('createdAt', 'desc'),
          limit(limitCount)
        );
      }

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          console.log('[useNotifications] ===== SNAPSHOT RECEIVED =====');
          console.log('[useNotifications] Query userId:', userId);
          console.log('[useNotifications] Snapshot docs count:', snapshot.docs.length);
          console.log('[useNotifications] Snapshot empty?', snapshot.empty);
          
          // Debug: Check if there are ANY notifications in the collection
          if (snapshot.empty) {
            console.log('[useNotifications] ❌ No notifications found for this query');
            console.log('[useNotifications] Query details:', {
              collection: 'notifications',
              where: { userId: userId },
              orderBy: 'createdAt desc',
              limit: limitCount
            });
          }
          
          const notificationsList: Notification[] = [];
          
          snapshot.forEach((doc) => {
            const data = doc.data();
            console.log('[useNotifications] Processing notification:', {
              id: doc.id,
              userId: data.userId,
              type: data.type,
              title: data.title,
              isRead: data.isRead,
              createdAt: data.createdAt
            });
            notificationsList.push({
              id: doc.id,
              userId: data.userId,
              type: data.type,
              title: data.title,
              message: data.message,
              isRead: data.isRead || false,
              createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
              link: data.link,
              data: data.data
            });
          });

          console.log('[useNotifications] Final notifications list:', notificationsList.length, 'items');
          console.log('[useNotifications] Unread count:', notificationsList.filter(n => !n.isRead).length);
          setNotifications(notificationsList);
          setLoading(false);
        },
        (err) => {
          console.error('Error fetching notifications:', err);
          setError(err.message);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch (err: any) {
      console.error('Error setting up notifications listener:', err);
      setError(err.message);
      setLoading(false);
    }
  }, [userId, unreadOnly, limitCount]);

  /**
   * Mark a single notification as read
   */
  const markAsRead = async (notificationId: string): Promise<void> => {
    try {
      const notificationRef = doc(db, 'notifications', notificationId);
      await updateDoc(notificationRef, {
        isRead: true
      });
    } catch (err: any) {
      console.error('Error marking notification as read:', err);
      toast.error('Failed to mark notification as read');
      throw err;
    }
  };

  /**
   * Mark all notifications as read
   */
  const markAllAsRead = async (): Promise<void> => {
    try {
      const batch = writeBatch(db);
      const unreadNotifications = notifications.filter(n => !n.isRead);

      unreadNotifications.forEach(notification => {
        const notificationRef = doc(db, 'notifications', notification.id);
        batch.update(notificationRef, { isRead: true });
      });

      await batch.commit();
      toast.success('All notifications marked as read');
    } catch (err: any) {
      console.error('Error marking all as read:', err);
      toast.error('Failed to mark all as read');
      throw err;
    }
  };

  /**
   * Delete a single notification
   */
  const deleteNotification = async (notificationId: string): Promise<void> => {
    try {
      const notificationRef = doc(db, 'notifications', notificationId);
      await deleteDoc(notificationRef);
      toast.success('Notification deleted');
    } catch (err: any) {
      console.error('Error deleting notification:', err);
      toast.error('Failed to delete notification');
      throw err;
    }
  };

  /**
   * Clear all notifications
   */
  const clearAll = async (): Promise<void> => {
    try {
      const batch = writeBatch(db);

      notifications.forEach(notification => {
        const notificationRef = doc(db, 'notifications', notification.id);
        batch.delete(notificationRef);
      });

      await batch.commit();
      toast.success('All notifications cleared');
    } catch (err: any) {
      console.error('Error clearing notifications:', err);
      toast.error('Failed to clear notifications');
      throw err;
    }
  };

  /**
   * Create a new notification
   */
  const createNotification = async (
    notification: Omit<Notification, 'id' | 'isRead' | 'createdAt'>
  ): Promise<string> => {
    try {
      const notificationsRef = collection(db, 'notifications');
      const docRef = await addDoc(notificationsRef, {
        ...notification,
        isRead: false,
        createdAt: Timestamp.now()
      });

      return docRef.id;
    } catch (err: any) {
      console.error('Error creating notification:', err);
      toast.error('Failed to create notification');
      throw err;
    }
  };

  return {
    notifications,
    unreadCount,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    createNotification
  };
}

/**
 * Helper function to send notification to user(s)
 */
export async function sendNotification(
  userId: string | string[],
  type: Notification['type'],
  title: string,
  message: string,
  options?: {
    link?: string;
    data?: any;
  }
): Promise<void> {
  try {
    const userIds = Array.isArray(userId) ? userId : [userId];
    const notificationsRef = collection(db, 'notifications');

    const batch = writeBatch(db);

    userIds.forEach(uid => {
      const docRef = doc(notificationsRef);
      batch.set(docRef, {
        userId: uid,
        type,
        title,
        message,
        isRead: false,
        createdAt: Timestamp.now(),
        link: options?.link,
        data: options?.data
      });
    });

    await batch.commit();
  } catch (err) {
    console.error('Error sending notification:', err);
    throw err;
  }
}

/**
 * Helper to send bulk notifications (e.g., to all students in a class)
 */
export async function sendBulkNotifications(
  userIds: string[],
  type: Notification['type'],
  title: string,
  message: string,
  options?: {
    link?: string;
    data?: any;
  }
): Promise<void> {
  // Firestore batch limit is 500 operations
  const BATCH_SIZE = 400; // Safe margin
  
  for (let i = 0; i < userIds.length; i += BATCH_SIZE) {
    const batchUserIds = userIds.slice(i, i + BATCH_SIZE);
    await sendNotification(batchUserIds, type, title, message, options);
  }
}
