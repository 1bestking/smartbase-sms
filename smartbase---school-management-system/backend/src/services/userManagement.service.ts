import admin from 'firebase-admin';
import { db } from '../config/firebase';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { emailService } from './emailService';

export interface CreateUserData {
  email: string;
  password?: string; // Optional, will be generated if not provided
  firstName: string;
  lastName: string;
  role: 'student' | 'teacher' | 'parent' | 'registration-operator';
  schoolId: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  address?: string;
}

export interface CreateAdminData {
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  schoolId: string;
  phoneNumber?: string;
}

export interface UpdateUserData {
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  address?: string;
}

export const userManagementService = {
  /**
   * Generate random password
   */
  generatePassword(): string {
    return crypto.randomBytes(8).toString('hex'); // 16 character password
  },

  /**
   * Create user by admin or registration operator
   */
  async createUser(
    userData: CreateUserData,
    createdBy: { uid: string; role: string; schoolId: string }
  ): Promise<{ user: any; temporaryPassword: string }> {
    try {
      // Verify creator has permission for this school
      if (createdBy.role !== 'super-admin' && createdBy.schoolId !== userData.schoolId) {
        throw new Error('Cannot create users for different schools');
      }

      // Verify creator role permissions
      const allowedRoles = ['admin', 'registration-operator', 'super-admin'];
      if (!allowedRoles.includes(createdBy.role)) {
        throw new Error('Insufficient permissions to create users');
      }

      // Registration operators cannot create other registration operators
      if (
        createdBy.role === 'registration-operator' &&
        userData.role === 'registration-operator'
      ) {
        throw new Error('Registration operators cannot create other registration operators');
      }

      // Check if user already exists
      const existingUser = await db
        .collection('users')
        .where('email', '==', userData.email)
        .get();

      if (!existingUser.empty) {
        throw new Error('User already exists with this email');
      }

      // Generate password if not provided
      const temporaryPassword = userData.password || this.generatePassword();
      const hashedPassword = await bcrypt.hash(temporaryPassword, 10);

      // Create user in Firebase Authentication
      const authUser = await admin.auth().createUser({
        email: userData.email,
        password: temporaryPassword,
        emailVerified: false,
        disabled: false,
      });

      const userId = authUser.uid;

      // Set custom claims for Firebase Auth
      await admin.auth().setCustomUserClaims(userId, {
        role: userData.role,
        schoolId: userData.schoolId,
      });

      // Create user document in Firestore
      const userRef = db.collection('users').doc(userId);

      const newUser = {
        uid: userId,
        email: userData.email,
        password: hashedPassword,
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: userData.role,
        schoolId: userData.schoolId,
        phoneNumber: userData.phoneNumber || null,
        dateOfBirth: userData.dateOfBirth || null,
        address: userData.address || null,
        status: 'active',
        emailVerified: false,
        passwordChangeRequired: true, // Force password change on first login
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        createdBy: createdBy.uid,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        lastLogin: null,
        refreshTokens: [],
      };

      await userRef.set(newUser);

      // Send welcome email with credentials
      try {
        await emailService.sendWelcomeEmail(
          userData.email,
          userData.firstName,
          temporaryPassword
        );
      } catch (emailError) {
        console.error('Failed to send welcome email:', emailError);
      }

      // Create audit log
      await db.collection('auditLogs').add({
        action: 'USER_CREATED',
        performedBy: createdBy.uid,
        targetUserId: userId,
        targetUserEmail: userData.email,
        schoolId: userData.schoolId,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        details: {
          role: userData.role,
        },
      });

      return {
        user: {
          uid: userId,
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          role: userData.role,
          schoolId: userData.schoolId,
          phoneNumber: userData.phoneNumber,
          status: 'active',
        },
        temporaryPassword,
      };
    } catch (error) {
      console.error('Create user error:', error);
      throw error;
    }
  },

  /**
   * Create school admin (Super admin only)
   */
  async createSchoolAdmin(
    adminData: CreateAdminData,
    createdBy: { uid: string; role: string }
  ): Promise<{ user: any; temporaryPassword: string }> {
    try {
      // Only super admin can create school admins
      if (createdBy.role !== 'super-admin') {
        throw new Error('Only super admin can create school administrators');
      }

      // Check if user already exists
      const existingUser = await db
        .collection('users')
        .where('email', '==', adminData.email)
        .get();

      if (!existingUser.empty) {
        throw new Error('User already exists with this email');
      }

      // Verify school exists
      const schoolDoc = await db.collection('schools').doc(adminData.schoolId).get();
      if (!schoolDoc.exists) {
        throw new Error('School not found');
      }

      // Generate password if not provided
      const temporaryPassword = adminData.password || this.generatePassword();
      const hashedPassword = await bcrypt.hash(temporaryPassword, 10);

      // Create admin user in Firebase Authentication
      const authUser = await admin.auth().createUser({
        email: adminData.email,
        password: temporaryPassword,
        emailVerified: false,
        disabled: false,
      });

      const userId = authUser.uid;

      // Set custom claims for Firebase Auth
      await admin.auth().setCustomUserClaims(userId, {
        role: 'admin',
        schoolId: adminData.schoolId,
      });

      // Create admin user document in Firestore
      const userRef = db.collection('users').doc(userId);

      const newAdmin = {
        uid: userId,
        email: adminData.email,
        password: hashedPassword,
        firstName: adminData.firstName,
        lastName: adminData.lastName,
        role: 'admin',
        schoolId: adminData.schoolId,
        phoneNumber: adminData.phoneNumber || null,
        status: 'active',
        emailVerified: false,
        passwordChangeRequired: true,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        createdBy: createdBy.uid,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        lastLogin: null,
        refreshTokens: [],
      };

      await userRef.set(newAdmin);

      // Send welcome email
      try {
        await emailService.sendWelcomeEmail(
          adminData.email,
          adminData.firstName,
          temporaryPassword
        );
      } catch (emailError) {
        console.error('Failed to send welcome email:', emailError);
      }

      // Create audit log
      await db.collection('auditLogs').add({
        action: 'ADMIN_CREATED',
        performedBy: createdBy.uid,
        targetUserId: userId,
        targetUserEmail: adminData.email,
        schoolId: adminData.schoolId,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
      });

      return {
        user: {
          uid: userId,
          email: adminData.email,
          firstName: adminData.firstName,
          lastName: adminData.lastName,
          role: 'admin',
          schoolId: adminData.schoolId,
          phoneNumber: adminData.phoneNumber,
          status: 'active',
        },
        temporaryPassword,
      };
    } catch (error) {
      console.error('Create admin error:', error);
      throw error;
    }
  },

  /**
   * Update user details
   */
  async updateUser(
    userId: string,
    updateData: UpdateUserData,
    updatedBy: { uid: string; role: string; schoolId: string }
  ): Promise<any> {
    try {
      const userDoc = await db.collection('users').doc(userId).get();

      if (!userDoc.exists) {
        throw new Error('User not found');
      }

      const userData = userDoc.data();

      // Verify permissions
      if (
        updatedBy.role !== 'super-admin' &&
        userData?.schoolId !== updatedBy.schoolId
      ) {
        throw new Error('Cannot update users from different schools');
      }

      // If email is being changed, check if it's available
      if (updateData.email && updateData.email !== userData?.email) {
        const existingUser = await db
          .collection('users')
          .where('email', '==', updateData.email)
          .get();

        if (!existingUser.empty) {
          throw new Error('Email already in use');
        }
      }

      // Update user
      await db
        .collection('users')
        .doc(userId)
        .update({
          ...updateData,
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedBy: updatedBy.uid,
        });

      // Create audit log
      await db.collection('auditLogs').add({
        action: 'USER_UPDATED',
        performedBy: updatedBy.uid,
        targetUserId: userId,
        schoolId: userData?.schoolId,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        details: updateData,
      });

      const updatedUser = await db.collection('users').doc(userId).get();
      return updatedUser.data();
    } catch (error) {
      console.error('Update user error:', error);
      throw error;
    }
  },

  /**
   * Block/Unblock user
   */
  async toggleUserStatus(
    userId: string,
    status: 'active' | 'blocked',
    performedBy: { uid: string; role: string; schoolId: string }
  ): Promise<void> {
    try {
      const userDoc = await db.collection('users').doc(userId).get();

      if (!userDoc.exists) {
        throw new Error('User not found');
      }

      const userData = userDoc.data();

      // Verify permissions
      if (
        performedBy.role !== 'super-admin' &&
        userData?.schoolId !== performedBy.schoolId
      ) {
        throw new Error('Cannot modify users from different schools');
      }

      // Cannot block super admin
      if (userData?.role === 'super-admin') {
        throw new Error('Cannot block super admin');
      }

      // Registration operators cannot block admins
      if (
        performedBy.role === 'registration-operator' &&
        (userData?.role === 'admin' || userData?.role === 'registration-operator')
      ) {
        throw new Error('Insufficient permissions');
      }

      // Update status in Firestore
      await db.collection('users').doc(userId).update({
        status,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedBy: performedBy.uid,
      });

      // Update Firebase Auth user status
      await admin.auth().updateUser(userId, {
        disabled: status === 'blocked',
      });

      // If blocking, invalidate all refresh tokens
      if (status === 'blocked') {
        await db.collection('users').doc(userId).update({
          refreshTokens: [],
        });
      }

      // Create audit log
      await db.collection('auditLogs').add({
        action: status === 'blocked' ? 'USER_BLOCKED' : 'USER_UNBLOCKED',
        performedBy: performedBy.uid,
        targetUserId: userId,
        schoolId: userData?.schoolId,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
      });
    } catch (error) {
      console.error('Toggle user status error:', error);
      throw error;
    }
  },

  /**
   * Delete user
   */
  async deleteUser(
    userId: string,
    deletedBy: { uid: string; role: string; schoolId: string }
  ): Promise<void> {
    try {
      const userDoc = await db.collection('users').doc(userId).get();

      if (!userDoc.exists) {
        throw new Error('User not found');
      }

      const userData = userDoc.data();

      // Verify permissions
      if (
        deletedBy.role !== 'super-admin' &&
        userData?.schoolId !== deletedBy.schoolId
      ) {
        throw new Error('Cannot delete users from different schools');
      }

      // Cannot delete super admin
      if (userData?.role === 'super-admin') {
        throw new Error('Cannot delete super admin');
      }

      // Registration operators cannot delete admins or other registration operators
      if (
        deletedBy.role === 'registration-operator' &&
        (userData?.role === 'admin' || userData?.role === 'registration-operator')
      ) {
        throw new Error('Insufficient permissions');
      }

      // Create audit log before deletion
      await db.collection('auditLogs').add({
        action: 'USER_DELETED',
        performedBy: deletedBy.uid,
        targetUserId: userId,
        targetUserEmail: userData?.email,
        schoolId: userData?.schoolId,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        details: {
          deletedUserRole: userData?.role,
        },
      });

      // Soft delete by updating status
      await db.collection('users').doc(userId).update({
        status: 'deleted',
        deletedAt: admin.firestore.FieldValue.serverTimestamp(),
        deletedBy: deletedBy.uid,
        refreshTokens: [],
      });
    } catch (error) {
      console.error('Delete user error:', error);
      throw error;
    }
  },

  /**
   * Get users for a school
   */
  async getSchoolUsers(
    schoolId: string,
    requestedBy: { uid: string; role: string; schoolId: string },
    filters?: { role?: string; status?: string }
  ): Promise<any[]> {
    try {
      // Verify permissions
      if (requestedBy.role !== 'super-admin' && requestedBy.schoolId !== schoolId) {
        throw new Error('Cannot access users from different schools');
      }

      let query = db
        .collection('users')
        .where('schoolId', '==', schoolId)
        .where('status', '!=', 'deleted');

      if (filters?.role) {
        query = query.where('role', '==', filters.role) as any;
      }

      if (filters?.status) {
        query = query.where('status', '==', filters.status) as any;
      }

      const snapshot = await query.get();

      return snapshot.docs.map((doc) => {
        const data = doc.data();
        // Don't return password
        const { password, refreshTokens, ...userWithoutSensitive } = data;
        return userWithoutSensitive;
      });
    } catch (error) {
      console.error('Get school users error:', error);
      throw error;
    }
  },

  /**
   * Reset user password (admin action)
   */
  async resetUserPassword(
    userId: string,
    resetBy: { uid: string; role: string; schoolId: string }
  ): Promise<{ temporaryPassword: string }> {
    try {
      const userDoc = await db.collection('users').doc(userId).get();

      if (!userDoc.exists) {
        throw new Error('User not found');
      }

      const userData = userDoc.data();

      // Verify permissions
      if (
        resetBy.role !== 'super-admin' &&
        userData?.schoolId !== resetBy.schoolId
      ) {
        throw new Error('Cannot reset password for users from different schools');
      }

      // Generate new password
      const temporaryPassword = this.generatePassword();
      const hashedPassword = await bcrypt.hash(temporaryPassword, 10);

      // Update password in Firestore
      await db.collection('users').doc(userId).update({
        password: hashedPassword,
        passwordChangeRequired: true,
        refreshTokens: [], // Invalidate all sessions
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // Update password in Firebase Auth
      await admin.auth().updateUser(userId, {
        password: temporaryPassword,
      });

      // Send email with new password
      try {
        await emailService.sendPasswordResetByAdminEmail(
          userData?.email,
          userData?.firstName,
          temporaryPassword
        );
      } catch (emailError) {
        console.error('Failed to send password reset email:', emailError);
      }

      // Create audit log
      await db.collection('auditLogs').add({
        action: 'PASSWORD_RESET_BY_ADMIN',
        performedBy: resetBy.uid,
        targetUserId: userId,
        schoolId: userData?.schoolId,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
      });

      return { temporaryPassword };
    } catch (error) {
      console.error('Reset user password error:', error);
      throw error;
    }
  },
};
