import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  doc, 
  setDoc,
  updateDoc,
  Timestamp,
  orderBy,
  addDoc 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useToast } from '../components/ui/Toast';

interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  className: string;
  subject?: string;
  teacherId: string;
  teacherName: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  notes?: string;
  schoolId: string;
  createdAt: any;
  updatedAt: any;
}

interface UseAttendanceOptions {
  schoolId: string;
  studentId?: string;
  classId?: string;
  teacherId?: string;
  date?: string;
  startDate?: string;
  endDate?: string;
  realtime?: boolean;
}

export const useAttendance = (options: UseAttendanceOptions) => {
  const { schoolId, studentId, classId, teacherId, date, startDate, endDate, realtime = true } = options;
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  useEffect(() => {
    if (!schoolId) {
      setLoading(false);
      setAttendance([]);
      return;
    }
    
    if (!realtime) {
      setLoading(false);
      return;
    }

    // Build query
    const attendanceRef = collection(db, 'attendance');
    let q = query(
      attendanceRef,
      where('schoolId', '==', schoolId),
      orderBy('date', 'desc')
    );

    if (studentId) {
      q = query(q, where('studentId', '==', studentId));
    }

    if (classId) {
      q = query(q, where('classId', '==', classId));
    }

    if (teacherId) {
      q = query(q, where('teacherId', '==', teacherId));
    }

    if (date) {
      q = query(q, where('date', '==', date));
    }

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        let attendanceData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as AttendanceRecord[];

        // Filter by date range if provided
        if (startDate && endDate) {
          attendanceData = attendanceData.filter(
            (record) => record.date >= startDate && record.date <= endDate
          );
        }

        setAttendance(attendanceData);
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching attendance:', err);
        setError(err.message);
        setLoading(false);
        toast.error('Failed to load attendance');
      }
    );

    return () => unsubscribe();
  }, [schoolId, studentId, classId, teacherId, date, startDate, endDate, realtime]);

  const markAttendance = async (recordData: Omit<AttendanceRecord, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const attendanceRef = collection(db, 'attendance');
      
      // Check if record already exists for this student, class, and date
      const existingQuery = query(
        attendanceRef,
        where('studentId', '==', recordData.studentId),
        where('classId', '==', recordData.classId),
        where('date', '==', recordData.date)
      );

      const existingSnapshot = await new Promise<any>((resolve) => {
        const unsubscribe = onSnapshot(existingQuery, (snapshot) => {
          unsubscribe();
          resolve(snapshot);
        });
      });

      if (!existingSnapshot.empty) {
        // Update existing record
        const existingDoc = existingSnapshot.docs[0];
        await updateDoc(doc(db, 'attendance', existingDoc.id), {
          ...recordData,
          updatedAt: Timestamp.now(),
        });
        toast.success('Attendance updated successfully');
        return { id: existingDoc.id, ...recordData };
      }

      // Create new record
      const newRecord = {
        ...recordData,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      const docRef = await addDoc(attendanceRef, newRecord);
      toast.success('Attendance marked successfully');
      return { id: docRef.id, ...newRecord };
    } catch (err: any) {
      console.error('Error marking attendance:', err);
      toast.error(err.message || 'Failed to mark attendance');
      throw err;
    }
  };

  const batchMarkAttendance = async (records: Omit<AttendanceRecord, 'id' | 'createdAt' | 'updatedAt'>[]) => {
    try {
      const promises = records.map(record => markAttendance(record));
      await Promise.all(promises);
      toast.success(`Attendance marked for ${records.length} students`);
    } catch (err: any) {
      console.error('Error batch marking attendance:', err);
      toast.error(err.message || 'Failed to mark attendance');
      throw err;
    }
  };

  const updateAttendance = async (recordId: string, updates: Partial<AttendanceRecord>) => {
    try {
      const attendanceRef = doc(db, 'attendance', recordId);
      await updateDoc(attendanceRef, {
        ...updates,
        updatedAt: Timestamp.now(),
      });

      toast.success('Attendance updated successfully');
      
      setAttendance((prev) =>
        prev.map((record) =>
          record.id === recordId ? { ...record, ...updates } : record
        )
      );
    } catch (err: any) {
      console.error('Error updating attendance:', err);
      toast.error(err.message || 'Failed to update attendance');
      throw err;
    }
  };

  // Get attendance statistics
  const getStats = () => {
    const total = attendance.length;
    const present = attendance.filter(r => r.status === 'present').length;
    const absent = attendance.filter(r => r.status === 'absent').length;
    const late = attendance.filter(r => r.status === 'late').length;
    const excused = attendance.filter(r => r.status === 'excused').length;

    return {
      total,
      present,
      absent,
      late,
      excused,
      presentPercentage: total > 0 ? ((present / total) * 100).toFixed(1) : '0',
      absentPercentage: total > 0 ? ((absent / total) * 100).toFixed(1) : '0',
    };
  };

  return {
    attendance,
    loading,
    error,
    markAttendance,
    batchMarkAttendance,
    updateAttendance,
    getStats,
  };
};

export default useAttendance;
