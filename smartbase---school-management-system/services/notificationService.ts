import { 
  collection, 
  query, 
  where, 
  getDocs,
  writeBatch,
  doc,
  Timestamp,
  addDoc,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';
import { db } from '../src/config/firebase';

export type NotificationType = 'announcement' | 'grade' | 'assignment' | 'attendance' | 'payment' | 'general';
export type NotificationPriority = 'low' | 'medium' | 'high';
export type UserRole = 'student' | 'parent' | 'teacher' | 'admin' | 'staff' | 'regOperator';

export interface NotificationData {
  userId: string;
  schoolId: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  priority?: NotificationPriority;
  createdBy: string;
  targetAudience?: UserRole[];
  data?: any;
}

export interface AnnouncementOptions {
  schoolId: string;
  title: string;
  content: string;
  createdBy: string;
  targetRoles: UserRole[]; // Which roles should receive this
  priority?: NotificationPriority;
  link?: string;
  studentGrades?: number[] | 'all'; // Optional: filter students by grade levels (e.g., [6, 7, 8]) or 'all'
  targetStudentIds?: string[]; // Optional: specific student IDs (for fee-based or custom targeting)
}

/**
 * Notification Service
 * Handles all notification operations including announcements
 */
export class NotificationService {
  
  /**
   * Create a single notification
   */
  static async createNotification(notificationData: NotificationData): Promise<string> {
    try {
      const notificationsRef = collection(db, 'notifications');
      const docRef = await addDoc(notificationsRef, {
        ...notificationData,
        isRead: false,
        createdAt: Timestamp.now()
      });
      
      return docRef.id;
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }

  /**
   * Get all users in a school by role
   */
  static async getUsersByRoles(schoolId: string, roles: UserRole[], studentGrades?: number[] | 'all'): Promise<string[]> {
    try {
      console.log('[NotificationService] getUsersByRoles called with:', { schoolId, roles, studentGrades });
      const usersRef = collection(db, 'users');
      const userIds: string[] = [];

      // Query for each role
      for (const role of roles) {
        const q = query(
          usersRef,
          where('schoolId', '==', schoolId),
          where('role', '==', role)
        );

        console.log(`[NotificationService] Querying users with role: ${role} and schoolId: ${schoolId}`);
        const snapshot = await getDocs(q);
        console.log(`[NotificationService] Found ${snapshot.size} users with role: ${role}`);
        
        snapshot.forEach(doc => {
          const data = doc.data();
          
          // Get the user's Firebase Auth UID (stored in id field or use doc.id as fallback)
          const userId = data.id || data.uid || doc.id;
          
          // Filter students by grade if specified
          if (role === 'student' && studentGrades && studentGrades !== 'all') {
            if (data.grade && studentGrades.includes(data.grade)) {
              console.log(`[NotificationService] Adding student ${userId} (docId: ${doc.id}) with grade ${data.grade}`);
              userIds.push(userId);
            } else {
              console.log(`[NotificationService] Skipping student ${userId} (docId: ${doc.id}) with grade ${data.grade} (not in ${studentGrades})`);
            }
          } else {
            console.log(`[NotificationService] Adding user ${userId} (docId: ${doc.id}) with role ${role}`);
            userIds.push(userId);
          }
        });
      }

      // Remove duplicates
      const uniqueUserIds = [...new Set(userIds)];
      console.log(`[NotificationService] Total unique users found: ${uniqueUserIds.length}`, uniqueUserIds);
      return uniqueUserIds;
    } catch (error) {
      console.error('Error fetching users by roles:', error);
      throw error;
    }
  }

  /**
   * Send announcement to multiple users
   * This is the main function for creating announcements
   */
  static async sendAnnouncement(options: AnnouncementOptions): Promise<{
    success: boolean;
    notificationCount: number;
    announcementId?: string;
  }> {
    try {
      const { schoolId, title, content, createdBy, targetRoles, priority = 'medium', link, studentGrades, targetStudentIds } = options;

      // Step 1: Save announcement to announcements collection
      const announcementsRef = collection(db, 'announcements');
      const announcementDoc = await addDoc(announcementsRef, {
        schoolId,
        title,
        content,
        createdBy,
        targetAudience: targetRoles,
        studentGrades: studentGrades || 'all',
        targetStudentIds: targetStudentIds,
        priority,
        date: Timestamp.now(),
        createdAt: Timestamp.now()
      });

      // Step 2: Get all users that match the target
      console.log('[NotificationService] Fetching users for announcement...');
      let userIds: string[];
      
      // If specific student IDs are provided (fee-based or custom targeting), use those
      if (targetStudentIds && targetStudentIds.length > 0) {
        console.log(`[NotificationService] Using specific target student IDs: ${targetStudentIds.length} students`);
        userIds = targetStudentIds;
      } else {
        // Otherwise, get users by roles (with grade filtering for students)
        userIds = await this.getUsersByRoles(schoolId, targetRoles, studentGrades);
      }

      if (userIds.length === 0) {
        console.warn('[NotificationService] No users found for announcement. SchoolId:', schoolId, 'Roles:', targetRoles);
        return {
          success: true,
          notificationCount: 0,
          announcementId: announcementDoc.id
        };
      }

      console.log(`[NotificationService] Creating notifications for ${userIds.length} users`);
      
      // Step 3: Create notifications for all target users in batches
      await this.sendBulkNotifications({
        userIds,
        schoolId,
        type: 'announcement',
        title,
        message: content,
        createdBy,
        priority,
        link: link || `/announcements/${announcementDoc.id}`,
        data: {
          announcementId: announcementDoc.id
        }
      });
      
      console.log(`[NotificationService] Successfully created ${userIds.length} notifications`);

      return {
        success: true,
        notificationCount: userIds.length,
        announcementId: announcementDoc.id
      };
    } catch (error) {
      console.error('Error sending announcement:', error);
      throw error;
    }
  }

  /**
   * Send notifications to multiple users (batch operation)
   * Handles Firestore's 500 operations per batch limit
   */
  static async sendBulkNotifications(options: {
    userIds: string[];
    schoolId: string;
    type: NotificationType;
    title: string;
    message: string;
    createdBy: string;
    priority?: NotificationPriority;
    link?: string;
    data?: any;
  }): Promise<void> {
    try {
      const { userIds, schoolId, type, title, message, createdBy, priority = 'medium', link, data } = options;
      
      console.log('[NotificationService] sendBulkNotifications called with:', {
        userCount: userIds.length,
        schoolId,
        type,
        title
      });
      
      const BATCH_SIZE = 400; // Safe margin below Firestore's 500 limit
      const notificationsRef = collection(db, 'notifications');

      // Process in batches
      for (let i = 0; i < userIds.length; i += BATCH_SIZE) {
        const batch = writeBatch(db);
        const batchUserIds = userIds.slice(i, i + BATCH_SIZE);

        console.log(`[NotificationService] Processing batch ${Math.floor(i / BATCH_SIZE) + 1} with ${batchUserIds.length} users`);

        batchUserIds.forEach(userId => {
          const docRef = doc(notificationsRef);
          batch.set(docRef, {
            userId,
            schoolId,
            type,
            title,
            message,
            isRead: false,
            createdAt: Timestamp.now(),
            createdBy,
            priority,
            link,
            data
          });
        });

        await batch.commit();
        console.log(`[NotificationService] Batch ${Math.floor(i / BATCH_SIZE) + 1} committed successfully`);
      }
      
      console.log('[NotificationService] All notification batches completed');
    } catch (error) {
      console.error('Error sending bulk notifications:', error);
      throw error;
    }
  }

  /**
   * Send notification to specific users
   */
  static async sendToUsers(
    userIds: string[],
    schoolId: string,
    type: NotificationType,
    title: string,
    message: string,
    createdBy: string,
    options?: {
      priority?: NotificationPriority;
      link?: string;
      data?: any;
    }
  ): Promise<void> {
    await this.sendBulkNotifications({
      userIds,
      schoolId,
      type,
      title,
      message,
      createdBy,
      priority: options?.priority,
      link: options?.link,
      data: options?.data
    });
  }

  /**
   * Send notification to all users in a school (excluding superAdmin)
   */
  static async sendToSchool(
    schoolId: string,
    type: NotificationType,
    title: string,
    message: string,
    createdBy: string,
    options?: {
      priority?: NotificationPriority;
      link?: string;
      data?: any;
      excludeRoles?: UserRole[];
    }
  ): Promise<void> {
    try {
      const allRoles: UserRole[] = ['student', 'parent', 'teacher', 'admin', 'staff', 'regOperator'];
      const targetRoles = options?.excludeRoles 
        ? allRoles.filter(role => !options.excludeRoles?.includes(role))
        : allRoles;

      const userIds = await this.getUsersByRoles(schoolId, targetRoles);

      await this.sendBulkNotifications({
        userIds,
        schoolId,
        type,
        title,
        message,
        createdBy,
        priority: options?.priority,
        link: options?.link,
        data: options?.data
      });
    } catch (error) {
      console.error('Error sending notification to school:', error);
      throw error;
    }
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(notificationId: string): Promise<void> {
    try {
      const notificationRef = doc(db, 'notifications', notificationId);
      await updateDoc(notificationRef, {
        isRead: true,
        readAt: Timestamp.now()
      });
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  /**
   * Delete notification
   */
  static async deleteNotification(notificationId: string): Promise<void> {
    try {
      const notificationRef = doc(db, 'notifications', notificationId);
      await deleteDoc(notificationRef);
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  }

  /**
   * Mark all notifications as read for a user
   */
  static async markAllAsRead(userId: string): Promise<void> {
    try {
      const notificationsRef = collection(db, 'notifications');
      const q = query(
        notificationsRef,
        where('userId', '==', userId),
        where('isRead', '==', false)
      );

      const snapshot = await getDocs(q);
      const batch = writeBatch(db);

      snapshot.forEach(doc => {
        batch.update(doc.ref, {
          isRead: true,
          readAt: Timestamp.now()
        });
      });

      await batch.commit();
    } catch (error) {
      console.error('Error marking all as read:', error);
      throw error;
    }
  }

  /**
   * Delete all notifications for a user
   */
  static async clearAllNotifications(userId: string): Promise<void> {
    try {
      const notificationsRef = collection(db, 'notifications');
      const q = query(notificationsRef, where('userId', '==', userId));

      const snapshot = await getDocs(q);
      const batch = writeBatch(db);

      snapshot.forEach(doc => {
        batch.delete(doc.ref);
      });

      await batch.commit();
    } catch (error) {
      console.error('Error clearing notifications:', error);
      throw error;
    }
  }

  /**
   * Get notification statistics for a user
   */
  static async getNotificationStats(userId: string): Promise<{
    total: number;
    unread: number;
    byType: Record<NotificationType, number>;
  }> {
    try {
      const notificationsRef = collection(db, 'notifications');
      const q = query(notificationsRef, where('userId', '==', userId));
      const snapshot = await getDocs(q);

      const stats = {
        total: 0,
        unread: 0,
        byType: {
          announcement: 0,
          grade: 0,
          assignment: 0,
          attendance: 0,
          payment: 0,
          general: 0
        } as Record<NotificationType, number>
      };

      snapshot.forEach(doc => {
        const data = doc.data();
        stats.total++;
        
        if (!data.isRead) {
          stats.unread++;
        }

        const type = data.type as NotificationType;
        if (type in stats.byType) {
          stats.byType[type]++;
        }
      });

      return stats;
    } catch (error) {
      console.error('Error getting notification stats:', error);
      throw error;
    }
  }
}

export default NotificationService;
