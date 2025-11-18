import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  Timestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  markedBy: string;
  markedAt: string;
  notes?: string;
}

interface UseAttendanceOptions {
  studentId?: string;
  classId?: string;
  dateFrom?: string;
  dateTo?: string;
}

interface UseAttendanceReturn {
  records: AttendanceRecord[];
  loading: boolean;
  error: string | null;
}

/**
 * Real-time Attendance Hook
 * 
 * Manages attendance records with real-time Firestore synchronization
 */
export function useAttendance(options: UseAttendanceOptions = {}): UseAttendanceReturn {
  const { studentId, classId, dateFrom, dateTo } = options;
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!studentId && !classId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const attendanceRef = collection(db, 'attendance');
      let q;

      // Build query based on options
      if (studentId) {
        q = query(
          attendanceRef,
          where('studentId', '==', studentId),
          orderBy('date', 'desc')
        );
      } else if (classId) {
        q = query(
          attendanceRef,
          where('classId', '==', classId),
          orderBy('date', 'desc')
        );
      } else {
        q = query(attendanceRef, orderBy('date', 'desc'));
      }

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const recordsList: AttendanceRecord[] = [];
          
          snapshot.forEach((doc) => {
            const data = doc.data();
            const record: AttendanceRecord = {
              id: doc.id,
              studentId: data.studentId,
              studentName: data.studentName,
              classId: data.classId,
              date: data.date,
              status: data.status,
              markedBy: data.markedBy,
              markedAt: data.markedAt?.toDate?.()?.toISOString() || new Date().toISOString(),
              notes: data.notes
            };

            // Filter by date range if specified
            if (dateFrom && record.date < dateFrom) return;
            if (dateTo && record.date > dateTo) return;

            recordsList.push(record);
          });

          setRecords(recordsList);
          setLoading(false);
        },
        (err) => {
          console.error('Error fetching attendance records:', err);
          setError(err.message);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch (err: any) {
      console.error('Error setting up attendance listener:', err);
      setError(err.message);
      setLoading(false);
    }
  }, [studentId, classId, dateFrom, dateTo]);

  return {
    records,
    loading,
    error
  };
}
