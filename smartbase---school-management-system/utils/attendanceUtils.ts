import {
  AttendanceRecord,
  AttendanceReport,
  AttendanceAlert,
  AttendanceSummary,
  SubjectAttendanceStats,
  ClassAttendanceSummary,
  AttendanceStatus,
} from '../types';

/**
 * Calculate attendance rate from records
 */
export const calculateAttendanceRate = (
  present: number,
  total: number
): number => {
  if (total === 0) return 0;
  return Math.round((present / total) * 100 * 10) / 10; // Round to 1 decimal
};

/**
 * Get color for attendance rate
 */
export const getAttendanceRateColor = (rate: number): string => {
  if (rate >= 95) return 'emerald';
  if (rate >= 90) return 'success';
  if (rate >= 85) return 'primary';
  if (rate >= 75) return 'warning';
  if (rate >= 70) return 'amber';
  return 'error';
};

/**
 * Get status badge color
 */
export const getStatusBadgeColor = (
  status: AttendanceStatus
): 'success' | 'error' | 'warning' | 'secondary' => {
  switch (status) {
    case 'Present':
      return 'success';
    case 'Absent':
      return 'error';
    case 'Late':
      return 'warning';
    case 'Excused':
      return 'secondary';
    default:
      return 'secondary';
  }
};

/**
 * Generate attendance report for a student
 */
export const generateAttendanceReport = (
  records: AttendanceRecord[],
  studentId: string,
  dateRange: { start: string; end: string }
): AttendanceReport | null => {
  const studentRecords = records.filter(
    (r) =>
      r.studentId === studentId &&
      r.date >= dateRange.start &&
      r.date <= dateRange.end
  );

  if (studentRecords.length === 0) return null;

  const firstRecord = studentRecords[0];

  // Calculate statistics
  const totalDays = studentRecords.length;
  const daysPresent = studentRecords.filter((r) => r.status === 'Present').length;
  const daysAbsent = studentRecords.filter((r) => r.status === 'Absent').length;
  const daysLate = studentRecords.filter((r) => r.status === 'Late').length;
  const daysExcused = studentRecords.filter((r) => r.status === 'Excused').length;

  // Subject breakdown
  const subjectMap = new Map<string, SubjectAttendanceStats>();
  studentRecords.forEach((record) => {
    const key = record.subjectId;
    if (!subjectMap.has(key)) {
      subjectMap.set(key, {
        subjectId: record.subjectId,
        subjectName: record.subjectName,
        totalSessions: 0,
        present: 0,
        absent: 0,
        late: 0,
        excused: 0,
        attendanceRate: 0,
      });
    }
    const stats = subjectMap.get(key)!;
    stats.totalSessions++;
    if (record.status === 'Present') stats.present++;
    if (record.status === 'Absent') stats.absent++;
    if (record.status === 'Late') stats.late++;
    if (record.status === 'Excused') stats.excused++;
  });

  const subjectBreakdown = Array.from(subjectMap.values()).map((subject) => ({
    ...subject,
    attendanceRate: calculateAttendanceRate(subject.present, subject.totalSessions),
  }));

  // Generate alerts
  const alerts = generateAlerts(studentRecords, daysAbsent, daysLate, totalDays);

  return {
    studentId,
    studentName: firstRecord.studentName,
    studentAvatar: '', // Would come from student data
    classId: firstRecord.classId,
    className: firstRecord.className,
    grade: 0, // Would come from student data
    dateRange,
    statistics: {
      totalDays,
      daysPresent,
      daysAbsent,
      daysLate,
      daysExcused,
      attendanceRate: calculateAttendanceRate(daysPresent + daysLate + daysExcused, totalDays),
    },
    subjectBreakdown,
    records: studentRecords,
    alerts,
  };
};

/**
 * Generate attendance alerts
 */
export const generateAlerts = (
  records: AttendanceRecord[],
  totalAbsent: number,
  totalLate: number,
  totalDays: number
): AttendanceAlert[] => {
  const alerts: AttendanceAlert[] = [];

  // Chronic absence (>= 10% absence rate)
  const absenceRate = (totalAbsent / totalDays) * 100;
  if (absenceRate >= 10) {
    alerts.push({
      id: `alert-chronic-${Date.now()}`,
      type: 'chronic_absence',
      severity: absenceRate >= 20 ? 'high' : absenceRate >= 15 ? 'medium' : 'low',
      message: `Chronic absenteeism detected: ${absenceRate.toFixed(1)}% absence rate`,
      date: new Date().toISOString(),
      details: `Student has missed ${totalAbsent} out of ${totalDays} days (${absenceRate.toFixed(1)}%)`,
    });
  }

  // Consecutive absences
  let consecutiveAbsences = 0;
  let maxConsecutive = 0;
  const sortedRecords = [...records].sort((a, b) => a.date.localeCompare(b.date));

  for (const record of sortedRecords) {
    if (record.status === 'Absent') {
      consecutiveAbsences++;
      maxConsecutive = Math.max(maxConsecutive, consecutiveAbsences);
    } else {
      consecutiveAbsences = 0;
    }
  }

  if (maxConsecutive >= 3) {
    alerts.push({
      id: `alert-consecutive-${Date.now()}`,
      type: 'consecutive_absence',
      severity: maxConsecutive >= 5 ? 'high' : 'medium',
      message: `${maxConsecutive} consecutive absences detected`,
      date: new Date().toISOString(),
      details: 'Student has missed multiple consecutive days',
    });
  }

  // Low attendance (< 90%)
  const attendanceRate = calculateAttendanceRate(totalDays - totalAbsent, totalDays);
  if (attendanceRate < 90) {
    alerts.push({
      id: `alert-low-${Date.now()}`,
      type: 'low_attendance',
      severity: attendanceRate < 75 ? 'high' : attendanceRate < 85 ? 'medium' : 'low',
      message: `Low attendance rate: ${attendanceRate}%`,
      date: new Date().toISOString(),
      details: `Student attendance is below target threshold`,
    });
  }

  // Pattern detection (frequent late arrivals)
  const lateRate = (totalLate / totalDays) * 100;
  if (lateRate >= 20) {
    alerts.push({
      id: `alert-pattern-${Date.now()}`,
      type: 'pattern_detected',
      severity: lateRate >= 30 ? 'medium' : 'low',
      message: `Frequent tardiness pattern: ${lateRate.toFixed(1)}% late arrivals`,
      date: new Date().toISOString(),
      details: `Student has been late ${totalLate} out of ${totalDays} days`,
    });
  }

  return alerts;
};

/**
 * Generate daily attendance summary
 */
export const generateDailySummary = (
  records: AttendanceRecord[],
  date: string
): AttendanceSummary => {
  const dailyRecords = records.filter((r) => r.date === date);

  const totalStudents = new Set(dailyRecords.map((r) => r.studentId)).size;
  const present = dailyRecords.filter((r) => r.status === 'Present').length;
  const absent = dailyRecords.filter((r) => r.status === 'Absent').length;
  const late = dailyRecords.filter((r) => r.status === 'Late').length;
  const excused = dailyRecords.filter((r) => r.status === 'Excused').length;

  // By class
  const classMap = new Map<string, ClassAttendanceSummary>();
  dailyRecords.forEach((record) => {
    const key = record.classId;
    if (!classMap.has(key)) {
      classMap.set(key, {
        classId: record.classId,
        className: record.className,
        grade: 0, // Would come from class data
        totalStudents: 0,
        present: 0,
        absent: 0,
        attendanceRate: 0,
      });
    }
    const classSummary = classMap.get(key)!;
    classSummary.totalStudents++;
    if (record.status === 'Present' || record.status === 'Late') {
      classSummary.present++;
    }
    if (record.status === 'Absent') {
      classSummary.absent++;
    }
  });

  const byClass = Array.from(classMap.values()).map((cls) => ({
    ...cls,
    attendanceRate: calculateAttendanceRate(cls.present, cls.totalStudents),
  }));

  // By subject
  const subjectMap = new Map<string, { subjectId: string; subjectName: string; count: number; present: number }>();
  dailyRecords.forEach((record) => {
    const key = record.subjectId;
    if (!subjectMap.has(key)) {
      subjectMap.set(key, {
        subjectId: record.subjectId,
        subjectName: record.subjectName,
        count: 0,
        present: 0,
      });
    }
    const subjectSummary = subjectMap.get(key)!;
    subjectSummary.count++;
    if (record.status === 'Present' || record.status === 'Late') {
      subjectSummary.present++;
    }
  });

  const bySubject = Array.from(subjectMap.values()).map((subj) => ({
    subjectId: subj.subjectId,
    subjectName: subj.subjectName,
    totalSessions: subj.count,
    averageAttendanceRate: calculateAttendanceRate(subj.present, subj.count),
  }));

  return {
    date,
    totalStudents,
    present,
    absent,
    late,
    excused,
    attendanceRate: calculateAttendanceRate(present + late + excused, totalStudents),
    byClass,
    bySubject,
  };
};

/**
 * Export attendance data to CSV
 */
export const exportAttendanceToCSV = (records: AttendanceRecord[]): string => {
  const headers = [
    'Date',
    'Student Name',
    'Student ID',
    'Class',
    'Subject',
    'Period',
    'Status',
    'Notes',
    'Marked By',
  ].join(',');

  const rows = records.map((record) =>
    [
      record.date,
      `"${record.studentName}"`,
      record.studentId,
      `"${record.className}"`,
      `"${record.subjectName}"`,
      record.period || '',
      record.status,
      `"${record.notes || ''}"`,
      record.markedBy,
    ].join(',')
  );

  return [headers, ...rows].join('\n');
};

/**
 * Get date range presets
 */
export const getDateRangePresets = () => {
  const today = new Date();
  const thisWeekStart = new Date(today);
  thisWeekStart.setDate(today.getDate() - today.getDay()); // Sunday

  const thisMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);

  const lastMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);

  return {
    today: {
      start: today.toISOString().split('T')[0],
      end: today.toISOString().split('T')[0],
    },
    thisWeek: {
      start: thisWeekStart.toISOString().split('T')[0],
      end: today.toISOString().split('T')[0],
    },
    thisMonth: {
      start: thisMonthStart.toISOString().split('T')[0],
      end: today.toISOString().split('T')[0],
    },
    lastMonth: {
      start: lastMonthStart.toISOString().split('T')[0],
      end: lastMonthEnd.toISOString().split('T')[0],
    },
  };
};
