import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  getDocs,
  Timestamp 
} from 'firebase/firestore';
import { db } from '../config/firebase';

interface AnalyticsData {
  totalUsers: number;
  totalStudents: number;
  totalTeachers: number;
  totalParents: number;
  activeUsers: number;
  blockedUsers: number;
  
  totalGrades: number;
  averageGrade: number;
  gradeDistribution: Record<string, number>;
  
  totalAssignments: number;
  pendingAssignments: number;
  completedAssignments: number;
  overdueAssignments: number;
  
  attendanceRate: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  
  totalAnnouncements: number;
  activeAnnouncements: number;
}

interface UseAnalyticsOptions {
  schoolId: string;
  startDate?: string;
  endDate?: string;
  refreshInterval?: number; // Auto-refresh in milliseconds
}

export const useAnalytics = (options: UseAnalyticsOptions) => {
  const { schoolId, startDate, endDate, refreshInterval } = options;
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch users data
      const usersRef = collection(db, 'users');
      const usersQuery = query(usersRef, where('schoolId', '==', schoolId));
      const usersSnapshot = await getDocs(usersQuery);
      
      const users = usersSnapshot.docs.map(doc => doc.data());
      const totalUsers = users.length;
      const totalStudents = users.filter(u => u.role === 'student').length;
      const totalTeachers = users.filter(u => u.role === 'teacher').length;
      const totalParents = users.filter(u => u.role === 'parent').length;
      const activeUsers = users.filter(u => u.status === 'active').length;
      const blockedUsers = users.filter(u => u.status === 'blocked').length;

      // Fetch grades data
      const gradesRef = collection(db, 'grades');
      let gradesQuery = query(gradesRef, where('schoolId', '==', schoolId));
      
      if (startDate && endDate) {
        gradesQuery = query(
          gradesRef,
          where('schoolId', '==', schoolId),
          where('createdAt', '>=', Timestamp.fromDate(new Date(startDate))),
          where('createdAt', '<=', Timestamp.fromDate(new Date(endDate)))
        );
      }
      
      const gradesSnapshot = await getDocs(gradesQuery);
      const grades = gradesSnapshot.docs.map(doc => doc.data());
      const totalGrades = grades.length;
      
      // Calculate average grade (assuming letter grades)
      const gradeValues: Record<string, number> = {
        'A': 4.0, 'A-': 3.7,
        'B+': 3.3, 'B': 3.0, 'B-': 2.7,
        'C+': 2.3, 'C': 2.0, 'C-': 1.7,
        'D': 1.0, 'F': 0.0
      };
      
      const numericGrades = grades
        .map(g => gradeValues[g.grade] || 0)
        .filter(v => v > 0);
      
      const averageGrade = numericGrades.length > 0
        ? numericGrades.reduce((a, b) => a + b, 0) / numericGrades.length
        : 0;

      // Grade distribution
      const gradeDistribution: Record<string, number> = {};
      grades.forEach(g => {
        gradeDistribution[g.grade] = (gradeDistribution[g.grade] || 0) + 1;
      });

      // Fetch assignments data
      const assignmentsRef = collection(db, 'assignments');
      const assignmentsQuery = query(assignmentsRef, where('schoolId', '==', schoolId));
      const assignmentsSnapshot = await getDocs(assignmentsQuery);
      
      const assignments = assignmentsSnapshot.docs.map(doc => doc.data());
      const totalAssignments = assignments.length;
      const pendingAssignments = assignments.filter(a => a.status === 'pending').length;
      const completedAssignments = assignments.filter(a => a.status === 'graded').length;
      const overdueAssignments = assignments.filter(a => a.status === 'overdue').length;

      // Fetch attendance data
      const attendanceRef = collection(db, 'attendance');
      let attendanceQuery = query(attendanceRef, where('schoolId', '==', schoolId));
      
      if (startDate && endDate) {
        attendanceQuery = query(
          attendanceRef,
          where('schoolId', '==', schoolId),
          where('date', '>=', startDate),
          where('date', '<=', endDate)
        );
      }
      
      const attendanceSnapshot = await getDocs(attendanceQuery);
      const attendance = attendanceSnapshot.docs.map(doc => doc.data());
      
      const presentCount = attendance.filter(a => a.status === 'present').length;
      const absentCount = attendance.filter(a => a.status === 'absent').length;
      const lateCount = attendance.filter(a => a.status === 'late').length;
      const attendanceRate = attendance.length > 0
        ? (presentCount / attendance.length) * 100
        : 0;

      // Fetch announcements data
      const announcementsRef = collection(db, 'announcements');
      const announcementsQuery = query(
        announcementsRef,
        where('schoolId', '==', schoolId)
      );
      const announcementsSnapshot = await getDocs(announcementsQuery);
      
      const announcements = announcementsSnapshot.docs.map(doc => doc.data());
      const totalAnnouncements = announcements.length;
      const activeAnnouncements = announcements.filter(
        a => a.status === 'published'
      ).length;

      // Set analytics data
      const analyticsData: AnalyticsData = {
        totalUsers,
        totalStudents,
        totalTeachers,
        totalParents,
        activeUsers,
        blockedUsers,
        totalGrades,
        averageGrade,
        gradeDistribution,
        totalAssignments,
        pendingAssignments,
        completedAssignments,
        overdueAssignments,
        attendanceRate,
        presentCount,
        absentCount,
        lateCount,
        totalAnnouncements,
        activeAnnouncements,
      };

      setAnalytics(analyticsData);
      setLoading(false);
    } catch (err: any) {
      console.error('Error fetching analytics:', err);
      setError(err.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();

    // Set up auto-refresh if specified
    let intervalId: NodeJS.Timeout;
    if (refreshInterval && refreshInterval > 0) {
      intervalId = setInterval(fetchAnalytics, refreshInterval);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [schoolId, startDate, endDate, refreshInterval]);

  const refetch = () => {
    fetchAnalytics();
  };

  return {
    analytics,
    loading,
    error,
    refetch,
  };
};

export default useAnalytics;
