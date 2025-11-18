import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  markAttendance,
  markBulkAttendance,
  getAttendanceByDate,
  getAttendanceSummary,
  AttendanceRecord,
} from '../../services/attendanceService';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../config/firebase';

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  grade?: number;
  className?: string;
}

export const AttendanceManagement: React.FC = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<Map<string, AttendanceRecord>>(
    new Map()
  );
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [selectedGrade, setSelectedGrade] = useState<number | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [summary, setSummary] = useState({
    totalStudents: 0,
    presentCount: 0,
    absentCount: 0,
    lateCount: 0,
    excusedCount: 0,
    attendanceRate: 0,
  });

  useEffect(() => {
    if (user?.schoolId) {
      loadStudents();
    }
  }, [user?.schoolId, selectedGrade]);

  useEffect(() => {
    if (user?.schoolId && students.length > 0) {
      loadAttendance();
    }
  }, [selectedDate, students]);

  useEffect(() => {
    if (user?.schoolId) {
      loadSummary();
    }
  }, [user?.schoolId, selectedDate]);

  const loadStudents = async () => {
    if (!user?.schoolId) return;

    try {
      setLoading(true);
      const usersRef = collection(db, 'users');
      let q = query(
        usersRef,
        where('schoolId', '==', user.schoolId),
        where('role', '==', 'student')
      );

      if (selectedGrade !== 'all') {
        q = query(q, where('grade', '==', selectedGrade));
      }

      const snapshot = await getDocs(q);
      const studentsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Student[];

      setStudents(studentsData.sort((a, b) => 
        `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`)
      ));
    } catch (error) {
      console.error('Error loading students:', error);
      alert('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const loadAttendance = async () => {
    if (!user?.schoolId) return;

    try {
      const records = await getAttendanceByDate(
        user.schoolId,
        selectedDate,
        selectedGrade === 'all' ? undefined : selectedGrade
      );

      const recordsMap = new Map<string, AttendanceRecord>();
      records.forEach((record) => {
        recordsMap.set(record.studentId, record);
      });

      setAttendanceRecords(recordsMap);
    } catch (error) {
      console.error('Error loading attendance:', error);
    }
  };

  const loadSummary = async () => {
    if (!user?.schoolId) return;

    try {
      const summaryData = await getAttendanceSummary(
        user.schoolId,
        selectedDate,
        selectedDate,
        selectedGrade === 'all' ? undefined : selectedGrade
      );

      setSummary({
        totalStudents: students.length,
        presentCount: summaryData.presentCount,
        absentCount: summaryData.absentCount,
        lateCount: summaryData.lateCount,
        excusedCount: summaryData.excusedCount,
        attendanceRate: summaryData.attendanceRate,
      });
    } catch (error) {
      console.error('Error loading summary:', error);
    }
  };

  const handleStatusChange = (studentId: string, status: AttendanceRecord['status']) => {
    const student = students.find((s) => s.id === studentId);
    if (!student || !user) return;

    const existingRecord = attendanceRecords.get(studentId);
    const updatedRecord: AttendanceRecord = {
      ...existingRecord,
      id: existingRecord?.id,
      schoolId: user.schoolId!,
      studentId,
      studentName: `${student.firstName} ${student.lastName}`,
      date: selectedDate,
      status,
      grade: student.grade,
      className: student.className,
      markedBy: user.uid,
      markedByName: `${user.firstName} ${user.lastName}`,
    };

    const newRecords = new Map(attendanceRecords);
    newRecords.set(studentId, updatedRecord);
    setAttendanceRecords(newRecords);
  };

  const handleMarkAll = (status: AttendanceRecord['status']) => {
    if (!user) return;

    const newRecords = new Map(attendanceRecords);
    students.forEach((student) => {
      newRecords.set(student.id, {
        ...newRecords.get(student.id),
        schoolId: user.schoolId!,
        studentId: student.id,
        studentName: `${student.firstName} ${student.lastName}`,
        date: selectedDate,
        status,
        grade: student.grade,
        className: student.className,
        markedBy: user.uid,
        markedByName: `${user.firstName} ${user.lastName}`,
      });
    });

    setAttendanceRecords(newRecords);
  };

  const handleSave = async () => {
    if (!user?.schoolId) return;

    try {
      setSaving(true);
      const recordsToSave = Array.from(attendanceRecords.values()).filter(
        (record) => record.status
      );

      if (recordsToSave.length === 0) {
        alert('No attendance records to save');
        return;
      }

      await markBulkAttendance(recordsToSave);
      alert(`Attendance saved successfully for ${recordsToSave.length} students`);
      await loadAttendance();
      await loadSummary();
    } catch (error) {
      console.error('Error saving attendance:', error);
      alert('Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  const getStatusColor = (status?: AttendanceRecord['status']) => {
    switch (status) {
      case 'present':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'absent':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'late':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'excused':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-600">Loading students...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Attendance Management</h2>
          <p className="text-gray-600 mt-1">Mark and manage student attendance</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {saving ? (
            <>
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Saving...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
              </svg>
              Save Attendance
            </>
          )}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-600">Total Students</div>
          <div className="text-2xl font-bold text-gray-900">{summary.totalStudents}</div>
        </div>
        <div className="bg-green-50 rounded-lg shadow p-4">
          <div className="text-sm text-green-600">Present</div>
          <div className="text-2xl font-bold text-green-700">{summary.presentCount}</div>
        </div>
        <div className="bg-red-50 rounded-lg shadow p-4">
          <div className="text-sm text-red-600">Absent</div>
          <div className="text-2xl font-bold text-red-700">{summary.absentCount}</div>
        </div>
        <div className="bg-yellow-50 rounded-lg shadow p-4">
          <div className="text-sm text-yellow-600">Late</div>
          <div className="text-2xl font-bold text-yellow-700">{summary.lateCount}</div>
        </div>
        <div className="bg-blue-50 rounded-lg shadow p-4">
          <div className="text-sm text-blue-600">Excused</div>
          <div className="text-2xl font-bold text-blue-700">{summary.excusedCount}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Grade</label>
            <select
              value={selectedGrade}
              onChange={(e) =>
                setSelectedGrade(e.target.value === 'all' ? 'all' : parseInt(e.target.value))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Grades</option>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((grade) => (
                <option key={grade} value={grade}>
                  Grade {grade}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Quick Actions</label>
            <div className="flex gap-2">
              <button
                onClick={() => handleMarkAll('present')}
                className="flex-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
              >
                Mark All Present
              </button>
              <button
                onClick={() => handleMarkAll('absent')}
                className="flex-1 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
              >
                Mark All Absent
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Student List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">#</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Grade</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Attendance Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {students.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                    No students found for the selected grade
                  </td>
                </tr>
              ) : (
                students.map((student, index) => {
                  const record = attendanceRecords.get(student.id);
                  const currentStatus = record?.status;

                  return (
                    <tr key={student.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-500">{index + 1}</td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">
                          {student.firstName} {student.lastName}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {student.grade ? `Grade ${student.grade}` : 'N/A'}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-2">
                          {(['present', 'absent', 'late', 'excused'] as const).map((status) => (
                            <button
                              key={status}
                              onClick={() => handleStatusChange(student.id, status)}
                              className={`px-4 py-2 rounded-lg border-2 font-medium capitalize transition-all ${
                                currentStatus === status
                                  ? getStatusColor(status)
                                  : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'
                              }`}
                            >
                              {status}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex gap-3">
          <svg className="w-6 h-6 text-blue-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <div>
            <h4 className="font-semibold text-blue-900 mb-1">Attendance Tips</h4>
            <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
              <li>Use "Mark All Present" for quick attendance marking</li>
              <li>Attendance is automatically saved for each student-date combination</li>
              <li>You can change attendance status and save again to update</li>
              <li>Click "Save Attendance" when you're done marking for the day</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceManagement;
