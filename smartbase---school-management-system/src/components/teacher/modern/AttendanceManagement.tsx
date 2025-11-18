import React, { useState, useEffect } from 'react';
import { GlassCard } from '../../ui/3d/GlassCard';
import { StatusBadge } from '../../ui/3d/StatusBadge';
import { useDashboardContext } from '../../../context/TeacherDashboardContext';
import { useAttendanceSubmission } from '../../../hooks/teacher/useTeacherData';
import { TeacherService } from '../../../services/teacher/teacherService';
import type { AttendanceRecord } from '../../../types/teacher';
import { colorPalette } from '../../../utils/teacher/designSystem';

interface AttendanceManagementProps {
  teacherId: string;
  teacherName: string;
  schoolId: string;
  adminId: string;
}

type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export const AttendanceManagement: React.FC<AttendanceManagementProps> = ({
  teacherId,
  teacherName,
  schoolId,
  adminId
}) => {
  const { selectedAssignment, selectedSubject, setActiveView } = useDashboardContext();
  const { saveDraft, submitToAdmin, saving, submitting } = useAttendanceSubmission();

  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [submissionId, setSubmissionId] = useState<string | null>(null);

  // Initialize attendance records for students
  useEffect(() => {
    if (selectedAssignment) {
      const initialAttendance: AttendanceRecord[] = selectedAssignment.students.map(student => ({
        studentId: student.studentId,
        studentName: student.studentName,
        rollNumber: student.rollNumber,
        status: 'present' as AttendanceStatus,
        remarks: ''
      }));
      setAttendance(initialAttendance);
    }
  }, [selectedAssignment]);

  const handleStatusChange = (index: number, status: AttendanceStatus) => {
    const newAttendance = [...attendance];
    newAttendance[index].status = status;
    setAttendance(newAttendance);
  };

  const handleRemarksChange = (index: number, remarks: string) => {
    const newAttendance = [...attendance];
    newAttendance[index].remarks = remarks;
    setAttendance(newAttendance);
  };

  const handleBulkAction = (status: AttendanceStatus) => {
    const newAttendance = attendance.map(record => ({
      ...record,
      status
    }));
    setAttendance(newAttendance);
  };

  const handleSaveDraft = async () => {
    if (!selectedAssignment || !selectedSubject) return;

    const stats = TeacherService.calculateAttendanceStats(attendance);
    const date = new Date(selectedDate);

    const submission = {
      teacherId,
      teacherName,
      adminId,
      schoolId,
      classId: selectedAssignment.classId,
      className: selectedAssignment.className,
      grade: selectedAssignment.grade,
      subject: selectedSubject.subjectName,
      section: selectedAssignment.section,
      date: selectedDate,
      dayOfWeek: date.toLocaleDateString('en-US', { weekday: 'long' }),
      period: 'Morning',
      attendance,
      stats,
      status: 'draft' as const
    };

    try {
      const id = await saveDraft(submission);
      setSubmissionId(id);
      alert('✅ Attendance draft saved successfully!');
    } catch (error) {
      alert('❌ Failed to save attendance draft');
    }
  };

  const handleSubmit = async () => {
    if (!submissionId) {
      await handleSaveDraft();
    }
    
    if (submissionId) {
      try {
        await submitToAdmin(submissionId);
        alert('✅ Attendance submitted to admin!');
        setActiveView('subject-selection');
      } catch (error) {
        alert('❌ Failed to submit attendance');
      }
    }
  };

  if (!selectedAssignment || !selectedSubject) {
    return (
      <div className="p-8">
        <div className="text-center py-12">
          <div className="text-6xl mb-4">⚠️</div>
          <h3 className="text-2xl font-bold text-white mb-2">No Class or Subject Selected</h3>
          <button
            onClick={() => setActiveView('class-selection')}
            className="mt-6 px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-xl text-white transition-all duration-300"
          >
            ← Back to Classes
          </button>
        </div>
      </div>
    );
  }

  const stats = TeacherService.calculateAttendanceStats(attendance);

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Mark Attendance</h2>
          <p className="text-white/60">
            {selectedAssignment.className} - {selectedSubject.subjectName}
          </p>
        </div>
      </div>

      {/* Date and Info Bar */}
      <GlassCard>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-white/60 text-sm mb-2 block">Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
              />
            </div>
            <div>
              <label className="text-white/60 text-sm mb-2 block">Class</label>
              <div className="px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white">
                {selectedAssignment.className}
              </div>
            </div>
            <div>
              <label className="text-white/60 text-sm mb-2 block">Subject</label>
              <div className="px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white">
                {selectedSubject.subjectName}
              </div>
            </div>
            <div>
              <label className="text-white/60 text-sm mb-2 block">Total Students</label>
              <div className="px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white">
                {attendance.length}
              </div>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <GlassCard gradient={colorPalette.success.gradient}>
          <div className="p-6 text-center">
            <div className="text-4xl font-bold text-white mb-1">{stats.present}</div>
            <div className="text-sm text-white/80">Present</div>
          </div>
        </GlassCard>
        <GlassCard gradient={colorPalette.danger.gradient}>
          <div className="p-6 text-center">
            <div className="text-4xl font-bold text-white mb-1">{stats.absent}</div>
            <div className="text-sm text-white/80">Absent</div>
          </div>
        </GlassCard>
        <GlassCard gradient={colorPalette.warning.gradient}>
          <div className="p-6 text-center">
            <div className="text-4xl font-bold text-white mb-1">{stats.late}</div>
            <div className="text-sm text-white/80">Late</div>
          </div>
        </GlassCard>
        <GlassCard gradient={colorPalette.info.gradient}>
          <div className="p-6 text-center">
            <div className="text-4xl font-bold text-white mb-1">{stats.excused}</div>
            <div className="text-sm text-white/80">Excused</div>
          </div>
        </GlassCard>
        <GlassCard gradient={colorPalette.primary.gradient}>
          <div className="p-6 text-center">
            <div className="text-4xl font-bold text-white mb-1">{stats.attendanceRate.toFixed(0)}%</div>
            <div className="text-sm text-white/80">Rate</div>
          </div>
        </GlassCard>
      </div>

      {/* Bulk Actions */}
      <GlassCard>
        <div className="p-6">
          <h3 className="text-lg font-bold text-white mb-4">Quick Actions</h3>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => handleBulkAction('present')}
              className="px-4 py-2 bg-green-500/20 hover:bg-green-500/30 border border-green-500/40 rounded-lg text-green-200 transition-all duration-300"
            >
              ✓ Mark All Present
            </button>
            <button
              onClick={() => handleBulkAction('absent')}
              className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 rounded-lg text-red-200 transition-all duration-300"
            >
              ✗ Mark All Absent
            </button>
            <button
              onClick={() => handleBulkAction('late')}
              className="px-4 py-2 bg-yellow-500/20 hover:bg-yellow-500/30 border border-yellow-500/40 rounded-lg text-yellow-200 transition-all duration-300"
            >
              ⏰ Mark All Late
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Attendance Grid */}
      <GlassCard>
        <div className="p-6">
          <h3 className="text-lg font-bold text-white mb-4">Student Attendance</h3>
          <div className="space-y-3">
            {attendance.map((record, index) => (
              <div
                key={record.studentId}
                className="flex flex-col md:flex-row md:items-center gap-4 p-4 bg-white/5 rounded-lg border border-white/10"
              >
                <div className="flex-1">
                  <div className="text-white font-medium">{record.studentName}</div>
                  <div className="text-white/60 text-sm">Roll No: {record.rollNumber}</div>
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => handleStatusChange(index, 'present')}
                    className={`px-4 py-2 rounded-lg transition-all duration-300 ${
                      record.status === 'present'
                        ? 'bg-green-500 text-white'
                        : 'bg-white/10 text-white/60 hover:bg-white/20'
                    }`}
                  >
                    ✓ Present
                  </button>
                  <button
                    onClick={() => handleStatusChange(index, 'absent')}
                    className={`px-4 py-2 rounded-lg transition-all duration-300 ${
                      record.status === 'absent'
                        ? 'bg-red-500 text-white'
                        : 'bg-white/10 text-white/60 hover:bg-white/20'
                    }`}
                  >
                    ✗ Absent
                  </button>
                  <button
                    onClick={() => handleStatusChange(index, 'late')}
                    className={`px-4 py-2 rounded-lg transition-all duration-300 ${
                      record.status === 'late'
                        ? 'bg-yellow-500 text-white'
                        : 'bg-white/10 text-white/60 hover:bg-white/20'
                    }`}
                  >
                    ⏰ Late
                  </button>
                  <button
                    onClick={() => handleStatusChange(index, 'excused')}
                    className={`px-4 py-2 rounded-lg transition-all duration-300 ${
                      record.status === 'excused'
                        ? 'bg-blue-500 text-white'
                        : 'bg-white/10 text-white/60 hover:bg-white/20'
                    }`}
                  >
                    📝 Excused
                  </button>
                </div>

                <input
                  type="text"
                  value={record.remarks || ''}
                  onChange={(e) => handleRemarksChange(index, e.target.value)}
                  placeholder="Remarks (optional)"
                  className="md:w-48 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-sm placeholder-white/40"
                />
              </div>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Actions */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleSaveDraft}
          disabled={saving}
          className="px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-xl text-white transition-all duration-300 disabled:opacity-50"
        >
          {saving ? 'Saving...' : '💾 Save Draft'}
        </button>
        <button
          onClick={handleSubmit}
          disabled={submitting}
          style={{ background: colorPalette.success.gradient }}
          className="px-6 py-3 rounded-xl text-white font-medium transition-all duration-300 hover:scale-105 disabled:opacity-50"
        >
          {submitting ? 'Submitting...' : '📤 Submit to Admin'}
        </button>
        <button
          onClick={() => setActiveView('subject-selection')}
          className="px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-xl text-white transition-all duration-300"
        >
          ← Back to Subjects
        </button>
      </div>
    </div>
  );
};
