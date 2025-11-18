import React, { useState, useMemo } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Badge from '../ui/Badge';
import Tabs from '../ui/Tabs';
import { AttendanceRecord, User } from '../../types';
import { ChartBarIcon } from '../icons/ChartBarIcon';
import { DocumentArrowDownIcon } from '../icons/DocumentArrowDownIcon';
import { CalendarIcon } from '../icons/CalendarIcon';
import { UsersIcon } from '../icons/UsersIcon';
import {
  calculateAttendanceRate,
  getAttendanceRateColor,
  getStatusBadgeColor,
  generateAttendanceReport,
  generateDailySummary,
  exportAttendanceToCSV,
  getDateRangePresets,
} from '../../utils/attendanceUtils';

interface AttendanceReportsProps {
  records: AttendanceRecord[];
  students: User[];
}

const AttendanceReports: React.FC<AttendanceReportsProps> = ({ records, students }) => {
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>(() => {
    const presets = getDateRangePresets();
    return presets.thisMonth;
  });
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');

  // Filter records based on selections
  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const dateMatch = record.date >= dateRange.start && record.date <= dateRange.end;
      const studentMatch = !selectedStudent || record.studentId === selectedStudent;
      const classMatch = !selectedClass || record.classId === selectedClass;
      const subjectMatch = !selectedSubject || record.subjectId === selectedSubject;
      const searchMatch =
        !searchTerm ||
        record.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.className.toLowerCase().includes(searchTerm.toLowerCase());

      return dateMatch && studentMatch && classMatch && subjectMatch && searchMatch;
    });
  }, [records, dateRange, selectedStudent, selectedClass, selectedSubject, searchTerm]);

  // Calculate overall statistics
  const overallStats = useMemo(() => {
    const totalRecords = filteredRecords.length;
    const present = filteredRecords.filter((r) => r.status === 'Present').length;
    const absent = filteredRecords.filter((r) => r.status === 'Absent').length;
    const late = filteredRecords.filter((r) => r.status === 'Late').length;
    const excused = filteredRecords.filter((r) => r.status === 'Excused').length;
    const attendanceRate = calculateAttendanceRate(present + late + excused, totalRecords);

    return { totalRecords, present, absent, late, excused, attendanceRate };
  }, [filteredRecords]);

  // Get unique classes and subjects for filters
  const classes = useMemo(() => {
    const uniqueClasses = new Set(records.map((r) => r.classId));
    return Array.from(uniqueClasses).map((id) => {
      const record = records.find((r) => r.classId === id);
      return { id, name: record?.className || id };
    });
  }, [records]);

  const subjects = useMemo(() => {
    const uniqueSubjects = new Set(records.map((r) => r.subjectId));
    return Array.from(uniqueSubjects).map((id) => {
      const record = records.find((r) => r.subjectId === id);
      return { id, name: record?.subjectName || id };
    });
  }, [records]);

  // Student attendance summary
  const studentSummary = useMemo(() => {
    const summaryMap = new Map<string, {
      studentId: string;
      studentName: string;
      total: number;
      present: number;
      absent: number;
      late: number;
      excused: number;
      rate: number;
    }>();

    filteredRecords.forEach((record) => {
      if (!summaryMap.has(record.studentId)) {
        summaryMap.set(record.studentId, {
          studentId: record.studentId,
          studentName: record.studentName,
          total: 0,
          present: 0,
          absent: 0,
          late: 0,
          excused: 0,
          rate: 0,
        });
      }

      const summary = summaryMap.get(record.studentId)!;
      summary.total++;
      if (record.status === 'Present') summary.present++;
      if (record.status === 'Absent') summary.absent++;
      if (record.status === 'Late') summary.late++;
      if (record.status === 'Excused') summary.excused++;
    });

    return Array.from(summaryMap.values())
      .map((s) => ({
        ...s,
        rate: calculateAttendanceRate(s.present + s.late + s.excused, s.total),
      }))
      .sort((a, b) => b.rate - a.rate);
  }, [filteredRecords]);

  // Class attendance summary
  const classSummary = useMemo(() => {
    const summaryMap = new Map<string, {
      classId: string;
      className: string;
      total: number;
      present: number;
      absent: number;
      rate: number;
    }>();

    filteredRecords.forEach((record) => {
      if (!summaryMap.has(record.classId)) {
        summaryMap.set(record.classId, {
          classId: record.classId,
          className: record.className,
          total: 0,
          present: 0,
          absent: 0,
          rate: 0,
        });
      }

      const summary = summaryMap.get(record.classId)!;
      summary.total++;
      if (record.status === 'Present' || record.status === 'Late' || record.status === 'Excused') {
        summary.present++;
      }
      if (record.status === 'Absent') {
        summary.absent++;
      }
    });

    return Array.from(summaryMap.values())
      .map((s) => ({
        ...s,
        rate: calculateAttendanceRate(s.present, s.total),
      }))
      .sort((a, b) => b.rate - a.rate);
  }, [filteredRecords]);

  const handleExportCSV = () => {
    const csv = exportAttendanceToCSV(filteredRecords);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `attendance_report_${dateRange.start}_to_${dateRange.end}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleQuickDateRange = (preset: 'today' | 'thisWeek' | 'thisMonth' | 'lastMonth') => {
    const presets = getDateRangePresets();
    setDateRange(presets[preset]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6 bg-gradient-to-r from-primary-500 to-primary-600 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <ChartBarIcon className="w-12 h-12" />
            <div>
              <h1 className="text-3xl font-bold">Attendance Reports</h1>
              <p className="text-primary-100 mt-1">View and analyze attendance data</p>
            </div>
          </div>
          <Button variant="secondary" onClick={handleExportCSV}>
            <DocumentArrowDownIcon className="w-5 h-5 mr-2" />
            Export CSV
          </Button>
        </div>
      </Card>

      {/* Filters */}
      <Card className="p-6">
        <h3 className="text-lg font-bold mb-4">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Date Range */}
          <div>
            <label className="block text-sm font-medium mb-2">Start Date</label>
            <Input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">End Date</label>
            <Input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
            />
          </div>

          {/* Class Filter */}
          <div>
            <label className="block text-sm font-medium mb-2">Class</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-600 rounded-md bg-white dark:bg-neutral-800"
            >
              <option value="">All Classes</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name}
                </option>
              ))}
            </select>
          </div>

          {/* Subject Filter */}
          <div>
            <label className="block text-sm font-medium mb-2">Subject</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-600 rounded-md bg-white dark:bg-neutral-800"
            >
              <option value="">All Subjects</option>
              {subjects.map((subj) => (
                <option key={subj.id} value={subj.id}>
                  {subj.name}
                </option>
              ))}
            </select>
          </div>

          {/* Search */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">Search</label>
            <Input
              placeholder="Search by student or class name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Quick Date Ranges */}
        <div className="mt-4 flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => handleQuickDateRange('today')}>
            Today
          </Button>
          <Button size="sm" variant="secondary" onClick={() => handleQuickDateRange('thisWeek')}>
            This Week
          </Button>
          <Button size="sm" variant="secondary" onClick={() => handleQuickDateRange('thisMonth')}>
            This Month
          </Button>
          <Button size="sm" variant="secondary" onClick={() => handleQuickDateRange('lastMonth')}>
            Last Month
          </Button>
        </div>
      </Card>

      {/* Overall Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <Card className="p-4 text-center">
          <p className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">
            {overallStats.totalRecords}
          </p>
          <p className="text-sm text-neutral-500">Total Records</p>
        </Card>
        <Card className="p-4 text-center bg-emerald-50 dark:bg-emerald-900/20">
          <p className="text-2xl font-bold text-emerald-600">{overallStats.present}</p>
          <p className="text-sm text-emerald-700 dark:text-emerald-400">Present</p>
        </Card>
        <Card className="p-4 text-center bg-error-50 dark:bg-error-900/20">
          <p className="text-2xl font-bold text-error-600">{overallStats.absent}</p>
          <p className="text-sm text-error-700 dark:text-error-400">Absent</p>
        </Card>
        <Card className="p-4 text-center bg-amber-50 dark:bg-amber-900/20">
          <p className="text-2xl font-bold text-amber-600">{overallStats.late}</p>
          <p className="text-sm text-amber-700 dark:text-amber-400">Late</p>
        </Card>
        <Card className="p-4 text-center bg-neutral-100 dark:bg-neutral-700">
          <p className="text-2xl font-bold text-neutral-600 dark:text-neutral-300">
            {overallStats.excused}
          </p>
          <p className="text-sm text-neutral-500">Excused</p>
        </Card>
        <Card className="p-4 text-center bg-primary-50 dark:bg-primary-900/20">
          <p className="text-2xl font-bold text-primary-600">{overallStats.attendanceRate.toFixed(1)}%</p>
          <p className="text-sm text-primary-700 dark:text-primary-400">Attendance Rate</p>
        </Card>
      </div>

      {/* Tabbed Reports */}
      <Card className="p-6">
        <Tabs tabs={['By Student', 'By Class', 'All Records']}>
          {(activeTab) => (
            <div className="mt-6">
              {/* By Student Tab */}
              {activeTab === 'By Student' && (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-neutral-50 dark:bg-neutral-700 border-b">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold uppercase">Student</th>
                        <th className="px-6 py-3 text-center text-xs font-semibold uppercase">Total</th>
                        <th className="px-6 py-3 text-center text-xs font-semibold uppercase">Present</th>
                        <th className="px-6 py-3 text-center text-xs font-semibold uppercase">Absent</th>
                        <th className="px-6 py-3 text-center text-xs font-semibold uppercase">Late</th>
                        <th className="px-6 py-3 text-center text-xs font-semibold uppercase">Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200 dark:divide-neutral-700">
                      {studentSummary.map((student) => (
                        <tr key={student.studentId} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
                          <td className="px-6 py-4 font-medium">{student.studentName}</td>
                          <td className="px-6 py-4 text-center">{student.total}</td>
                          <td className="px-6 py-4 text-center text-emerald-600">{student.present}</td>
                          <td className="px-6 py-4 text-center text-error-600">{student.absent}</td>
                          <td className="px-6 py-4 text-center text-amber-600">{student.late}</td>
                          <td className="px-6 py-4 text-center">
                            <Badge color={student.rate >= 90 ? 'success' : student.rate >= 75 ? 'warning' : 'error'}>
                              {student.rate.toFixed(1)}%
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* By Class Tab */}
              {activeTab === 'By Class' && (
                <div className="space-y-4">
                  {classSummary.map((cls) => (
                    <Card key={cls.classId} className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-bold text-lg">{cls.className}</h4>
                          <p className="text-sm text-neutral-500">
                            {cls.total} records · {cls.present} present · {cls.absent} absent
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-3xl font-bold text-primary-600">{cls.rate.toFixed(1)}%</p>
                          <p className="text-xs text-neutral-500">Attendance Rate</p>
                        </div>
                      </div>
                      <div className="mt-4">
                        <div className="w-full bg-neutral-200 dark:bg-neutral-700 rounded-full h-3">
                          <div
                            className={`h-3 rounded-full ${
                              cls.rate >= 90
                                ? 'bg-emerald-500'
                                : cls.rate >= 75
                                ? 'bg-amber-500'
                                : 'bg-error-500'
                            }`}
                            style={{ width: `${cls.rate}%` }}
                          ></div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {/* All Records Tab */}
              {activeTab === 'All Records' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-neutral-50 dark:bg-neutral-700 border-b">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase">Date</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase">Student</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase">Class</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase">Subject</th>
                        <th className="px-4 py-3 text-center text-xs font-semibold uppercase">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200 dark:divide-neutral-700">
                      {filteredRecords.slice(0, 100).map((record) => (
                        <tr key={record.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
                          <td className="px-4 py-3">{new Date(record.date).toLocaleDateString()}</td>
                          <td className="px-4 py-3 font-medium">{record.studentName}</td>
                          <td className="px-4 py-3">{record.className}</td>
                          <td className="px-4 py-3">{record.subjectName}</td>
                          <td className="px-4 py-3 text-center">
                            <Badge color={getStatusBadgeColor(record.status)}>{record.status}</Badge>
                          </td>
                          <td className="px-4 py-3 text-xs text-neutral-500">{record.notes || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredRecords.length > 100 && (
                    <p className="text-center text-sm text-neutral-500 mt-4">
                      Showing first 100 of {filteredRecords.length} records. Export CSV for full data.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </Tabs>
      </Card>
    </div>
  );
};

export default AttendanceReports;
