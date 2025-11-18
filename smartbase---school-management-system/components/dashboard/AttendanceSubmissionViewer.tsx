import React, { useState, useEffect } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { ClassAttendanceSession } from '../../types';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import Spinner from '../ui/Spinner';
import { getStatusBadgeColor } from '../../utils/attendanceUtils';

interface AttendanceSubmissionViewerProps {
  schoolId: string;
  currentUserId: string;
}

const AttendanceSubmissionViewer: React.FC<AttendanceSubmissionViewerProps> = ({
  schoolId,
  currentUserId,
}) => {
  const [submissions, setSubmissions] = useState<ClassAttendanceSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState<ClassAttendanceSession | null>(null);
  const [filter, setFilter] = useState<'all' | 'today' | 'week'>('all');

  useEffect(() => {
    loadSubmissions();
  }, [schoolId, filter]);

  const loadSubmissions = async () => {
    try {
      setLoading(true);
      const sessionsRef = collection(db, 'attendance_sessions');
      let q = query(
        sessionsRef,
        where('schoolId', '==', schoolId),
        where('status', '==', 'submitted'),
        orderBy('submittedAt', 'desc'),
        limit(50)
      );

      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as ClassAttendanceSession[];

      // Apply date filter
      let filtered = data;
      if (filter === 'today') {
        const today = new Date().toISOString().split('T')[0];
        filtered = data.filter(s => s.date === today);
      } else if (filter === 'week') {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        filtered = data.filter(s => new Date(s.date) >= weekAgo);
      }

      setSubmissions(filtered);
    } catch (error) {
      console.error('Error loading attendance submissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (session: ClassAttendanceSession) => {
    const total = session.studentRecords.length;
    const present = session.studentRecords.filter(r => r.status === 'Present').length;
    const absent = session.studentRecords.filter(r => r.status === 'Absent').length;
    const late = session.studentRecords.filter(r => r.status === 'Late').length;
    const excused = session.studentRecords.filter(r => r.status === 'Excused').length;
    const rate = total > 0 ? ((present + late + excused) / total) * 100 : 0;

    return { total, present, absent, late, excused, rate };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (selectedSubmission) {
    const stats = calculateStats(selectedSubmission);
    return (
      <div className="space-y-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
                {selectedSubmission.className} - {selectedSubmission.subjectName}
              </h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                Teacher: {selectedSubmission.teacherName} | Date: {selectedSubmission.date}
                {selectedSubmission.period && ` | ${selectedSubmission.period}`}
              </p>
            </div>
            <Button onClick={() => setSelectedSubmission(null)} variant="secondary">
              Back to List
            </Button>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <div className="p-4 bg-neutral-100 dark:bg-neutral-700 rounded-lg text-center">
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">Total</p>
            </div>
            <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg text-center">
              <p className="text-2xl font-bold text-emerald-600">{stats.present}</p>
              <p className="text-sm text-emerald-700 dark:text-emerald-400">Present</p>
            </div>
            <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg text-center">
              <p className="text-2xl font-bold text-red-600">{stats.absent}</p>
              <p className="text-sm text-red-700 dark:text-red-400">Absent</p>
            </div>
            <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg text-center">
              <p className="text-2xl font-bold text-amber-600">{stats.late}</p>
              <p className="text-sm text-amber-700 dark:text-amber-400">Late</p>
            </div>
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-center">
              <p className="text-2xl font-bold text-blue-600">{stats.rate.toFixed(1)}%</p>
              <p className="text-sm text-blue-700 dark:text-blue-400">Rate</p>
            </div>
          </div>

          {/* Student Records Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-neutral-50 dark:bg-neutral-700 border-b">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase">Student</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-700">
                {selectedSubmission.studentRecords.map((record) => (
                  <tr key={record.studentId} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={record.studentAvatar}
                          alt={record.studentName}
                          className="w-8 h-8 rounded-full"
                        />
                        <span className="font-medium">{record.studentName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge color={getStatusBadgeColor(record.status)}>
                        {record.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm text-neutral-600 dark:text-neutral-400">
                      {record.notes || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
            Attendance Submissions
          </h2>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={filter === 'all' ? 'primary' : 'secondary'}
              onClick={() => setFilter('all')}
            >
              All
            </Button>
            <Button
              size="sm"
              variant={filter === 'today' ? 'primary' : 'secondary'}
              onClick={() => setFilter('today')}
            >
              Today
            </Button>
            <Button
              size="sm"
              variant={filter === 'week' ? 'primary' : 'secondary'}
              onClick={() => setFilter('week')}
            >
              This Week
            </Button>
          </div>
        </div>

        {submissions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-neutral-500">No attendance submissions found.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {submissions.map((submission) => {
              const stats = calculateStats(submission);
              return (
                <Card
                  key={submission.id}
                  className="p-4 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => setSelectedSubmission(submission)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                        {submission.teacherName.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <h3 className="font-semibold text-neutral-900 dark:text-white">
                          {submission.className} - {submission.subjectName}
                        </h3>
                        <p className="text-sm text-neutral-600 dark:text-neutral-400">
                          Teacher: {submission.teacherName} | {submission.date}
                          {submission.period && ` | ${submission.period}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-2xl font-bold text-primary-600">
                          {stats.rate.toFixed(1)}%
                        </p>
                        <p className="text-xs text-neutral-500">Attendance Rate</p>
                      </div>
                      <div className="flex gap-2">
                        <Badge color="success">{stats.present}P</Badge>
                        <Badge color="error">{stats.absent}A</Badge>
                        <Badge color="warning">{stats.late}L</Badge>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
};

export default AttendanceSubmissionViewer;
