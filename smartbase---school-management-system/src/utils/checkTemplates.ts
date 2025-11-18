import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';

export async function checkTemplates(schoolId: string) {
  console.log('=== DIAGNOSTIC: Checking Templates ===');
  console.log('School ID:', schoolId);
  
  try {
    // Query 1: All templates for this school
    const allQuery = query(
      collection(db, 'spreadsheetTemplates'),
      where('schoolId', '==', schoolId)
    );
    const allSnapshot = await getDocs(allQuery);
    console.log('Total templates in school:', allSnapshot.size);
    
    allSnapshot.docs.forEach(doc => {
      const data = doc.data();
      console.log('Template:', {
        id: doc.id,
        name: data.name,
        type: data.type,
        isActive: data.isActive,
        visibility: data.visibility,
        schoolId: data.schoolId
      });
    });
    
    // Query 2: Only active templates
    const activeQuery = query(
      collection(db, 'spreadsheetTemplates'),
      where('schoolId', '==', schoolId),
      where('isActive', '==', true)
    );
    const activeSnapshot = await getDocs(activeQuery);
    console.log('Active templates:', activeSnapshot.size);
    
    console.log('=====================================');
  } catch (error) {
    console.error('Error checking templates:', error);
  }
}
