import { db } from '../config/firebase';
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  query, 
  where, 
  limit,
  serverTimestamp
} from 'firebase/firestore';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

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
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('email', '==', userData.email));
      const existingUser = await getDocs(q);
      
      if (!existingUser.empty) {
        throw new Error('User already exists with this email');
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);

      // Create user document
      const userId = crypto.randomBytes(16).toString('hex');
      const userRef = doc(db, 'users', userId);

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
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastLogin: null,
        refreshTokens: []
      };

      await setDoc(userRef, newUser);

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
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('email', '==', email), limit(1));
      const userSnapshot = await getDocs(q);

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

      // Update last login
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        lastLogin: serverTimestamp()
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
      const userRef = doc(db, 'users', decoded.uid);
      const userDoc = await getDoc(userRef);
      
      if (!userDoc.exists()) {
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

      await updateDoc(userRef, {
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
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);
    const userData = userDoc.data();
    
    const refreshTokens = userData?.refreshTokens || [];
    refreshTokens.push(refreshToken);

    // Keep only last 5 refresh tokens
    if (refreshTokens.length > 5) {
      refreshTokens.shift();
    }

    await updateDoc(userRef, { refreshTokens });
  },

  /**
   * Logout user - invalidate refresh token
   */
  async logoutUser(userId: string): Promise<void> {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      refreshTokens: []
    });
  },

  /**
   * Send password reset email (placeholder)
   */
  async sendPasswordResetEmail(email: string): Promise<void> {
    console.log(`Password reset requested for: ${email}`);
    // Email service integration would go here
  },


  /**
   * Change password for authenticated user
   */
  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    try {
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);

      if (!userDoc.exists()) {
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
      await updateDoc(userRef, {
        password: hashedPassword,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Change password error:', error);
      throw error;
    }
  },

  /**
   * Verify email with token (placeholder)
   */
  async verifyEmail(token: string): Promise<void> {
    console.log(`Email verification for token: ${token}`);
    // Implementation would go here
  },

  /**
   * Resend email verification (placeholder)
   */
  async resendVerificationEmail(userId: string): Promise<void> {
    console.log(`Resend verification for user: ${userId}`);
    // Implementation would go here
  }
};
