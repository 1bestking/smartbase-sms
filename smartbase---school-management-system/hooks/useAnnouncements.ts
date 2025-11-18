import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  Timestamp
} from 'firebase/firestore';
import { db } from '../src/config/firebase';

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  schoolId: string;
  createdBy: string;
  targetAudience?: string[];
  priority?: 'low' | 'medium' | 'high';
}

interface UseAnnouncementsOptions {
  schoolId?: string | null;
}

interface UseAnnouncementsReturn {
  announcements: Announcement[];
  loading: boolean;
  error: string | null;
  addAnnouncement: (announcement: Omit<Announcement, 'id'>) => Promise<void>;
  updateAnnouncement: (id: string, updates: Partial<Announcement>) => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;
}

export function useAnnouncements(options: UseAnnouncementsOptions = {}): UseAnnouncementsReturn {
  const { schoolId } = options;
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!schoolId) {
      setLoading(false);
      setAnnouncements([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const announcementsRef = collection(db, 'announcements');
      const q = query(
        announcementsRef,
        where('schoolId', '==', schoolId),
        orderBy('date', 'desc')
      );

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const announcementsList: Announcement[] = [];
          
          snapshot.forEach((doc) => {
            const data = doc.data();
            announcementsList.push({
              id: doc.id,
              title: data.title,
              content: data.content,
              date: data.date,
              schoolId: data.schoolId,
              createdBy: data.createdBy,
              targetAudience: data.targetAudience,
              priority: data.priority
            });
          });

          setAnnouncements(announcementsList);
          setLoading(false);
        },
        (err) => {
          console.error('Error fetching announcements:', err);
          setError(err.message);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch (err: any) {
      console.error('Error setting up announcements listener:', err);
      setError(err.message);
      setLoading(false);
    }
  }, [schoolId]);

  const addAnnouncement = async (announcement: Omit<Announcement, 'id'>) => {
    try {
      await addDoc(collection(db, 'announcements'), {
        ...announcement,
        createdAt: Timestamp.now()
      });
    } catch (err: any) {
      console.error('Error adding announcement:', err);
      throw err;
    }
  };

  const updateAnnouncement = async (id: string, updates: Partial<Announcement>) => {
    try {
      const announcementRef = doc(db, 'announcements', id);
      await updateDoc(announcementRef, {
        ...updates,
        updatedAt: Timestamp.now()
      });
    } catch (err: any) {
      console.error('Error updating announcement:', err);
      throw err;
    }
  };

  const deleteAnnouncement = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'announcements', id));
    } catch (err: any) {
      console.error('Error deleting announcement:', err);
      throw err;
    }
  };

  return {
    announcements,
    loading,
    error,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement
  };
}
