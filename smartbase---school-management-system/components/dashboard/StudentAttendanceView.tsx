
import React, { useMemo } from 'react';
import Card from '../ui/Card';
import { CalendarDaysIcon } from '../icons/CalendarDaysIcon';
import Badge from '../ui/Badge';
import { useAttendance } from '../../hooks/useAttendance';
import { useAuth } from '../../src/context/AuthContext';
import Spinner from '../ui/Spinner';

const StudentAttendanceView: React.FC = () => {
  const { currentUser } = useAuth();
  const { attendance, loading, error } = useAttendance({ 
    schoolId: currentUser?.schoolId || '', 
    studentId: currentUser?.id 
  });

  // Group attendance by date
  const attendanceByDate = useMemo(() => {
    if (!attendance || !Array.isArray(attendance)) return [];
    const grouped: { [key: string]: typeof attendance } = {};
    attendance.forEach(record => {
      const date = record.date;
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(record);
    });
    return Object.entries(grouped).map(([date, records]) => ({ date, records }));
  }, [attendance]);

  // Calculate subject attendance stats
  const subjectStats = useMemo(() => {
    if (!attendance || !Array.isArray(attendance)) return [];
    const stats: { [key: string]: { present: number; total: number } } = {};
    attendance.forEach(record => {
      const subject = record.subject || 'General';
      if (!stats[subject]) {
        stats[subject] = { present: 0, total: 0 };
      }
      stats[subject].total++;
      if (record.status === 'Present') {
        stats[subject].present++;
      }
    });
    return Object.entries(stats).map(([subject, data]) => ({
      subject,
      present: data.present,
      total: data.total
    }));
  }, [attendance]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="p-8">
        <div className="text-center text-red-500">
          Error loading attendance: {error}
        </div>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <Card className="p-0 overflow-hidden">
          <div className="p-6">
            <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100 flex items-center">
              <CalendarDaysIcon className="w-6 h-6 mr-3 text-primary-500" />
              My Attendance Log
            </h3>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">Your recent attendance records.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead className="text-xs text-neutral-700 uppercase bg-neutral-50 dark:bg-neutral-700 dark:text-neutral-300">
                    <tr>
                        <th className="px-6 py-3">Date</th>
                        <th className="px-6 py-3">Records</th>
                    </tr>
                </thead>
                <tbody>
                    {attendanceByDate.length === 0 ? (
                      <tr>
                        <td colSpan={2} className="px-6 py-8 text-center text-neutral-500 dark:text-neutral-400">
                          No attendance records found.
                        </td>
                      </tr>
                    ) : (
                      attendanceByDate.map(record => (
                        <tr key={record.date} className="border-b dark:border-neutral-700">
                            <td className="px-6 py-4 font-medium">{new Date(record.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</td>
                            <td className="px-6 py-4">
                                <div className="flex flex-wrap gap-2">
                                {record.records.map((rec, i) => (
                                    <div key={i} className="flex items-center text-xs p-1 bg-neutral-100 dark:bg-neutral-700/50 rounded-md">
                                        <span className="font-semibold mr-2">{rec.subject || 'General'}:</span>
                                         <Badge 
                                            color={rec.status === 'Present' ? 'success' : rec.status === 'Late' ? 'warning' : 'error'}
                                        >
                                            {rec.status}
                                        </Badge>
                                    </div>
                                ))}
                                </div>
                            </td>
                        </tr>
                      ))
                    )}
                </tbody>
            </table>
          </div>
        </Card>
      </div>
      <div className="lg:col-span-1">
        <Card className="p-6">
            <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100 mb-4">
              Attendance by Subject
            </h3>
            {subjectStats.length === 0 ? (
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                No subject attendance data available.
              </p>
            ) : (
              <ul className="space-y-3">
                {subjectStats.map(sub => {
                  const percentage = (sub.present / sub.total) * 100;
                  let barColor = 'bg-primary-500';
                  if (percentage < 90) barColor = 'bg-amber-500';
                  if (percentage < 75) barColor = 'bg-red-500';
                  
                  return (
                    <li key={sub.subject}>
                      <div className="flex justify-between items-center mb-1 text-sm">
                          <span className="font-medium">{sub.subject}</span>
                          <span className="font-semibold">{percentage.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-neutral-200 dark:bg-neutral-700 rounded-full h-2.5">
                          <div className={`${barColor} h-2.5 rounded-full`} style={{ width: `${percentage}%` }}></div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
        </Card>
      </div>
    </div>
  );
};

export default StudentAttendanceView;
