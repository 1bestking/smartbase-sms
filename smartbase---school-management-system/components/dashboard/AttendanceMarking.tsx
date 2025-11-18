import React, { useState, useMemo } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import { User, ClassAttendanceSession, AttendanceStudentRecord, AttendanceStatus } from '../../types';
import { ClipboardCheckIcon } from '../icons/ClipboardCheckIcon';
import { db } from '../../src/config/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { CheckCircleIcon } from '../icons/CheckCircleIcon';
import { XCircleIcon } from '../icons/XCircleIcon';
import { ClockIcon } from '../icons/ClockIcon';
import { getStatusBadgeColor } from '../../utils/attendanceUtils';
import { useAttendance } from '../../hooks/useAttendance';

interface AttendanceMarkingProps {
  students: User[];
  schoolId: string;
  classId: string;
  className: string;
  grade: number;
  subjectId: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
  onSave?: (session: ClassAttendanceSession) => void;
}

const AttendanceMarking: React.FC<AttendanceMarkingProps> = ({
  students,
  schoolId,
  classId,
  className,
  grade,
  subjectId,
  subjectName,
  teacherId,
  teacherName,
  onSave,
}) => {
  const { batchMarkAttendance, loading } = useAttendance({ schoolId });
  const [submitting, setSubmitting] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [period, setPeriod] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [attendance, setAttendance] = useState<Map<string, AttendanceStudentRecord>>(
    new Map(
      students.map((student) => [
        student.id,
        {
          studentId: student.id,
          studentName: student.name,
          studentAvatar: student.avatar,
          status: 'Present',
          notes: '',
        },
      ])
    )
  );

  // Filter students based on search
  const filteredStudents = useMemo(() => {
    if (!searchTerm) return students;
    return students.filter((s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [students, searchTerm]);

  // Calculate statistics
  const stats = useMemo(() => {
    const records = Array.from(attendance.values());
    return {
      total: records.length,
      present: records.filter((r) => r.status === 'Present').length,
      absent: records.filter((r) => r.status === 'Absent').length,
      late: records.filter((r) => r.status === 'Late').length,
      excused: records.filter((r) => r.status === 'Excused').length,
    };
  }, [attendance]);

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setAttendance((prev) => {
      const newMap = new Map(prev);
      const record = newMap.get(studentId);
      if (record) {
        newMap.set(studentId, { ...record, status });
      }
      return newMap;
    });
  };

  const handleNotesChange = (studentId: string, notes: string) => {
    setAttendance((prev) => {
      const newMap = new Map(prev);
      const record = newMap.get(studentId);
      if (record) {
        newMap.set(studentId, { ...record, notes });
      }
      return newMap;
    });
  };

  const handleBulkAction = (action: AttendanceStatus) => {
    setAttendance((prev) => {
      const newMap = new Map(prev);
      filteredStudents.forEach((student) => {
        const record = newMap.get(student.id);
        if (record) {
          newMap.set(student.id, { ...record, status: action });
        }
      });
      return newMap;
    });
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      const session: ClassAttendanceSession = {
        id: `session-${Date.now()}`,
        classId,
        className,
        grade,
        subjectId,
        subjectName,
        teacherId,
        teacherName,
        date,
        period: period || undefined,
        studentRecords: Array.from(attendance.values()),
        status: 'submitted',
        submittedAt: new Date().toISOString(),
      };

      // Prepare records and batch mark via hook
      const records = Array.from(attendance.values()).map((record) => ({
        studentId: record.studentId,
        studentName: record.studentName,
        classId,
        className,
        subject: subjectName,
        teacherId,
        teacherName,
        date,
        status: (record.status.toLowerCase() as any),
        notes: record.notes,
        schoolId,
      }));

      await batchMarkAttendance(records as any);

      // Save session summary document
      await addDoc(collection(db, 'attendance_sessions'), {
        ...session,
        schoolId,
        createdAt: new Date().toISOString(),
      });

      if (onSave) {
        onSave(session);
      }

      alert(`Attendance submitted successfully for ${className} - ${subjectName}!`);
      
      // Reset attendance for next session
      setAttendance(
        new Map(
          students.map((student) => [
            student.id,
            {
              studentId: student.id,
              studentName: student.name,
              studentAvatar: student.avatar,
              status: 'Present',
              notes: '',
            },
          ])
        )
      );
    } catch (error) {
      console.error('Error submitting attendance:', error);
      alert('Failed to submit attendance. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const attendanceRate = stats.total > 0 ? ((stats.present + stats.late + stats.excused) / stats.total) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card className="p-6 bg-gradient-to-r from-primary-500 to-primary-600 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <ClipboardCheckIcon className="w-12 h-12" />
            <div>
              <h1 className="text-3xl font-bold">Mark Attendance</h1>
              <p className="text-primary-100 mt-1">
                {className} - {subjectName}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-primary-100">Attendance Rate</p>
            <p className="text-4xl font-bold">{attendanceRate.toFixed(1)}%</p>
          </div>
        </div>
      </Card>

      {/* Controls */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Date</label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Period (Optional)</label>
            <Input
              placeholder="e.g., Period 1, Morning"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Search Students</label>
            <Input
              placeholder="Search by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full"
            />
          </div>
        </div>

        {/* Bulk Actions */}
        <div className="mt-6 pt-6 border-t border-neutral-200 dark:border-neutral-700">
          <h3 className="text-sm font-semibold mb-3">Bulk Actions:</h3>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleBulkAction('Present')}
            >
              <CheckCircleIcon className="w-4 h-4 mr-2" />
              Mark All Present
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleBulkAction('Absent')}
            >
              <XCircleIcon className="w-4 h-4 mr-2" />
              Mark All Absent
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleBulkAction('Late')}
            >
              <ClockIcon className="w-4 h-4 mr-2" />
              Mark All Late
            </Button>
          </div>
        </div>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="p-4 text-center">
          <p className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">{stats.total}</p>
          <p className="text-sm text-neutral-500">Total Students</p>
        </Card>
        <Card className="p-4 text-center bg-emerald-50 dark:bg-emerald-900/20">
          <p className="text-2xl font-bold text-emerald-600">{stats.present}</p>
          <p className="text-sm text-emerald-700 dark:text-emerald-400">Present</p>
        </Card>
        <Card className="p-4 text-center bg-error-50 dark:bg-error-900/20">
          <p className="text-2xl font-bold text-error-600">{stats.absent}</p>
          <p className="text-sm text-error-700 dark:text-error-400">Absent</p>
        </Card>
        <Card className="p-4 text-center bg-amber-50 dark:bg-amber-900/20">
          <p className="text-2xl font-bold text-amber-600">{stats.late}</p>
          <p className="text-sm text-amber-700 dark:text-amber-400">Late</p>
        </Card>
        <Card className="p-4 text-center bg-neutral-100 dark:bg-neutral-700">
          <p className="text-2xl font-bold text-neutral-600 dark:text-neutral-300">{stats.excused}</p>
          <p className="text-sm text-neutral-500">Excused</p>
        </Card>
      </div>

      {/* Student List */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-50 dark:bg-neutral-700 border-b border-neutral-200 dark:border-neutral-600">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                  Student
                </th>
                <th className="px-6 py-3 text-center text-xs font-semibold uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                  Actions
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                  Notes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-700">
              {filteredStudents.map((student) => {
                const record = attendance.get(student.id);
                if (!record) return null;

                return (
                  <tr
                    key={student.id}
                    className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={student.avatar}
                          alt={student.name}
                          className="w-10 h-10 rounded-full"
                        />
                        <div>
                          <p className="font-semibold text-neutral-800 dark:text-neutral-100">
                            {student.name}
                          </p>
                          <p className="text-xs text-neutral-500">{student.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <Badge color={getStatusBadgeColor(record.status)}>
                        {record.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant={record.status === 'Present' ? 'primary' : 'secondary'}
                          onClick={() => handleStatusChange(student.id, 'Present')}
                        >
                          Present
                        </Button>
                        <Button
                          size="sm"
                          variant={record.status === 'Absent' ? 'primary' : 'secondary'}
                          onClick={() => handleStatusChange(student.id, 'Absent')}
                        >
                          Absent
                        </Button>
                        <Button
                          size="sm"
                          variant={record.status === 'Late' ? 'primary' : 'secondary'}
                          onClick={() => handleStatusChange(student.id, 'Late')}
                        >
                          Late
                        </Button>
                        <Button
                          size="sm"
                          variant={record.status === 'Excused' ? 'primary' : 'secondary'}
                          onClick={() => handleStatusChange(student.id, 'Excused')}
                        >
                          Excused
                        </Button>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Input
                        placeholder="Add notes..."
                        value={record.notes}
                        onChange={(e) => handleNotesChange(student.id, e.target.value)}
                        className="w-full"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Submit Footer */}
        <div className="p-6 bg-neutral-50 dark:bg-neutral-800 border-t border-neutral-200 dark:border-neutral-700 flex justify-between items-center">
          <div className="text-sm text-neutral-600 dark:text-neutral-400">
            <p>
              <strong>{filteredStudents.length}</strong> students shown
              {searchTerm && <span> (filtered from {students.length})</span>}
            </p>
            <p className="mt-1">
              Attendance Rate: <strong className="text-primary-600">{attendanceRate.toFixed(1)}%</strong>
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => window.location.reload()}>
              Reset
            </Button>
            <Button onClick={handleSubmit} disabled={submitting || loading}>
              <CheckCircleIcon className="w-5 h-5 mr-2" />
              {submitting || loading ? 'Submitting...' : 'Submit Attendance'}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AttendanceMarking;
