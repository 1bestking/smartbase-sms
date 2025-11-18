import { db } from '../config/firebase';
import admin from 'firebase-admin';
import crypto from 'crypto';

interface CreateSchoolData {
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  contactEmail: string;
  contactPhone: string;
}

export const superAdminService = {
  /**
   * Create a new school
   */
  async createSchool(
    data: CreateSchoolData,
    createdBy: { uid: string; role: string }
  ): Promise<any> {
    try {
      // Only super admin can create schools
      if (createdBy.role !== 'super-admin') {
        throw new Error('Only super admin can create schools');
      }

      // Check if school with same name exists
      const existingSchool = await db
        .collection('schools')
        .where('name', '==', data.name)
        .get();

      if (!existingSchool.empty) {
        throw new Error('School with this name already exists');
      }

      // Create school document
      const schoolRef = db.collection('schools').doc();
      const schoolId = schoolRef.id;

      const newSchool = {
        id: schoolId,
        name: data.name,
        address: data.address,
        city: data.city,
        state: data.state,
        country: data.country,
        postalCode: data.postalCode,
        contactEmail: data.contactEmail,
        contactPhone: data.contactPhone,
        status: 'active',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        createdBy: createdBy.uid,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      };

      await schoolRef.set(newSchool);

      // Create audit log
      await db.collection('auditLogs').add({
        action: 'SCHOOL_CREATED',
        performedBy: createdBy.uid,
        schoolId,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        details: {
          schoolName: data.name,
        },
      });

      return {
        id: schoolId,
        ...data,
        status: 'active',
      };
    } catch (error) {
      console.error('Create school error:', error);
      throw error;
    }
  },

  /**
   * Get all schools
   */
  async getAllSchools(
    requestedBy: { uid: string; role: string },
    filters?: { status?: string }
  ): Promise<any[]> {
    try {
      // Only super admin can view all schools
      if (requestedBy.role !== 'super-admin') {
        throw new Error('Only super admin can view all schools');
      }

      let query = db.collection('schools');

      if (filters?.status) {
        query = query.where('status', '==', filters.status) as any;
      }

      const snapshot = await query.get();

      return snapshot.docs.map((doc) => {
        const data = doc.data();
        return { id: doc.id, ...data };
      });
    } catch (error) {
      console.error('Get all schools error:', error);
      throw error;
    }
  },

  /**
   * Update school details
   */
  async updateSchool(
    schoolId: string,
    updateData: Partial<CreateSchoolData>,
    updatedBy: { uid: string; role: string }
  ): Promise<any> {
    try {
      // Only super admin can update schools
      if (updatedBy.role !== 'super-admin') {
        throw new Error('Only super admin can update schools');
      }

      const schoolDoc = await db.collection('schools').doc(schoolId).get();

      if (!schoolDoc.exists) {
        throw new Error('School not found');
      }

      // Update school
      await db
        .collection('schools')
        .doc(schoolId)
        .update({
          ...updateData,
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedBy: updatedBy.uid,
        });

      // Create audit log
      await db.collection('auditLogs').add({
        action: 'SCHOOL_UPDATED',
        performedBy: updatedBy.uid,
        schoolId,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        details: updateData,
      });

      const updatedSchool = await db.collection('schools').doc(schoolId).get();
      return { id: schoolId, ...updatedSchool.data() };
    } catch (error) {
      console.error('Update school error:', error);
      throw error;
    }
  },

  /**
   * Toggle school status (suspend/activate)
   */
  async toggleSchoolStatus(
    schoolId: string,
    status: 'active' | 'suspended',
    reason: string,
    performedBy: { uid: string; role: string }
  ): Promise<void> {
    try {
      // Only super admin can change school status
      if (performedBy.role !== 'super-admin') {
        throw new Error('Only super admin can change school status');
      }

      const schoolDoc = await db.collection('schools').doc(schoolId).get();

      if (!schoolDoc.exists) {
        throw new Error('School not found');
      }

      // Update status
      const updateData = {
        status,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedBy: performedBy.uid,
      } as any;

      if (status === 'suspended') {
        updateData.suspendedAt = admin.firestore.FieldValue.serverTimestamp();
        updateData.suspensionReason = reason;
      } else {
        updateData.suspendedAt = null;
        updateData.suspensionReason = null;
      }

      await db.collection('schools').doc(schoolId).update(updateData);

      // If suspending, block all users from this school
      if (status === 'suspended') {
        const usersSnapshot = await db
          .collection('users')
          .where('schoolId', '==', schoolId)
          .get();

        const batch = db.batch();
        usersSnapshot.docs.forEach((doc) => {
          if (doc.data().role !== 'super-admin') {
            batch.update(doc.ref, {
              status: 'blocked',
              refreshTokens: [],
            });
          }
        });
        await batch.commit();
      }

      // Create audit log
      await db.collection('auditLogs').add({
        action: status === 'suspended' ? 'SCHOOL_SUSPENDED' : 'SCHOOL_ACTIVATED',
        performedBy: performedBy.uid,
        schoolId,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        details: {
          reason: status === 'suspended' ? reason : 'School activated',
        },
      });
    } catch (error) {
      console.error('Toggle school status error:', error);
      throw error;
    }
  },

  /**
   * Delete school
   */
  async deleteSchool(
    schoolId: string,
    reason: string,
    deletedBy: { uid: string; role: string }
  ): Promise<void> {
    try {
      // Only super admin can delete schools
      if (deletedBy.role !== 'super-admin') {
        throw new Error('Only super admin can delete schools');
      }

      const schoolDoc = await db.collection('schools').doc(schoolId).get();

      if (!schoolDoc.exists) {
        throw new Error('School not found');
      }

      const schoolData = schoolDoc.data();

      // Create audit log before deletion
      await db.collection('auditLogs').add({
        action: 'SCHOOL_DELETED',
        performedBy: deletedBy.uid,
        schoolId,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        details: {
          schoolName: schoolData?.name,
          reason,
        },
      });

      // Soft delete all users from this school
      const usersSnapshot = await db
        .collection('users')
        .where('schoolId', '==', schoolId)
        .get();

      const batch = db.batch();
      usersSnapshot.docs.forEach((doc) => {
        if (doc.data().role !== 'super-admin') {
          batch.update(doc.ref, {
            status: 'deleted',
            deletedAt: admin.firestore.FieldValue.serverTimestamp(),
            refreshTokens: [],
          });
        }
      });
      await batch.commit();

      // Soft delete school
      await db.collection('schools').doc(schoolId).update({
        status: 'deleted',
        deletedAt: admin.firestore.FieldValue.serverTimestamp(),
        deletedBy: deletedBy.uid,
        deletionReason: reason,
      });
    } catch (error) {
      console.error('Delete school error:', error);
      throw error;
    }
  },
};
