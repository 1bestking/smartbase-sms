import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { User } from '../types';

interface UseUsersOptions {
  schoolId?: string;
  role?: string;
  classId?: string;
}

interface UseUsersReturn {
  users: User[];
  loading: boolean;
  error: string | null;
}

/**
 * Real-time Users Hook
 * 
 * Manages user data with real-time Firestore synchronization
 */
export function useUsers(options: UseUsersOptions = {}): UseUsersReturn {
  const { schoolId, role, classId } = options;
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!schoolId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const usersRef = collection(db, 'users');
      let q = query(
        usersRef,
        where('schoolId', '==', schoolId),
        orderBy('name', 'asc')
      );

      // Filter by role if specified
      if (role) {
        q = query(
          usersRef,
          where('schoolId', '==', schoolId),
          where('role', '==', role),
          orderBy('name', 'asc')
        );
      }

      // Filter by classId if specified
      if (classId && !role) {
        q = query(
          usersRef,
          where('schoolId', '==', schoolId),
          where('classId', '==', classId),
          orderBy('name', 'asc')
        );
      }

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const usersList: User[] = [];
          
          snapshot.forEach((doc) => {
            const data = doc.data();
            usersList.push({
              id: doc.id,
              name: data.name,
              email: data.email,
              role: data.role,
              schoolId: data.schoolId,
              classId: data.classId,
              gradeLevel: data.gradeLevel,
              section: data.section,
              parentContact: data.parentContact,
              address: data.address,
              dateOfBirth: data.dateOfBirth,
              enrollmentDate: data.enrollmentDate,
              status: data.status || 'active',
              avatar: data.avatar
            } as User);
          });

          setUsers(usersList);
          setLoading(false);
        },
        (err) => {
          console.error('Error fetching users:', err);
          setError(err.message);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch (err: any) {
      console.error('Error setting up users listener:', err);
      setError(err.message);
      setLoading(false);
    }
  }, [schoolId, role, classId]);

  return {
    users,
    loading,
    error
  };
}
