import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

const db = admin.firestore();

/**
 * One-time function to update all existing teachers with subjects and gradesAssigned
 * Call this via Firebase Console or HTTP
 */
export const updateAllTeachersWithDefaults = functions.https.onCall(async (data, context) => {
  // Only super admins can run this
  if (!context.auth || context.auth.token.role !== 'superAdmin') {
    throw new functions.https.HttpsError('permission-denied', 'Only super admins can run this function');
  }

  console.log('Starting teacher update process...');

  try {
    // Get all teachers
    const teachersSnapshot = await db.collection('users')
      .where('role', '==', 'teacher')
      .get();

    if (teachersSnapshot.empty) {
      return {
        success: true,
        message: 'No teachers found',
        updated: 0
      };
    }

    const defaultSubjects = ['Mathematics', 'English', 'Science'];
    const defaultGrades = [10, 11, 12];

    let updatedCount = 0;
    let alreadyHasDataCount = 0;

    const batch = db.batch();
    let batchCount = 0;

    for (const doc of teachersSnapshot.docs) {
      const teacherData = doc.data();
      const hasSubjects = Array.isArray(teacherData.subjects) && teacherData.subjects.length > 0;
      const hasGrades = Array.isArray(teacherData.gradesAssigned) && teacherData.gradesAssigned.length > 0;

      if (hasSubjects && hasGrades) {
        alreadyHasDataCount++;
        continue;
      }

      const updates: any = {};
      
      if (!hasSubjects) {
        updates.subjects = defaultSubjects;
      }
      
      if (!hasGrades) {
        updates.gradesAssigned = defaultGrades;
      }

      batch.update(doc.ref, updates);
      updatedCount++;
      batchCount++;

      // Commit every 500 operations (Firestore limit)
      if (batchCount >= 500) {
        await batch.commit();
        batchCount = 0;
      }
    }

    // Commit remaining
    if (batchCount > 0) {
      await batch.commit();
    }

    console.log(`Updated ${updatedCount} teachers`);

    return {
      success: true,
      message: `Updated ${updatedCount} teacher(s) successfully`,
      totalTeachers: teachersSnapshot.size,
      updated: updatedCount,
      alreadyHadData: alreadyHasDataCount
    };

  } catch (error: any) {
    console.error('Error updating teachers:', error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});
