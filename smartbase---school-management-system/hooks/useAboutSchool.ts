import { useState, useEffect } from 'react';
import { 
  collection, 
  doc, 
  onSnapshot, 
  updateDoc, 
  setDoc, 
  query, 
  where, 
  orderBy,
  DocumentData 
} from 'firebase/firestore';
import { db } from '../src/config/firebase';
import { AboutSchoolSection, AboutSchoolFile } from '../types';

interface UseAboutSchoolOptions {
  schoolId?: string | null;
}

interface UseAboutSchoolReturn {
  sections: AboutSchoolSection[];
  loading: boolean;
  error: string | null;
  updateSection: (sectionId: string, updates: Partial<AboutSchoolSection>) => Promise<void>;
  createSection: (section: Omit<AboutSchoolSection, 'id'>) => Promise<void>;
  deleteSection: (sectionId: string) => Promise<void>;
  addFile: (sectionId: string, file: AboutSchoolFile) => Promise<void>;
  removeFile: (sectionId: string, fileId: string) => Promise<void>;
  toggleFileDownload: (sectionId: string, fileId: string) => Promise<void>;
}

export function useAboutSchool(options: UseAboutSchoolOptions = {}): UseAboutSchoolReturn {
  const { schoolId } = options;
  const [sections, setSections] = useState<AboutSchoolSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!schoolId) {
      setLoading(false);
      setSections([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const sectionsRef = collection(db, 'schools', schoolId, 'aboutSchool');
      const q = query(sectionsRef, orderBy('order', 'asc'));

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const sectionsData: AboutSchoolSection[] = [];
          snapshot.forEach((doc) => {
            sectionsData.push({
              id: doc.id,
              ...doc.data()
            } as AboutSchoolSection);
          });
          setSections(sectionsData);
          setLoading(false);
        },
        (err) => {
          console.error('Error fetching about school sections:', err);
          setError(err.message);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch (err: any) {
      console.error('Error setting up about school listener:', err);
      setError(err.message);
      setLoading(false);
    }
  }, [schoolId]);

  const updateSection = async (sectionId: string, updates: Partial<AboutSchoolSection>) => {
    if (!schoolId) {
      throw new Error('No school ID provided');
    }

    try {
      const sectionRef = doc(db, 'schools', schoolId, 'aboutSchool', sectionId);
      
      // Filter out undefined values
      const filteredUpdates = Object.entries(updates).reduce((acc, [key, value]) => {
        if (value !== undefined) {
          acc[key] = value;
        }
        return acc;
      }, {} as any);

      filteredUpdates.updatedAt = new Date().toISOString();

      await updateDoc(sectionRef, filteredUpdates);
    } catch (err: any) {
      console.error('Error updating section:', err);
      throw err;
    }
  };

  const createSection = async (section: Omit<AboutSchoolSection, 'id'>) => {
    if (!schoolId) {
      throw new Error('No school ID provided');
    }

    try {
      const sectionsRef = collection(db, 'schools', schoolId, 'aboutSchool');
      const newSectionRef = doc(sectionsRef);
      
      await setDoc(newSectionRef, {
        ...section,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    } catch (err: any) {
      console.error('Error creating section:', err);
      throw err;
    }
  };

  const deleteSection = async (sectionId: string) => {
    if (!schoolId) {
      throw new Error('No school ID provided');
    }

    try {
      const sectionRef = doc(db, 'schools', schoolId, 'aboutSchool', sectionId);
      await updateDoc(sectionRef, {
        isVisible: false,
        updatedAt: new Date().toISOString()
      });
    } catch (err: any) {
      console.error('Error deleting section:', err);
      throw err;
    }
  };

  const addFile = async (sectionId: string, file: AboutSchoolFile) => {
    if (!schoolId) {
      throw new Error('No school ID provided');
    }

    try {
      const section = sections.find(s => s.id === sectionId);
      if (!section) throw new Error('Section not found');

      const updatedFiles = [...section.files, file];
      await updateSection(sectionId, { files: updatedFiles });
    } catch (err: any) {
      console.error('Error adding file:', err);
      throw err;
    }
  };

  const removeFile = async (sectionId: string, fileId: string) => {
    if (!schoolId) {
      throw new Error('No school ID provided');
    }

    try {
      const section = sections.find(s => s.id === sectionId);
      if (!section) throw new Error('Section not found');

      const updatedFiles = section.files.filter(f => f.id !== fileId);
      await updateSection(sectionId, { files: updatedFiles });
    } catch (err: any) {
      console.error('Error removing file:', err);
      throw err;
    }
  };

  const toggleFileDownload = async (sectionId: string, fileId: string) => {
    if (!schoolId) {
      throw new Error('No school ID provided');
    }

    try {
      const section = sections.find(s => s.id === sectionId);
      if (!section) throw new Error('Section not found');

      const updatedFiles = section.files.map(f =>
        f.id === fileId ? { ...f, allowDownload: !f.allowDownload } : f
      );
      await updateSection(sectionId, { files: updatedFiles });
    } catch (err: any) {
      console.error('Error toggling file download:', err);
      throw err;
    }
  };

  return {
    sections,
    loading,
    error,
    updateSection,
    createSection,
    deleteSection,
    addFile,
    removeFile,
    toggleFileDownload
  };
}
