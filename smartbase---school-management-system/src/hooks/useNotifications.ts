import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  doc, 
  updateDoc,
  addDoc,
  Timestamp,
  orderBy,
  limit 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useToast } from '../components/ui/Toast';

interface Notification {
  id: string;
  userId: string;
  schoolId: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'attendance' | 'grade' | 'assignment' | 'payment' | 'announcement';
  title: string;
  message: string;
  read: boolean;
  actionUrl?: string;
  metadata?: any;
  createdAt: any;
}

interface UseNotificationsOptions {
  userId: string;
  schoolId: string;
  realtime?: boolean;
  maxItems?: number;
}

export const useNotifications = (options: UseNotificationsOptions) => {
  const { userId, schoolId, realtime = true, maxItems = 50 } = options;
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  useEffect(() => {
    if (!realtime) {
      setLoading(false);
      return;
    }

    const notificationsRef = collection(db, 'notifications');
    const q = query(
      notificationsRef,
      where('userId', '==', userId),
      where('schoolId', '==', schoolId),
      orderBy('createdAt', 'desc'),
      limit(maxItems)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const notificationsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Notification[];

        setNotifications(notificationsData);
        setUnreadCount(notificationsData.filter((n) => !n.read).length);
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching notifications:', err);
        setError(err.message);
        setLoading(false);
        toast.error('Failed to load notifications');
      }
    );

    return () => unsubscribe();
  }, [userId, schoolId, realtime, maxItems]);

  const markAsRead = async (notificationId: string) => {
    try {
      const notificationRef = doc(db, 'notifications', notificationId);
      await updateDoc(notificationRef, {
        read: true,
        readAt: Timestamp.now(),
      });

      setNotifications((prev) =>
        prev.map((notif) =>
          notif.id === notificationId ? { ...notif, read: true } : notif
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err: any) {
      console.error('Error marking notification as read:', err);
      toast.error('Failed to mark notification as read');
    }
  };

  const markAllAsRead = async () => {
    try {
      const unreadNotifications = notifications.filter((n) => !n.read);
      const promises = unreadNotifications.map((notif) => markAsRead(notif.id));
      await Promise.all(promises);
      toast.success('All notifications marked as read');
    } catch (err: any) {
      console.error('Error marking all as read:', err);
      toast.error('Failed to mark all as read');
    }
  };

  const createNotification = async (
    notificationData: Omit<Notification, 'id' | 'createdAt' | 'read'>
  ) => {
    try {
      const notificationsRef = collection(db, 'notifications');
      const newNotification = {
        ...notificationData,
        read: false,
        createdAt: Timestamp.now(),
      };

      const docRef = await addDoc(notificationsRef, newNotification);
      return { id: docRef.id, ...newNotification };
    } catch (err: any) {
      console.error('Error creating notification:', err);
      throw err;
    }
  };

  const sendBulkNotifications = async (
    userIds: string[],
    notificationData: Omit<Notification, 'id' | 'userId' | 'createdAt' | 'read'>
  ) => {
    try {
      const promises = userIds.map((uid) =>
        createNotification({
          ...notificationData,
          userId: uid,
        })
      );
      await Promise.all(promises);
      toast.success(`Notifications sent to ${userIds.length} users`);
    } catch (err: any) {
      console.error('Error sending bulk notifications:', err);
      toast.error('Failed to send notifications');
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
    createNotification,
    sendBulkNotifications,
  };
};

export default useNotifications;
