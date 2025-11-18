import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import { showToast } from '../../utils/toast';

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  grade: number;
  className?: string;
}

interface AttendanceRecord {
  id?: string;
  studentId: string;
  studentName: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  date: string;
  grade: number;
  subject: string;
  markedBy: string;
  markedByName: string;
  schoolId: string;
  notes?: string;
}

export const TeacherAttendance: React.FC = () => {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [selectedGrade, setSelectedGrade] = useState<number | ''>('');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [students, setStudents] = useState<Student[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<Map<string, AttendanceRecord>>(
    new Map()
  );
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const assignedSubjects = user?.subjects || [];
  const assignedGrades = user?.gradesAssigned || [];

  const loadStudents = useCallback(async () => {
    if (!user?.schoolId || !selectedGrade) return;

    try {
      setLoading(true);
      const usersRef = collection(db, 'users');
      const studentsQuery = query(
        usersRef,
        where('schoolId', '==', user.schoolId),
        where('role', '==', 'student'),
        where('grade', '==', selectedGrade)
      );

      const snapshot = await getDocs(studentsQuery);
      const studentsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Student[];

      setStudents(
        studentsData.sort((a, b) =>
          `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`)
        )
      );
    } catch (error) {
      console.error('Error loading students:', error);
      showToast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  }, [user?.schoolId, selectedGrade]);

  const loadAttendance = useCallback(async () => {
    if (!user?.schoolId || !selectedGrade || !selectedSubject) return;

    try {
      const attendanceRef = collection(db, 'attendance');
      const attendanceQuery = query(
        attendanceRef,
        where('schoolId', '==', user.schoolId),
        where('date', '==', selectedDate),
        where('grade', '==', selectedGrade),
        where('subject', '==', selectedSubject)
      );

      const snapshot = await getDocs(attendanceQuery);
      const recordsMap = new Map<string, AttendanceRecord>();

      snapshot.docs.forEach((doc) => {
        const data = doc.data() as AttendanceRecord;
        recordsMap.set(data.studentId, { ...data, id: doc.id });
      });

      setAttendanceRecords(recordsMap);
    } catch (error) {
      console.error('Error loading attendance:', error);
      showToast.error('Failed to load attendance records');
    }
  }, [user?.schoolId, selectedGrade, selectedSubject, selectedDate]);

  useEffect(() => {
    if (selectedGrade && selectedSubject) {
      loadStudents();
      loadAttendance();
    }
  }, [selectedGrade, selectedSubject, selectedDate, loadStudents, loadAttendance]);


  const handleStatusChange = (studentId: string, status: AttendanceRecord['status']) => {
    const student = students.find((s) => s.id === studentId);
    if (!student || !user || !selectedSubject || !selectedGrade) return;

    const existingRecord = attendanceRecords.get(studentId);
    const updatedRecord: AttendanceRecord = {
      ...existingRecord,
      studentId,
      studentName: `${student.firstName} ${student.lastName}`,
      status,
      date: selectedDate,
      grade: selectedGrade as number,
      subject: selectedSubject,
      markedBy: user.uid,
      markedByName: `${user.firstName} ${user.lastName}`,
      schoolId: user.schoolId!,
    };

    const newRecords = new Map(attendanceRecords);
    newRecords.set(studentId, updatedRecord);
    setAttendanceRecords(newRecords);
  };

  const handleBulkMark = (status: AttendanceRecord['status']) => {
    if (!user || !selectedSubject || !selectedGrade) return;

    const newRecords = new Map(attendanceRecords);
    students.forEach((student) => {
      newRecords.set(student.id, {
        ...newRecords.get(student.id),
        studentId: student.id,
        studentName: `${student.firstName} ${student.lastName}`,
        status,
        date: selectedDate,
        grade: selectedGrade as number,
        subject: selectedSubject,
        markedBy: user.uid,
        markedByName: `${user.firstName} ${user.lastName}`,
        schoolId: user.schoolId!,
      });
    });

    setAttendanceRecords(newRecords);
  };

  const handleSave = async () => {
    if (!user?.schoolId) return;

    try {
      setSaving(true);
      const recordsToSave = Array.from(attendanceRecords.values()).filter((r) => r.status);

      if (recordsToSave.length === 0) {
        showToast.error('No attendance records to save');
        return;
      }

      const attendanceRef = collection(db, 'attendance');

      // Save or update each record
      for (const record of recordsToSave) {
        if (record.id) {
          // Update existing record
          await updateDoc(doc(db, 'attendance', record.id), {
            ...record,
            updatedAt: serverTimestamp(),
          });
        } else {
          // Create new record
          await addDoc(attendanceRef, {
            ...record,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }

      showToast.success(`Attendance saved successfully for ${recordsToSave.length} students`);
      await loadAttendance();
    } catch (error) {
      console.error('Error saving attendance:', error);
      showToast.error('Failed to save attendance');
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

  const getAttendanceStats = () => {
    const present = Array.from(attendanceRecords.values()).filter(
      (r) => r.status === 'present'
    ).length;
    const absent = Array.from(attendanceRecords.values()).filter(
      (r) => r.status === 'absent'
    ).length;
    const late = Array.from(attendanceRecords.values()).filter((r) => r.status === 'late').length;
    const excused = Array.from(attendanceRecords.values()).filter(
      (r) => r.status === 'excused'
    ).length;

    return { present, absent, late, excused, total: students.length };
  };

  const stats = getAttendanceStats();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Attendance Management</h2>
          <p className="text-gray-600 mt-1">Mark attendance for your classes</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving || !selectedGrade || !selectedSubject}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {saving ? (
            <>
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Saving...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
                />
              </svg>
              Save Attendance
            </>
          )}
        </button>
      </div>

      {/* Class/Subject Selection */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Select Class & Subject</h3>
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
            <label className="block text-sm font-medium text-gray-700 mb-2">Grade *</label>
            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value ? Number(e.target.value) : '')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Grade</option>
              {assignedGrades.map((grade) => (
                <option key={grade} value={grade}>
                  Grade {grade}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Subject *</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Subject</option>
              {assignedSubjects.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {selectedGrade && selectedSubject ? (
        <>
          {/* Statistics Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-600">Total Students</div>
              <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            </div>
            <div className="bg-green-50 rounded-lg shadow p-4">
              <div className="text-sm text-green-600">Present</div>
              <div className="text-2xl font-bold text-green-700">{stats.present}</div>
            </div>
            <div className="bg-red-50 rounded-lg shadow p-4">
              <div className="text-sm text-red-600">Absent</div>
              <div className="text-2xl font-bold text-red-700">{stats.absent}</div>
            </div>
            <div className="bg-yellow-50 rounded-lg shadow p-4">
              <div className="text-sm text-yellow-600">Late</div>
              <div className="text-2xl font-bold text-yellow-700">{stats.late}</div>
            </div>
            <div className="bg-blue-50 rounded-lg shadow p-4">
              <div className="text-sm text-blue-600">Excused</div>
              <div className="text-2xl font-bold text-blue-700">{stats.excused}</div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex gap-3">
              <button
                onClick={() => handleBulkMark('present')}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Mark All Present
              </button>
              <button
                onClick={() => handleBulkMark('absent')}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Mark All Absent
              </button>
            </div>
          </div>

          {/* Student List */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-gray-600">Loading students...</div>
              </div>
            ) : students.length === 0 ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-gray-600">No students found for this grade</div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        #
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Student Name
                      </th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                        Attendance Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {students.map((student, index) => {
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
                          <td className="px-6 py-4">
                            <div className="flex justify-center gap-2">
                              {(['present', 'absent', 'late', 'excused'] as const).map(
                                (status) => (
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
                                )
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-8 text-center">
          <svg
            className="w-16 h-16 text-blue-400 mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            />
          </svg>
          <h3 className="text-lg font-semibold text-blue-900 mb-2">
            Select Grade & Subject to Begin
          </h3>
          <p className="text-blue-700">
            Choose a grade and subject from the dropdowns above to mark attendance for that class.
          </p>
        </div>
      )}
    </div>
  );
};

export default TeacherAttendance;
