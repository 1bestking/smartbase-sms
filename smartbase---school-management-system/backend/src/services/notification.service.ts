import { db } from '../config/firebase';
import admin from 'firebase-admin';
import { emailService } from './emailService';
import { smsService } from './smsService';

export interface NotificationData {
  userId: string;
  schoolId: string;
  type: 'attendance' | 'grade' | 'announcement' | 'emergency' | 'event' | 'payment';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  metadata?: Record<string, any>;
}

export interface NotificationPreferences {
  email: boolean;
  sms: boolean;
  push: boolean;
  types: {
    attendance: boolean;
    grade: boolean;
    announcement: boolean;
    emergency: boolean;
    event: boolean;
    payment: boolean;
  };
}

export const notificationService = {
  /**
   * Send notification to user via all enabled channels
   */
  async sendNotification(notificationData: NotificationData): Promise<void> {
    try {
      // Get user preferences
      const userDoc = await db.collection('users').doc(notificationData.userId).get();
      
      if (!userDoc.exists) {
        console.error(`User not found: ${notificationData.userId}`);
        return;
      }

      const userData = userDoc.data();
      const preferences: NotificationPreferences = userData?.notificationPreferences || this.getDefaultPreferences();

      // Check if user wants this type of notification
      if (!preferences.types[notificationData.type]) {
        console.log(`User ${notificationData.userId} has disabled ${notificationData.type} notifications`);
        return;
      }

      // Store notification in database
      await this.storeNotification(notificationData);

      // Send via enabled channels
      const promises: Promise<any>[] = [];

      if (preferences.email && userData?.email) {
        promises.push(this.sendEmailNotification(userData.email, notificationData));
      }

      if (preferences.sms && userData?.phoneNumber) {
        promises.push(this.sendSMSNotification(userData.phoneNumber, notificationData));
      }

      if (preferences.push && userData?.fcmToken) {
        promises.push(this.sendPushNotification(userData.fcmToken, notificationData));
      }

      await Promise.allSettled(promises);
    } catch (error) {
      console.error('Error sending notification:', error);
      throw error;
    }
  },

  /**
   * Send notification to multiple users
   */
  async sendBulkNotification(userIds: string[], notificationData: Omit<NotificationData, 'userId'>): Promise<void> {
    const promises = userIds.map(userId =>
      this.sendNotification({ ...notificationData, userId })
    );

    await Promise.allSettled(promises);
  },

  /**
   * Send notification to all parents in a school
   */
  async notifyParents(schoolId: string, notificationData: Omit<NotificationData, 'userId' | 'schoolId'>): Promise<void> {
    try {
      const parentsSnapshot = await db.collection('users')
        .where('schoolId', '==', schoolId)
        .where('role', '==', 'parent')
        .get();

      const parentIds = parentsSnapshot.docs.map(doc => doc.id);

      await this.sendBulkNotification(parentIds, { ...notificationData, schoolId });
    } catch (error) {
      console.error('Error notifying parents:', error);
      throw error;
    }
  },

  /**
   * Send attendance alert to parent
   */
  async sendAttendanceAlert(parentId: string, schoolId: string, studentName: string, status: 'absent' | 'late' | 'present'): Promise<void> {
    const statusMessages = {
      absent: `${studentName} was marked absent today`,
      late: `${studentName} arrived late today`,
      present: `${studentName} has arrived at school`
    };

    await this.sendNotification({
      userId: parentId,
      schoolId,
      type: 'attendance',
      title: 'Attendance Update',
      message: statusMessages[status],
      priority: status === 'absent' ? 'high' : 'medium',
      metadata: { studentName, status, timestamp: new Date().toISOString() }
    });
  },

  /**
   * Send grade publication alert
   */
  async sendGradeAlert(parentId: string, schoolId: string, studentName: string, examName: string): Promise<void> {
    await this.sendNotification({
      userId: parentId,
      schoolId,
      type: 'grade',
      title: 'Grades Published',
      message: `${studentName}'s grades for ${examName} are now available`,
      priority: 'medium',
      metadata: { studentName, examName, timestamp: new Date().toISOString() }
    });
  },

  /**
   * Send emergency notification
   */
  async sendEmergencyNotification(schoolId: string, title: string, message: string): Promise<void> {
    try {
      const usersSnapshot = await db.collection('users')
        .where('schoolId', '==', schoolId)
        .where('role', 'in', ['parent', 'teacher', 'admin'])
        .get();

      const userIds = usersSnapshot.docs.map(doc => doc.id);

      await this.sendBulkNotification(userIds, {
        schoolId,
        type: 'emergency',
        title,
        message,
        priority: 'urgent',
        metadata: { timestamp: new Date().toISOString() }
      });
    } catch (error) {
      console.error('Error sending emergency notification:', error);
      throw error;
    }
  },

  /**
   * Send announcement
   */
  async sendAnnouncement(schoolId: string, title: string, message: string, targetRoles: string[] = ['parent', 'teacher', 'student']): Promise<void> {
    try {
      for (const role of targetRoles) {
        const usersSnapshot = await db.collection('users')
          .where('schoolId', '==', schoolId)
          .where('role', '==', role)
          .get();

        const userIds = usersSnapshot.docs.map(doc => doc.id);

        await this.sendBulkNotification(userIds, {
          schoolId,
          type: 'announcement',
          title,
          message,
          priority: 'medium',
          metadata: { timestamp: new Date().toISOString() }
        });
      }
    } catch (error) {
      console.error('Error sending announcement:', error);
      throw error;
    }
  },

  /**
   * Send payment reminder
   */
  async sendPaymentReminder(parentId: string, schoolId: string, studentName: string, amount: number, dueDate: string): Promise<void> {
    await this.sendNotification({
      userId: parentId,
      schoolId,
      type: 'payment',
      title: 'Payment Reminder',
      message: `Payment of $${amount} for ${studentName} is due on ${dueDate}`,
      priority: 'high',
      metadata: { studentName, amount, dueDate, timestamp: new Date().toISOString() }
    });
  },

  /**
   * Send email notification
   */
  async sendEmailNotification(email: string, data: NotificationData): Promise<void> {
    try {
      await emailService.sendEmail(email, data.title, data.message);
    } catch (error) {
      console.error('Error sending email notification:', error);
    }
  },

  /**
   * Send SMS notification
   */
  async sendSMSNotification(phoneNumber: string, data: NotificationData): Promise<void> {
    try {
      await smsService.sendSMS(phoneNumber, `${data.title}: ${data.message}`);
    } catch (error) {
      console.error('Error sending SMS notification:', error);
    }
  },

  /**
   * Send push notification via Firebase Cloud Messaging
   */
  async sendPushNotification(fcmToken: string, data: NotificationData): Promise<void> {
    try {
      const message = {
        notification: {
          title: data.title,
          body: data.message
        },
        data: {
          type: data.type,
          priority: data.priority,
          ...data.metadata
        },
        token: fcmToken,
        android: {
          priority: data.priority === 'urgent' ? 'high' : 'normal' as 'high' | 'normal',
          notification: {
            sound: 'default',
            priority: data.priority === 'urgent' ? 'high' : 'default' as 'high' | 'default'
          }
        },
        apns: {
          payload: {
            aps: {
              sound: 'default',
              badge: 1
            }
          }
        }
      };

      await admin.messaging().send(message);
    } catch (error) {
      console.error('Error sending push notification:', error);
    }
  },

  /**
   * Store notification in database
   */
  async storeNotification(data: NotificationData): Promise<void> {
    try {
      await db.collection('notifications').add({
        ...data,
        read: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
    } catch (error) {
      console.error('Error storing notification:', error);
    }
  },

  /**
   * Get user notifications
   */
  async getUserNotifications(userId: string, limit: number = 50): Promise<any[]> {
    try {
      const snapshot = await db.collection('notifications')
        .where('userId', '==', userId)
        .orderBy('createdAt', 'desc')
        .limit(limit)
        .get();

      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error getting notifications:', error);
      throw error;
    }
  },

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string): Promise<void> {
    try {
      await db.collection('notifications').doc(notificationId).update({
        read: true,
        readAt: admin.firestore.FieldValue.serverTimestamp()
      });
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  },

  /**
   * Update user notification preferences
   */
  async updatePreferences(userId: string, preferences: Partial<NotificationPreferences>): Promise<void> {
    try {
      await db.collection('users').doc(userId).update({
        notificationPreferences: preferences
      });
    } catch (error) {
      console.error('Error updating notification preferences:', error);
      throw error;
    }
  },

  /**
   * Get default notification preferences
   */
  getDefaultPreferences(): NotificationPreferences {
    return {
      email: true,
      sms: true,
      push: true,
      types: {
        attendance: true,
        grade: true,
        announcement: true,
        emergency: true,
        event: true,
        payment: true
      }
    };
  }
};
