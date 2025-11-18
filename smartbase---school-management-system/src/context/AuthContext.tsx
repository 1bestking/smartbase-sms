import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import api from '../services/api';
import { auth as firebaseAuth } from '../config/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

interface AuthContextType {
  user: User | null;
  currentUser: User | null; // Alias for backward compatibility
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
  clearError: () => void;
}

interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: string;
  schoolId: string;
  phoneNumber?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Sync with Firebase Auth state
  useEffect(() => {
    console.log('🔄 Setting up Firebase Auth listener...');
    
    const unsubscribe = onAuthStateChanged(firebaseAuth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          console.log('✅ Firebase user detected:', firebaseUser.uid);
          
          // Check if we already have user data in localStorage
          const storedUser = localStorage.getItem('user');
          if (storedUser) {
            const userData = JSON.parse(storedUser);
            console.log('📦 User data found in localStorage:', userData.id);
            setUser(userData);
            setLoading(false);
            return;
          }
          
          // Fetch user data from Firestore using Firebase Auth UID
          console.log('🔍 Fetching user data from Firestore...');
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDocSnap = await getDoc(userDocRef);
          
          if (userDocSnap.exists()) {
            const userData = { id: userDocSnap.id, ...userDocSnap.data() } as User;
            console.log('✅ User data fetched from Firestore:', userData.id);
            setUser(userData);
            localStorage.setItem('user', JSON.stringify(userData));
          } else {
            console.error('❌ User document not found in Firestore for UID:', firebaseUser.uid);
            setUser(null);
            localStorage.removeItem('user');
          }
        } else {
          console.log('❌ No Firebase user, clearing state');
          setUser(null);
          localStorage.removeItem('user');
        }
      } catch (err) {
        console.error('❌ Error in auth state listener:', err);
        setUser(null);
        localStorage.removeItem('user');
      } finally {
        setLoading(false);
      }
    });

    return () => {
      console.log('🧹 Cleaning up Firebase Auth listener');
      unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.login(email, password);

      if (response.success && response.data?.user) {
        const userData = response.data.user;
        
        // Import Firebase modules
        const { auth: firebaseAuth, functions } = await import('../config/firebase');
        const { signInWithEmailAndPassword } = await import('firebase/auth');
        const { httpsCallable } = await import('firebase/functions');
        
        try {
          // CRITICAL: Sign in to Firebase Auth (not just REST API)
          console.log('🔐 Signing in to Firebase Auth...');
          const firebaseUserCredential = await signInWithEmailAndPassword(firebaseAuth, email, password);
          console.log('✅ Firebase Auth sign-in successful');
          
          // Call Cloud Function to ensure custom claims are set
          console.log('🔧 Setting custom claims...');
          const ensureCustomClaims = httpsCallable(functions, 'ensureCustomClaims');
          await ensureCustomClaims({});
          console.log('✅ Custom claims set via Cloud Function');
          
          // Force refresh ID token to load the new custom claims
          console.log('🔄 Refreshing token...');
          await firebaseUserCredential.user.getIdToken(true);
          console.log('✅ Token refreshed with custom claims');
          
          // Verify claims were set (debug)
          const tokenResult = await firebaseUserCredential.user.getIdTokenResult();
          console.log('🔐 Custom Claims:', {
            role: tokenResult.claims.role,
            schoolId: tokenResult.claims.schoolId
          });
          
          if (!tokenResult.claims.schoolId) {
            console.error('❌ WARNING: schoolId claim is still missing!');
          }
        } catch (claimsError) {
          console.error('❌ Error with Firebase Auth/claims:', claimsError);
          // Continue with login even if claims setting fails
        }
        
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (err: any) {
      const errorMessage = err.message || 'Invalid email or password';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData: RegisterData) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.register(userData);

      if (response.success && response.data?.user) {
        const newUser = response.data.user;
        setUser(newUser);
        localStorage.setItem('user', JSON.stringify(newUser));
      } else {
        throw new Error(response.message || 'Registration failed');
      }
    } catch (err: any) {
      const errorMessage = err.message || 'Registration failed';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      await api.logout();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setUser(null);
      localStorage.removeItem('user');
      setLoading(false);
    }
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  const clearError = () => {
    setError(null);
  };

  const value: AuthContextType = {
    user,
    currentUser: user, // Alias for backward compatibility
    loading,
    error,
    isAuthenticated: !!user && api.isAuthenticated(),
    login,
    register,
    logout,
    updateUser,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
