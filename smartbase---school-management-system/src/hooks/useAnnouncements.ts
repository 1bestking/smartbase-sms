import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  doc, 
  updateDoc,
  deleteDoc,
  addDoc,
  Timestamp,
  orderBy 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useToast } from '../components/ui/Toast';

interface Announcement {
  id: string;
  schoolId: string;
  title: string;
  content: string;
  type: 'general' | 'urgent' | 'event' | 'holiday' | 'exam';
  priority: 'low' | 'medium' | 'high';
  targetAudience: ('all' | 'students' | 'teachers' | 'parents' | 'staff')[];
  publishedBy: string;
  publishedByName: string;
  startDate: string;
  endDate?: string;
  attachments?: string[];
  status: 'draft' | 'published' | 'archived';
  createdAt: any;
  updatedAt: any;
}

interface UseAnnouncementsOptions {
  schoolId: string;
  targetAudience?: string;
  status?: 'draft' | 'published' | 'archived';
  realtime?: boolean;
}

export const useAnnouncements = (options: UseAnnouncementsOptions) => {
  const { schoolId, targetAudience, status = 'published', realtime = true } = options;
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  useEffect(() => {
    if (!realtime) {
      setLoading(false);
      return;
    }

    const announcementsRef = collection(db, 'announcements');
    let q = query(
      announcementsRef,
      where('schoolId', '==', schoolId),
      where('status', '==', status),
      orderBy('createdAt', 'desc')
    );

    if (targetAudience) {
      q = query(q, where('targetAudience', 'array-contains', targetAudience));
    }

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const announcementsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Announcement[];

        // Filter by date range
        const currentDate = new Date().toISOString().split('T')[0];
        const activeAnnouncements = announcementsData.filter((ann) => {
          if (ann.startDate > currentDate) return false;
          if (ann.endDate && ann.endDate < currentDate) return false;
          return true;
        });

        setAnnouncements(activeAnnouncements);
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching announcements:', err);
        setError(err.message);
        setLoading(false);
        toast.error('Failed to load announcements');
      }
    );

    return () => unsubscribe();
  }, [schoolId, targetAudience, status, realtime]);

  const createAnnouncement = async (
    announcementData: Omit<Announcement, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    try {
      const announcementsRef = collection(db, 'announcements');
      const newAnnouncement = {
        ...announcementData,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      const docRef = await addDoc(announcementsRef, newAnnouncement);
      toast.success('Announcement created successfully');
      return { id: docRef.id, ...newAnnouncement };
    } catch (err: any) {
      console.error('Error creating announcement:', err);
      toast.error('Failed to create announcement');
      throw err;
    }
  };

  const updateAnnouncement = async (
    announcementId: string,
    updates: Partial<Announcement>
  ) => {
    try {
      const announcementRef = doc(db, 'announcements', announcementId);
      await updateDoc(announcementRef, {
        ...updates,
        updatedAt: Timestamp.now(),
      });

      toast.success('Announcement updated successfully');
      
      setAnnouncements((prev) =>
        prev.map((ann) =>
          ann.id === announcementId ? { ...ann, ...updates } : ann
        )
      );
    } catch (err: any) {
      console.error('Error updating announcement:', err);
      toast.error('Failed to update announcement');
      throw err;
    }
  };

  const deleteAnnouncement = async (announcementId: string) => {
    try {
      const announcementRef = doc(db, 'announcements', announcementId);
      await deleteDoc(announcementRef);
      
      toast.success('Announcement deleted successfully');
      setAnnouncements((prev) => prev.filter((ann) => ann.id !== announcementId));
    } catch (err: any) {
      console.error('Error deleting announcement:', err);
      toast.error('Failed to delete announcement');
      throw err;
    }
  };

  const publishAnnouncement = async (announcementId: string) => {
    try {
      await updateAnnouncement(announcementId, { status: 'published' });
      toast.success('Announcement published successfully');
    } catch (err: any) {
      console.error('Error publishing announcement:', err);
      toast.error('Failed to publish announcement');
      throw err;
    }
  };

  const archiveAnnouncement = async (announcementId: string) => {
    try {
      await updateAnnouncement(announcementId, { status: 'archived' });
      toast.success('Announcement archived successfully');
    } catch (err: any) {
      console.error('Error archiving announcement:', err);
      toast.error('Failed to archive announcement');
      throw err;
    }
  };

  return {
    announcements,
    loading,
    error,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    publishAnnouncement,
    archiveAnnouncement,
  };
};

export default useAnnouncements;
