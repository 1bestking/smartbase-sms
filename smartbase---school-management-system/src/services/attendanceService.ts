/**
 * Attendance Management Service
 * Provides Firebase-integrated functions for managing student attendance
 */

import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../config/firebase';

// ============= INTERFACES =============

export interface AttendanceRecord {
  id?: string;
  schoolId: string;
  studentId: string;
  studentName: string;
  date: string; // YYYY-MM-DD format
  status: 'present' | 'absent' | 'late' | 'excused';
  grade?: number;
  className?: string;
  markedBy: string;
  markedByName: string;
  notes?: string;
  timestamp?: any;
  createdAt?: any;
  updatedAt?: any;
}

export interface AttendanceStats {
  totalDays: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  excusedDays: number;
  attendanceRate: number;
}

// ============= ATTENDANCE FUNCTIONS =============

/**
 * Mark attendance for a single student
 */
export const markAttendance = async (
  attendanceData: Omit<AttendanceRecord, 'id' | 'timestamp' | 'createdAt' | 'updatedAt'>
): Promise<string> => {
  try {
    const attendanceRef = collection(db, 'attendance');
    
    // Check if attendance already exists for this student and date
    const existingQuery = query(
      attendanceRef,
      where('schoolId', '==', attendanceData.schoolId),
      where('studentId', '==', attendanceData.studentId),
      where('date', '==', attendanceData.date)
    );
    
    const existingSnapshot = await getDocs(existingQuery);
    
    if (!existingSnapshot.empty) {
      // Update existing record
      const existingDoc = existingSnapshot.docs[0];
      await updateDoc(doc(db, 'attendance', existingDoc.id), {
        status: attendanceData.status,
        notes: attendanceData.notes,
        markedBy: attendanceData.markedBy,
        markedByName: attendanceData.markedByName,
        updatedAt: Timestamp.now(),
      });
      console.log('Attendance updated:', existingDoc.id);
      return existingDoc.id;
    } else {
      // Create new record
      const newAttendance: AttendanceRecord = {
        ...attendanceData,
        timestamp: Timestamp.now(),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      const docRef = await addDoc(attendanceRef, newAttendance);
      console.log('Attendance marked with ID:', docRef.id);
      return docRef.id;
    }
  } catch (error) {
    console.error('Error marking attendance:', error);
    throw error;
  }
};

/**
 * Mark attendance for multiple students (bulk operation)
 */
export const markBulkAttendance = async (
  attendanceRecords: Omit<AttendanceRecord, 'id' | 'timestamp' | 'createdAt' | 'updatedAt'>[]
): Promise<string[]> => {
  try {
    const batch = writeBatch(db);
    const recordIds: string[] = [];

    for (const record of attendanceRecords) {
      // Check for existing record
      const attendanceRef = collection(db, 'attendance');
      const existingQuery = query(
        attendanceRef,
        where('schoolId', '==', record.schoolId),
        where('studentId', '==', record.studentId),
        where('date', '==', record.date)
      );
      
      const existingSnapshot = await getDocs(existingQuery);
      
      if (!existingSnapshot.empty) {
        // Update existing
        const existingDoc = existingSnapshot.docs[0];
        batch.update(doc(db, 'attendance', existingDoc.id), {
          status: record.status,
          notes: record.notes,
          markedBy: record.markedBy,
          markedByName: record.markedByName,
          updatedAt: Timestamp.now(),
        });
        recordIds.push(existingDoc.id);
      } else {
        // Create new
        const newRef = doc(collection(db, 'attendance'));
        batch.set(newRef, {
          ...record,
          timestamp: Timestamp.now(),
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        });
        recordIds.push(newRef.id);
      }
    }

    await batch.commit();
    console.log('Bulk attendance marked:', recordIds.length, 'records');
    return recordIds;
  } catch (error) {
    console.error('Error marking bulk attendance:', error);
    throw error;
  }
};

/**
 * Get attendance records for a specific date and school
 */
export const getAttendanceByDate = async (
  schoolId: string,
  date: string,
  grade?: number
): Promise<AttendanceRecord[]> => {
  try {
    const attendanceRef = collection(db, 'attendance');
    let q = query(
      attendanceRef,
      where('schoolId', '==', schoolId),
      where('date', '==', date)
    );

    if (grade !== undefined) {
      q = query(q, where('grade', '==', grade));
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as AttendanceRecord[];
  } catch (error) {
    console.error('Error fetching attendance by date:', error);
    throw error;
  }
};

/**
 * Get attendance records for a specific student
 */
export const getStudentAttendance = async (
  schoolId: string,
  studentId: string,
  startDate?: string,
  endDate?: string
): Promise<AttendanceRecord[]> => {
  try {
    const attendanceRef = collection(db, 'attendance');
    let q = query(
      attendanceRef,
      where('schoolId', '==', schoolId),
      where('studentId', '==', studentId),
      orderBy('date', 'desc')
    );

    const snapshot = await getDocs(q);
    let records = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as AttendanceRecord[];

    // Filter by date range in memory
    if (startDate || endDate) {
      records = records.filter((record) => {
        if (startDate && record.date < startDate) return false;
        if (endDate && record.date > endDate) return false;
        return true;
      });
    }

    return records;
  } catch (error) {
    console.error('Error fetching student attendance:', error);
    throw error;
  }
};

/**
 * Get attendance statistics for a student
 */
export const getStudentAttendanceStats = async (
  schoolId: string,
  studentId: string,
  startDate?: string,
  endDate?: string
): Promise<AttendanceStats> => {
  try {
    const records = await getStudentAttendance(schoolId, studentId, startDate, endDate);

    const stats: AttendanceStats = {
      totalDays: records.length,
      presentDays: records.filter((r) => r.status === 'present').length,
      absentDays: records.filter((r) => r.status === 'absent').length,
      lateDays: records.filter((r) => r.status === 'late').length,
      excusedDays: records.filter((r) => r.status === 'excused').length,
      attendanceRate: 0,
    };

    if (stats.totalDays > 0) {
      stats.attendanceRate = (stats.presentDays / stats.totalDays) * 100;
    }

    return stats;
  } catch (error) {
    console.error('Error calculating attendance stats:', error);
    throw error;
  }
};

/**
 * Get attendance summary for a date range
 */
export const getAttendanceSummary = async (
  schoolId: string,
  startDate: string,
  endDate: string,
  grade?: number
): Promise<{
  totalStudents: number;
  totalRecords: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  excusedCount: number;
  attendanceRate: number;
}> => {
  try {
    const attendanceRef = collection(db, 'attendance');
    let q = query(
      attendanceRef,
      where('schoolId', '==', schoolId)
    );

    if (grade !== undefined) {
      q = query(q, where('grade', '==', grade));
    }

    const snapshot = await getDocs(q);
    const records = snapshot.docs
      .map((doc) => doc.data())
      .filter((record: any) => {
        return record.date >= startDate && record.date <= endDate;
      }) as AttendanceRecord[];

    const uniqueStudents = new Set(records.map((r) => r.studentId));

    const summary = {
      totalStudents: uniqueStudents.size,
      totalRecords: records.length,
      presentCount: records.filter((r) => r.status === 'present').length,
      absentCount: records.filter((r) => r.status === 'absent').length,
      lateCount: records.filter((r) => r.status === 'late').length,
      excusedCount: records.filter((r) => r.status === 'excused').length,
      attendanceRate: 0,
    };

    if (summary.totalRecords > 0) {
      summary.attendanceRate = (summary.presentCount / summary.totalRecords) * 100;
    }

    return summary;
  } catch (error) {
    console.error('Error getting attendance summary:', error);
    throw error;
  }
};

/**
 * Get absent students for a specific date
 */
export const getAbsentStudents = async (
  schoolId: string,
  date: string,
  grade?: number
): Promise<AttendanceRecord[]> => {
  try {
    const records = await getAttendanceByDate(schoolId, date, grade);
    return records.filter((r) => r.status === 'absent');
  } catch (error) {
    console.error('Error fetching absent students:', error);
    throw error;
  }
};

/**
 * Delete attendance record
 */
export const deleteAttendanceRecord = async (recordId: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, 'attendance', recordId));
    console.log('Attendance record deleted:', recordId);
  } catch (error) {
    console.error('Error deleting attendance record:', error);
    throw error;
  }
};

/**
 * Update attendance record
 */
export const updateAttendanceRecord = async (
  recordId: string,
  updates: Partial<AttendanceRecord>
): Promise<void> => {
  try {
    await updateDoc(doc(db, 'attendance', recordId), {
      ...updates,
      updatedAt: Timestamp.now(),
    });
    console.log('Attendance record updated:', recordId);
  } catch (error) {
    console.error('Error updating attendance record:', error);
    throw error;
  }
};

export default {
  markAttendance,
  markBulkAttendance,
  getAttendanceByDate,
  getStudentAttendance,
  getStudentAttendanceStats,
  getAttendanceSummary,
  getAbsentStudents,
  deleteAttendanceRecord,
  updateAttendanceRecord,
};
