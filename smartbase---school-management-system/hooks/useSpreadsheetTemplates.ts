import { useState, useEffect } from 'react';
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../src/config/firebase';
import { CanvasElement } from '../types/academics';
import { serializeElementsForFirestore, deserializeElementsFromFirestore } from '../utils/firestoreElementSerializer';

export interface SpreadsheetTemplate {
  id: string;
  schoolId: string;
  name: string;
  type: 'student' | 'master';
  elements: CanvasElement[];
  previewImage?: string;
  createdBy: string;
  createdByName?: string;
  createdAt: string;
  updatedAt?: string;
  isActive: boolean;
  isDraft?: boolean; // Draft templates that haven't been finalized
  visibility?: 'visible' | 'blocked'; // Controls teacher access
}

interface UseSpreadsheetTemplatesOptions {
  schoolId?: string | null;
  type?: 'student' | 'master';
  isActive?: boolean;
  realtime?: boolean;
}

export const useSpreadsheetTemplates = (
  options: UseSpreadsheetTemplatesOptions = {}
) => {
  const [templates, setTemplates] = useState<SpreadsheetTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!options.schoolId) {
      setTemplates([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const templatesRef = collection(db, 'spreadsheetTemplates');
    let q = query(templatesRef, where('schoolId', '==', options.schoolId));

    if (options.type) {
      q = query(q, where('type', '==', options.type));
    }

    if (options.isActive !== undefined) {
      q = query(q, where('isActive', '==', options.isActive));
    }

    // Note: orderBy removed to avoid composite index requirement
    // Templates will be displayed in document ID order

    if (options.realtime) {
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const templatesData = snapshot.docs.map((doc) => {
            const data = doc.data();
            // Deserialize table elements (converts serialized nested arrays back)
            const elements = deserializeElementsFromFirestore(data.elements || []);
            
            return {
              id: doc.id,
              ...data,
              elements,
              createdAt:
                data.createdAt instanceof Timestamp
                  ? data.createdAt.toDate().toISOString()
                  : data.createdAt,
              updatedAt:
                data.updatedAt instanceof Timestamp
                  ? data.updatedAt.toDate().toISOString()
                  : data.updatedAt,
            };
          }) as SpreadsheetTemplate[];
          setTemplates(templatesData);
          setLoading(false);
        },
        (err) => {
          console.error('Error fetching spreadsheet templates:', err);
          setError(err as Error);
          setLoading(false);
        }
      );

      return () => {
        unsubscribe();
      };
    } else {
      let isMounted = true;

      getDocs(q)
        .then((snapshot) => {
          if (!isMounted) return;

          const templatesData = snapshot.docs.map((doc) => {
            const data = doc.data();
            // Deserialize table elements (converts serialized nested arrays back)
            const elements = deserializeElementsFromFirestore(data.elements || []);
            
            return {
              id: doc.id,
              ...data,
              elements,
              createdAt:
                data.createdAt instanceof Timestamp
                  ? data.createdAt.toDate().toISOString()
                  : data.createdAt,
              updatedAt:
                data.updatedAt instanceof Timestamp
                  ? data.updatedAt.toDate().toISOString()
                  : data.updatedAt,
            };
          }) as SpreadsheetTemplate[];
          setTemplates(templatesData);
          setLoading(false);
        })
        .catch((err) => {
          if (!isMounted) return;

          console.error('Error fetching spreadsheet templates:', err);
          setError(err as Error);
          setLoading(false);
        });

      return () => {
        isMounted = false;
      };
    }
  }, [options.schoolId, options.type, options.isActive, options.realtime]);

  const createTemplate = async (
    templateData: Omit<SpreadsheetTemplate, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<string> => {
    try {
      const templatesRef = collection(db, 'spreadsheetTemplates');
      
      // Serialize table elements to avoid nested array issues
      const serializedElements = serializeElementsForFirestore(templateData.elements);
      
      const docRef = await addDoc(templatesRef, {
        ...templateData,
        elements: serializedElements,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return docRef.id;
    } catch (err) {
      console.error('Error creating spreadsheet template:', err);
      throw err;
    }
  };

  const updateTemplate = async (
    templateId: string,
    updates: Partial<SpreadsheetTemplate>
  ): Promise<void> => {
    try {
      const templateRef = doc(db, 'spreadsheetTemplates', templateId);
      
      // Serialize table elements if present
      let serializedUpdates = { ...updates };
      if (updates.elements) {
        serializedUpdates.elements = serializeElementsForFirestore(updates.elements) as any;
      }
      
      await updateDoc(templateRef, {
        ...serializedUpdates,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error('Error updating spreadsheet template:', err);
      throw err;
    }
  };

  const deleteTemplate = async (templateId: string): Promise<void> => {
    try {
      const templateRef = doc(db, 'spreadsheetTemplates', templateId);
      await deleteDoc(templateRef);
    } catch (err) {
      console.error('Error deleting spreadsheet template:', err);
      throw err;
    }
  };

  const deactivateTemplate = async (templateId: string): Promise<void> => {
    return updateTemplate(templateId, { isActive: false });
  };

  const activateTemplate = async (templateId: string): Promise<void> => {
    return updateTemplate(templateId, { isActive: true });
  };

  return {
    templates,
    loading,
    error,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    deactivateTemplate,
    activateTemplate,
  };
};
