import admin from 'firebase-admin';
import { db } from '../config/firebase';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { emailService } from './emailService';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = '1h';
const REFRESH_TOKEN_EXPIRES_IN = '7d';

interface RegisterUserData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'student' | 'teacher' | 'parent' | 'admin' | 'super-admin';
  schoolId: string;
  phoneNumber?: string;
}

interface UserTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

interface UserData {
  uid: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  schoolId: string;
  phoneNumber?: string;
  emailVerified: boolean;
}

export const authService = {
  /**
   * Register a new user
   */
  async registerUser(userData: RegisterUserData): Promise<{ user: UserData; tokens: UserTokens }> {
    try {
      // Check if user already exists
      const existingUser = await db.collection('users').where('email', '==', userData.email).get();
      
      if (!existingUser.empty) {
        throw new Error('User already exists with this email');
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);

      // Create user in Firebase Authentication
      const authUser = await admin.auth().createUser({
        email: userData.email,
        password: userData.password,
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
        emailVerified: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        lastLogin: null,
        refreshTokens: []
      };

      await userRef.set(newUser);

      // Generate email verification token
      const verificationToken = crypto.randomBytes(32).toString('hex');
      await db.collection('emailVerificationTokens').doc(userId).set({
        token: verificationToken,
        userId,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
      });

      // Send verification email
      try {
        await emailService.sendVerificationEmail(userData.email, verificationToken);
      } catch (emailError) {
        console.error('Failed to send verification email:', emailError);
      }

      // Generate tokens
      const tokens = await this.generateTokens(userId, userData.role, userData.schoolId);

      // Store refresh token
      await this.storeRefreshToken(userId, tokens.refreshToken);

      const user: UserData = {
        uid: userId,
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: userData.role,
        schoolId: userData.schoolId,
        phoneNumber: userData.phoneNumber,
        emailVerified: false
      };

      return { user, tokens };
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  },

  /**
   * Login user
   */
  async loginUser(email: string, password: string): Promise<{ user: UserData; tokens: UserTokens }> {
    try {
      // Find user by email
      const userSnapshot = await db.collection('users').where('email', '==', email).limit(1).get();

      if (userSnapshot.empty) {
        throw new Error('Invalid email or password');
      }

      const userDoc = userSnapshot.docs[0];
      const userData = userDoc.data();
      const userId = userDoc.id;

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, userData.password);

      if (!isPasswordValid) {
        throw new Error('Invalid email or password');
      }

      // Ensure custom claims are set (for existing users who may not have them)
      await admin.auth().setCustomUserClaims(userId, {
        role: userData.role,
        schoolId: userData.schoolId,
        ...(userData.role === 'superAdmin' && { superAdmin: true })
      });

      // Update last login
      await db.collection('users').doc(userId).update({
        lastLogin: admin.firestore.FieldValue.serverTimestamp()
      });

      // Generate tokens
      const tokens = await this.generateTokens(userId, userData.role, userData.schoolId);

      // Store refresh token
      await this.storeRefreshToken(userId, tokens.refreshToken);

      const user: UserData = {
        uid: userId,
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: userData.role,
        schoolId: userData.schoolId,
        phoneNumber: userData.phoneNumber,
        emailVerified: userData.emailVerified || false
      };

      return { user, tokens };
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },

  /**
   * Generate access and refresh tokens
   */
  async generateTokens(userId: string, role: string, schoolId: string): Promise<UserTokens> {
    const accessToken = jwt.sign(
      { uid: userId, role, schoolId },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    const refreshToken = jwt.sign(
      { uid: userId, type: 'refresh' },
      JWT_SECRET,
      { expiresIn: REFRESH_TOKEN_EXPIRES_IN }
    );

    return {
      accessToken,
      refreshToken,
      expiresIn: 3600 // 1 hour in seconds
    };
  },

  /**
   * Refresh access token
   */
  async refreshAccessToken(refreshToken: string): Promise<UserTokens> {
    try {
      // Verify refresh token
      const decoded = jwt.verify(refreshToken, JWT_SECRET) as any;

      if (decoded.type !== 'refresh') {
        throw new Error('Invalid token type');
      }

      // Check if refresh token exists in database
      const userDoc = await db.collection('users').doc(decoded.uid).get();
      
      if (!userDoc.exists) {
        throw new Error('User not found');
      }

      const userData = userDoc.data();
      const refreshTokens = userData?.refreshTokens || [];

      if (!refreshTokens.includes(refreshToken)) {
        throw new Error('Invalid refresh token');
      }

      // Generate new tokens
      const newTokens = await this.generateTokens(
        decoded.uid,
        userData?.role,
        userData?.schoolId
      );

      // Replace old refresh token with new one
      const updatedTokens = refreshTokens.filter((token: string) => token !== refreshToken);
      updatedTokens.push(newTokens.refreshToken);

      await db.collection('users').doc(decoded.uid).update({
        refreshTokens: updatedTokens
      });

      return newTokens;
    } catch (error) {
      console.error('Token refresh error:', error);
      throw new Error('Invalid or expired refresh token');
    }
  },

  /**
   * Store refresh token
   */
  async storeRefreshToken(userId: string, refreshToken: string): Promise<void> {
    const userRef = db.collection('users').doc(userId);
    const userDoc = await userRef.get();
    const userData = userDoc.data();
    
    const refreshTokens = userData?.refreshTokens || [];
    refreshTokens.push(refreshToken);

    // Keep only last 5 refresh tokens
    if (refreshTokens.length > 5) {
      refreshTokens.shift();
    }

    await userRef.update({ refreshTokens });
  },

  /**
   * Logout user - invalidate refresh token
   */
  async logoutUser(userId: string): Promise<void> {
    await db.collection('users').doc(userId).update({
      refreshTokens: []
    });
  },

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(email: string): Promise<void> {
    try {
      const userSnapshot = await db.collection('users').where('email', '==', email).limit(1).get();

      if (userSnapshot.empty) {
        // Don't reveal if email exists
        return;
      }

      const userDoc = userSnapshot.docs[0];
      const userId = userDoc.id;

      // Generate reset token
      const resetToken = crypto.randomBytes(32).toString('hex');
      
      await db.collection('passwordResetTokens').doc(userId).set({
        token: resetToken,
        userId,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000) // 1 hour
      });

      // Send reset email
      await emailService.sendPasswordResetEmail(email, resetToken);
    } catch (error) {
      console.error('Send password reset email error:', error);
      throw error;
    }
  },

  /**
   * Reset password with token
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    try {
      // Find token
      const tokenSnapshot = await db.collection('passwordResetTokens').where('token', '==', token).limit(1).get();

      if (tokenSnapshot.empty) {
        throw new Error('Invalid or expired reset token');
      }

      const tokenDoc = tokenSnapshot.docs[0];
      const tokenData = tokenDoc.data();

      // Check if token is expired
      if (tokenData.expiresAt.toDate() < new Date()) {
        await tokenDoc.ref.delete();
        throw new Error('Reset token has expired');
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update user password
      await db.collection('users').doc(tokenData.userId).update({
        password: hashedPassword,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      // Delete used token
      await tokenDoc.ref.delete();
    } catch (error) {
      console.error('Reset password error:', error);
      throw error;
    }
  },

  /**
   * Change password for authenticated user
   */
  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    try {
      const userDoc = await db.collection('users').doc(userId).get();

      if (!userDoc.exists) {
        throw new Error('User not found');
      }

      const userData = userDoc.data();

      // Verify current password
      const isPasswordValid = await bcrypt.compare(currentPassword, userData?.password);

      if (!isPasswordValid) {
        throw new Error('Current password is incorrect');
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update password
      await db.collection('users').doc(userId).update({
        password: hashedPassword,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
    } catch (error) {
      console.error('Change password error:', error);
      throw error;
    }
  },

  /**
   * Verify email with token
   */
  async verifyEmail(token: string): Promise<void> {
    try {
      const tokenSnapshot = await db.collection('emailVerificationTokens').where('token', '==', token).limit(1).get();

      if (tokenSnapshot.empty) {
        throw new Error('Invalid verification token');
      }

      const tokenDoc = tokenSnapshot.docs[0];
      const tokenData = tokenDoc.data();

      // Check if token is expired
      if (tokenData.expiresAt.toDate() < new Date()) {
        await tokenDoc.ref.delete();
        throw new Error('Verification token has expired');
      }

      // Update user email verified status
      await db.collection('users').doc(tokenData.userId).update({
        emailVerified: true,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      // Delete used token
      await tokenDoc.ref.delete();
    } catch (error) {
      console.error('Verify email error:', error);
      throw error;
    }
  },

  /**
   * Resend email verification
   */
  async resendVerificationEmail(userId: string): Promise<void> {
    try {
      const userDoc = await db.collection('users').doc(userId).get();

      if (!userDoc.exists) {
        throw new Error('User not found');
      }

      const userData = userDoc.data();

      if (userData?.emailVerified) {
        throw new Error('Email is already verified');
      }

      // Generate new verification token
      const verificationToken = crypto.randomBytes(32).toString('hex');
      
      await db.collection('emailVerificationTokens').doc(userId).set({
        token: verificationToken,
        userId,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
      });

      // Send verification email
      await emailService.sendVerificationEmail(userData?.email, verificationToken);
    } catch (error) {
      console.error('Resend verification email error:', error);
      throw error;
    }
  }
};
