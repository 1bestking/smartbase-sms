import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  doc, 
  updateDoc, 
  deleteDoc,
  Timestamp,
  orderBy 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { User } from '../types';
import api from '../services/api';
import { useSafeToast } from '../utils/useSafeToast';

interface UseUsersOptions {
  schoolId?: string;
  role?: string;
  status?: string;
  realtime?: boolean;
}

export const useUsers = (options: UseUsersOptions) => {
  const { schoolId, role, status, realtime = true } = options;
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Use safe toast that never throws errors
  const toast = useSafeToast();

  useEffect(() => {
    // Don't run query if schoolId is not available
    if (!schoolId) {
      console.log('useUsers: schoolId is not available yet, skipping query');
      setUsers([]);
      setLoading(false);
      return;
    }

    if (!realtime) {
      // Fetch once via API
      fetchUsers();
      return;
    }

    console.log('useUsers: Starting realtime listener for schoolId:', schoolId);

    // Real-time Firestore listener
    const usersRef = collection(db, 'users');
    
    // Simplified query to avoid complex index requirements
    // Filter by schoolId only, then filter deleted items in memory
    let q = query(
      usersRef,
      where('schoolId', '==', schoolId)
    );

    if (role) {
      q = query(q, where('role', '==', role));
    }

    if (status) {
      q = query(q, where('status', '==', status));
    }

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        console.log('useUsers: Received snapshot with', snapshot.docs.length, 'documents');
        
        const usersData = snapshot.docs
          .map((doc) => {
            const data = doc.data();
            console.log('useUsers: Processing user document:', doc.id, data);
            console.log('useUsers: Avatar URL from Firestore:', data.avatar);
            
            // Prioritize Firebase Storage URLs over generated avatars
            const avatarUrl = data.avatar && data.avatar.includes('firebasestorage.googleapis.com') 
              ? data.avatar 
              : data.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent((data.firstName || '') + ' ' + (data.lastName || ''))}&size=150&background=random`;
            
            console.log('useUsers: Final avatar URL:', avatarUrl);
            
            return {
              id: doc.id,
              uid: doc.id,
              name: `${data.firstName} ${data.lastName}`,
              email: data.email,
              role: data.role,
              status: data.status === 'active' ? 'Active' : data.status === 'blocked' ? 'Blocked' : 'Pending',
              avatar: avatarUrl,
              lastLogin: data.lastLogin ? (typeof data.lastLogin === 'string' ? data.lastLogin : new Date(data.lastLogin.seconds * 1000).toISOString()) : new Date().toISOString(),
              phoneNumber: data.phoneNumber || '',
              grade: data.grade,
              childrenIds: data.childrenIds || [],
              firstName: data.firstName,
              lastName: data.lastName,
              schoolId: data.schoolId,
              emailVerified: data.emailVerified || false,
              createdAt: data.createdAt,
            } as User;
          })
          // Filter out deleted users in memory
          .filter(user => user.status !== 'deleted');
        
        console.log('useUsers: Final users array:', usersData);
        setUsers(usersData);
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching users:', err);
        setError(err.message);
        setLoading(false);
        toast.error('Failed to load users');
      }
    );

    return () => unsubscribe();
  }, [schoolId, role, status, realtime]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const filters: any = {};
      if (role) filters.role = role;
      if (status) filters.status = status;

      const response = await api.getUsers(schoolId, filters);
      if (response.success) {
        // Transform API data to User format
        const usersData = response.data.map((user: any) => ({
          id: user.uid,
          uid: user.uid,
          name: `${user.firstName} ${user.lastName}`,
          email: user.email,
          role: user.role,
          status: user.status === 'active' ? 'Active' : user.status === 'blocked' ? 'Blocked' : 'Pending',
          avatar: user.avatar || '/default-avatar.png',
          lastLogin: user.lastLogin || new Date().toISOString(),
          phoneNumber: user.phoneNumber || '',
          grade: user.grade,
          childrenIds: user.childrenIds || [],
          firstName: user.firstName,
          lastName: user.lastName,
          schoolId: user.schoolId,
          emailVerified: user.emailVerified || false,
        })) as User[];
        setUsers(usersData);
      }
    } catch (err: any) {
      setError(err.message);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const createUser = async (userData: {
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    schoolId: string;
    phoneNumber?: string;
    grade?: number;
  }) => {
    try {
      const response = await api.createUser(userData);
      if (response.success) {
        toast.success('User created successfully');
        // Extract the uid from the response data
        // The Cloud Function returns { uid: string, ... }
        return response.data?.uid || response.data;
      }
      // API returned error
      const errorMessage = response.message || 'Failed to create user';
      toast.error(errorMessage);
      throw new Error(errorMessage);
    } catch (err: any) {
      // Network or unexpected error
      const errorMessage = err.message || 'Failed to create user';
      toast.error(errorMessage);
      throw err;
    }
  };

  const updateUser = async (userId: string, updates: Partial<User>) => {
    try {
      // Update via API
      const response = await api.updateUser(userId, {
        firstName: updates.firstName,
        lastName: updates.lastName,
        email: updates.email,
        phoneNumber: updates.phoneNumber,
        grade: updates.grade,
      });

      if (response.success) {
        toast.success('User updated successfully');
        
        // Optimistic update
        setUsers((prev) =>
          prev.map((user) =>
            user.id === userId ? { ...user, ...updates } : user
          )
        );
        
        return response.data;
      }
      throw new Error(response.message || 'Failed to update user');
    } catch (err: any) {
      toast.error(err.message || 'Failed to update user');
      throw err;
    }
  };

  const deleteUser = async (userId: string) => {
    try {
      const response = await api.deleteUser(userId);
      if (response.success) {
        toast.success('User deleted successfully');
        
        // Optimistic update
        setUsers((prev) => prev.filter((user) => user.id !== userId));
        
        return true;
      }
      throw new Error(response.message || 'Failed to delete user');
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete user');
      throw err;
    }
  };

  const toggleUserStatus = async (userId: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'Active' ? 'blocked' : 'active';
      const response = await api.toggleUserStatus(userId, newStatus);
      
      if (response.success) {
        toast.success(`User ${newStatus === 'blocked' ? 'blocked' : 'unblocked'} successfully`);
        
        // Optimistic update
        setUsers((prev) =>
          prev.map((user) =>
            user.id === userId
              ? { ...user, status: newStatus === 'active' ? 'Active' : 'Blocked' }
              : user
          )
        );
        
        return true;
      }
      throw new Error(response.message || 'Failed to update user status');
    } catch (err: any) {
      toast.error(err.message || 'Failed to update user status');
      throw err;
    }
  };

  const resetPassword = async (userId: string) => {
    try {
      const response = await api.resetUserPassword(userId);
      if (response.success) {
        toast.success(`Password reset. Temporary password: ${response.data.temporaryPassword}`);
        return response.data.temporaryPassword;
      }
      throw new Error(response.message || 'Failed to reset password');
    } catch (err: any) {
      toast.error(err.message || 'Failed to reset password');
      throw err;
    }
  };

  return {
    users,
    loading,
    error,
    createUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
    resetPassword,
    refetch: fetchUsers,
  };
};

export default useUsers;
