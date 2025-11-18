import { useState, useEffect } from 'react';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from '../src/config/firebase';
import { SchoolProfile } from '../types';

interface UseSchoolProfileOptions {
  schoolId?: string | null;
}

interface UseSchoolProfileReturn {
  schoolProfile: SchoolProfile | null;
  loading: boolean;
  error: string | null;
  updateSchoolProfile: (updates: Partial<SchoolProfile>) => Promise<void>;
}

export function useSchoolProfile(options: UseSchoolProfileOptions = {}): UseSchoolProfileReturn {
  const { schoolId } = options;
  const [schoolProfile, setSchoolProfile] = useState<SchoolProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!schoolId) {
      setLoading(false);
      setSchoolProfile(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const schoolRef = doc(db, 'schools', schoolId);

      const unsubscribe = onSnapshot(
        schoolRef,
        (doc) => {
          if (doc.exists()) {
            const data = doc.data();
            setSchoolProfile({
              id: doc.id,
              name: data.name,
              address: data.address,
              contactEmail: data.contactEmail,
              contactPhone: data.contactPhone,
              logo: data.logo,
              description: data.description,
              mission: data.mission,
              vision: data.vision,
              principalName: data.principalName,
              establishedYear: data.establishedYear,
              website: data.website,
              socialMedia: data.socialMedia,
              colors: data.colors,
              motto: data.motto
            } as SchoolProfile);
          } else {
            setSchoolProfile(null);
          }
          setLoading(false);
        },
        (err) => {
          console.error('Error fetching school profile:', err);
          setError(err.message);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch (err: any) {
      console.error('Error setting up school profile listener:', err);
      setError(err.message);
      setLoading(false);
    }
  }, [schoolId]);

  const updateSchoolProfile = async (updates: Partial<SchoolProfile>) => {
    if (!schoolId) {
      throw new Error('No school ID provided');
    }

    try {
      // Filter out undefined values as Firestore doesn't accept them
      const filteredUpdates = Object.entries(updates).reduce((acc, [key, value]) => {
        if (value !== undefined) {
          acc[key] = value;
        }
        return acc;
      }, {} as any);

      const schoolRef = doc(db, 'schools', schoolId);
      await updateDoc(schoolRef, filteredUpdates);
    } catch (err: any) {
      console.error('Error updating school profile:', err);
      throw err;
    }
  };

  return {
    schoolProfile,
    loading,
    error,
    updateSchoolProfile
  };
}
