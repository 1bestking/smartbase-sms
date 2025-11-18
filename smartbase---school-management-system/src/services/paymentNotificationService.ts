/**
 * Payment Notification Service
 * Handles creating and managing payment notifications for students
 */

import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  orderBy,
  limit,
  Timestamp,
  updateDoc,
  doc,
} from 'firebase/firestore';
import { db } from '../config/firebase';

export interface PaymentNotification {
  id?: string;
  schoolId: string;
  studentId: string;
  studentName: string;
  type: 'payment_received' | 'payment_reminder' | 'payment_overdue';
  title: string;
  message: string;
  paymentId: string;
  amount: number;
  feeName: string;
  status: 'unread' | 'read';
  priority: 'low' | 'medium' | 'high';
  createdAt?: any;
  readAt?: any;
}

/**
 * Create a payment notification for a student
 */
export const createPaymentNotification = async (
  notification: Omit<PaymentNotification, 'id' | 'createdAt' | 'status'>
): Promise<string> => {
  try {
    const notificationsRef = collection(db, 'notifications');
    
    const newNotification: PaymentNotification = {
      ...notification,
      status: 'unread',
      createdAt: Timestamp.now(),
    };

    const docRef = await addDoc(notificationsRef, newNotification);
    console.log('✅ Payment notification created:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('❌ Error creating payment notification:', error);
    throw error;
  }
};

/**
 * Create notification when payment is recorded
 */
export const notifyPaymentReceived = async (paymentData: {
  schoolId: string;
  studentId: string;
  studentName: string;
  paymentId: string;
  amount: number;
  paidAmount: number;
  feeName: string;
  status: string;
}): Promise<string> => {
  const isFullPayment = paymentData.paidAmount >= paymentData.amount;
  const remainingAmount = paymentData.amount - paymentData.paidAmount;

  const notification: Omit<PaymentNotification, 'id' | 'createdAt' | 'status'> = {
    schoolId: paymentData.schoolId,
    studentId: paymentData.studentId,
    studentName: paymentData.studentName,
    type: 'payment_received',
    title: '💰 Payment Received',
    message: isFullPayment
      ? `Your payment of $${paymentData.paidAmount.toFixed(2)} for ${paymentData.feeName} has been successfully processed. Payment is complete!`
      : `Your partial payment of $${paymentData.paidAmount.toFixed(2)} for ${paymentData.feeName} has been recorded. Remaining balance: $${remainingAmount.toFixed(2)}.`,
    paymentId: paymentData.paymentId,
    amount: paymentData.paidAmount,
    feeName: paymentData.feeName,
    priority: isFullPayment ? 'medium' : 'high',
  };

  return createPaymentNotification(notification);
};

/**
 * Create notification for overdue payment
 */
export const notifyPaymentOverdue = async (paymentData: {
  schoolId: string;
  studentId: string;
  studentName: string;
  paymentId: string;
  amount: number;
  remainingAmount: number;
  feeName: string;
  dueDate: string;
}): Promise<string> => {
  const notification: Omit<PaymentNotification, 'id' | 'createdAt' | 'status'> = {
    schoolId: paymentData.schoolId,
    studentId: paymentData.studentId,
    studentName: paymentData.studentName,
    type: 'payment_overdue',
    title: '⚠️ Payment Overdue',
    message: `Your payment for ${paymentData.feeName} of $${paymentData.remainingAmount.toFixed(2)} was due on ${new Date(paymentData.dueDate).toLocaleDateString()}. Please make payment as soon as possible.`,
    paymentId: paymentData.paymentId,
    amount: paymentData.remainingAmount,
    feeName: paymentData.feeName,
    priority: 'high',
  };

  return createPaymentNotification(notification);
};

/**
 * Create payment reminder notification
 */
export const notifyPaymentReminder = async (paymentData: {
  schoolId: string;
  studentId: string;
  studentName: string;
  paymentId: string;
  amount: number;
  remainingAmount: number;
  feeName: string;
  dueDate: string;
}): Promise<string> => {
  const notification: Omit<PaymentNotification, 'id' | 'createdAt' | 'status'> = {
    schoolId: paymentData.schoolId,
    studentId: paymentData.studentId,
    studentName: paymentData.studentName,
    type: 'payment_reminder',
    title: '🔔 Payment Reminder',
    message: `Reminder: Your payment for ${paymentData.feeName} of $${paymentData.remainingAmount.toFixed(2)} is due on ${new Date(paymentData.dueDate).toLocaleDateString()}.`,
    paymentId: paymentData.paymentId,
    amount: paymentData.remainingAmount,
    feeName: paymentData.feeName,
    priority: 'medium',
  };

  return createPaymentNotification(notification);
};

/**
 * Get all notifications for a student
 */
export const getStudentNotifications = async (
  studentId: string,
  limitCount: number = 50
): Promise<PaymentNotification[]> => {
  try {
    const notificationsRef = collection(db, 'notifications');
    const q = query(
      notificationsRef,
      where('studentId', '==', studentId),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as PaymentNotification[];
  } catch (error) {
    console.error('Error fetching student notifications:', error);
    throw error;
  }
};

/**
 * Get unread notifications count for a student
 */
export const getUnreadNotificationsCount = async (studentId: string): Promise<number> => {
  try {
    const notificationsRef = collection(db, 'notifications');
    const q = query(
      notificationsRef,
      where('studentId', '==', studentId),
      where('status', '==', 'unread')
    );

    const snapshot = await getDocs(q);
    return snapshot.size;
  } catch (error) {
    console.error('Error fetching unread notifications count:', error);
    return 0;
  }
};

/**
 * Mark notification as read
 */
export const markNotificationAsRead = async (notificationId: string): Promise<void> => {
  try {
    const notificationRef = doc(db, 'notifications', notificationId);
    await updateDoc(notificationRef, {
      status: 'read',
      readAt: Timestamp.now(),
    });
    console.log('✅ Notification marked as read:', notificationId);
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
};

/**
 * Mark all notifications as read for a student
 */
export const markAllNotificationsAsRead = async (studentId: string): Promise<void> => {
  try {
    const notificationsRef = collection(db, 'notifications');
    const q = query(
      notificationsRef,
      where('studentId', '==', studentId),
      where('status', '==', 'unread')
    );

    const snapshot = await getDocs(q);
    
    const updatePromises = snapshot.docs.map((docSnapshot) =>
      updateDoc(doc(db, 'notifications', docSnapshot.id), {
        status: 'read',
        readAt: Timestamp.now(),
      })
    );

    await Promise.all(updatePromises);
    console.log(`✅ Marked ${snapshot.size} notifications as read`);
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    throw error;
  }
};

export default {
  createPaymentNotification,
  notifyPaymentReceived,
  notifyPaymentOverdue,
  notifyPaymentReminder,
  getStudentNotifications,
  getUnreadNotificationsCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
};
