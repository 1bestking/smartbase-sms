import { db } from '../src/config/firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc, query, where, getDocs, onSnapshot, Timestamp, orderBy } from 'firebase/firestore';
import { Announcement } from '../types';
import NotificationService, { UserRole } from './notificationService';
import toast from 'react-hot-toast';

export interface ScheduledAnnouncementData {
  title: string;
  content: string;
  scheduledFor: string; // ISO timestamp
  targetType: 'roles' | 'fee-based' | 'custom';
  targetRoles?: UserRole[];
  targetGrades?: number[] | 'all';
  targetFeeId?: string;
  targetFeeName?: string;
  targetStudentIds?: string[];
  schoolId: string;
  createdBy: string;
  createdByName: string;
}

/**
 * Create a scheduled announcement
 */
export const createScheduledAnnouncement = async (
  data: ScheduledAnnouncementData
): Promise<string> => {
  try {
    const announcementsRef = collection(db, 'scheduledAnnouncements');
    
    const scheduledAnnouncement = {
      ...data,
      status: 'scheduled',
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    const docRef = await addDoc(announcementsRef, scheduledAnnouncement);
    console.log('Scheduled announcement created:', docRef.id);
    
    return docRef.id;
  } catch (error) {
    console.error('Error creating scheduled announcement:', error);
    throw error;
  }
};

/**
 * Get all scheduled announcements for a school
 */
export const getScheduledAnnouncements = async (
  schoolId: string,
  status?: 'scheduled' | 'published' | 'cancelled'
): Promise<Announcement[]> => {
  try {
    const announcementsRef = collection(db, 'scheduledAnnouncements');
    let q = query(
      announcementsRef,
      where('schoolId', '==', schoolId),
      orderBy('scheduledFor', 'asc')
    );

    if (status) {
      q = query(q, where('status', '==', status));
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      date: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
    })) as Announcement[];
  } catch (error) {
    console.error('Error fetching scheduled announcements:', error);
    throw error;
  }
};

/**
 * Listen to scheduled announcements in real-time
 */
export const subscribeToScheduledAnnouncements = (
  schoolId: string,
  callback: (announcements: Announcement[]) => void
): (() => void) => {
  const announcementsRef = collection(db, 'scheduledAnnouncements');
  const q = query(
    announcementsRef,
    where('schoolId', '==', schoolId),
    orderBy('scheduledFor', 'asc')
  );

  return onSnapshot(q, (snapshot) => {
    const announcements = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      date: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
    })) as Announcement[];
    
    callback(announcements);
  });
};

/**
 * Publish a scheduled announcement immediately or update status
 */
export const publishScheduledAnnouncement = async (
  announcementId: string,
  announcementData: Announcement
): Promise<{ success: boolean; notificationCount: number }> => {
  try {
    console.log('Publishing scheduled announcement:', announcementId);
    
    // Determine target recipients
    let targetRoles: UserRole[] = [];
    let targetGrades: number[] | 'all' = 'all';
    let targetStudentIds: string[] | undefined;

    if (announcementData.targetType === 'roles') {
      targetRoles = (announcementData.targetRoles as UserRole[]) || [];
      targetGrades = announcementData.targetGrades || 'all';
    } else if (announcementData.targetType === 'fee-based' || announcementData.targetType === 'custom') {
      // For fee-based or custom, target specific students
      targetStudentIds = announcementData.targetStudentIds || [];
      targetRoles = ['student']; // Fee-based always targets students
    }

    // Send announcement notification
    const result = await NotificationService.sendAnnouncement({
      schoolId: announcementData.schoolId!,
      title: announcementData.title,
      content: announcementData.content,
      createdBy: announcementData.createdBy!,
      targetRoles: targetRoles,
      studentGrades: targetGrades,
      targetStudentIds: targetStudentIds,
      priority: 'medium',
    });

    // Update announcement status to published
    const announcementRef = doc(db, 'scheduledAnnouncements', announcementId);
    await updateDoc(announcementRef, {
      status: 'published',
      publishedAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });

    console.log(`Scheduled announcement published to ${result.notificationCount} users`);
    return { success: true, notificationCount: result.notificationCount };
  } catch (error) {
    console.error('Error publishing scheduled announcement:', error);
    throw error;
  }
};

/**
 * Cancel a scheduled announcement
 */
export const cancelScheduledAnnouncement = async (announcementId: string): Promise<void> => {
  try {
    const announcementRef = doc(db, 'scheduledAnnouncements', announcementId);
    await updateDoc(announcementRef, {
      status: 'cancelled',
      updatedAt: Timestamp.now(),
    });
    console.log('Scheduled announcement cancelled:', announcementId);
  } catch (error) {
    console.error('Error cancelling scheduled announcement:', error);
    throw error;
  }
};

/**
 * Delete a scheduled announcement
 */
export const deleteScheduledAnnouncement = async (announcementId: string): Promise<void> => {
  try {
    const announcementRef = doc(db, 'scheduledAnnouncements', announcementId);
    await deleteDoc(announcementRef);
    console.log('Scheduled announcement deleted:', announcementId);
  } catch (error) {
    console.error('Error deleting scheduled announcement:', error);
    throw error;
  }
};

/**
 * Check for due scheduled announcements and publish them
 * This should be called periodically (e.g., every minute)
 */
export const processScheduledAnnouncements = async (schoolId: string): Promise<void> => {
  try {
    const now = new Date().toISOString();
    const announcementsRef = collection(db, 'scheduledAnnouncements');
    const q = query(
      announcementsRef,
      where('schoolId', '==', schoolId),
      where('status', '==', 'scheduled')
    );

    const snapshot = await getDocs(q);
    const dueAnnouncements = snapshot.docs.filter(doc => {
      const scheduledFor = doc.data().scheduledFor;
      return scheduledFor && scheduledFor <= now;
    });

    console.log(`Found ${dueAnnouncements.length} due announcements to publish`);

    for (const announcementDoc of dueAnnouncements) {
      try {
        const announcementData = {
          id: announcementDoc.id,
          ...announcementDoc.data(),
        } as Announcement;

        await publishScheduledAnnouncement(announcementDoc.id, announcementData);
      } catch (error) {
        console.error(`Error publishing announcement ${announcementDoc.id}:`, error);
      }
    }
  } catch (error) {
    console.error('Error processing scheduled announcements:', error);
    throw error;
  }
};

/**
 * Update a scheduled announcement
 */
export const updateScheduledAnnouncement = async (
  announcementId: string,
  updates: Partial<ScheduledAnnouncementData>
): Promise<void> => {
  try {
    const announcementRef = doc(db, 'scheduledAnnouncements', announcementId);
    await updateDoc(announcementRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    });
    console.log('Scheduled announcement updated:', announcementId);
  } catch (error) {
    console.error('Error updating scheduled announcement:', error);
    throw error;
  }
};
