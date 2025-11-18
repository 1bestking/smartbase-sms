import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import { useUsers } from '../../src/hooks/useUsers';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import TeacherAssignedTemplates from './TeacherAssignedTemplates';
import TeacherAssignedTemplatesView from './TeacherAssignedTemplatesView';
import AttendanceMarking from './AttendanceMarking';
import Spinner from '../ui/Spinner';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface TeacherAcademicsProps {
  currentUser: User;
}

type AcademicsView = 'home' | 'gradesheets' | 'attendance';

interface StudentPerformance {
  id: string;
  name: string;
  grade: number;
  subject: string;
  average: number;
}

interface ClassStats {
  totalStudents: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  attendanceRate: number;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const TeacherAcademics: React.FC<TeacherAcademicsProps> = ({ currentUser }) => {
  const [activeView, setActiveView] = useState<AcademicsView>('home');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [selectedGrade, setSelectedGrade] = useState<number>(0);
  const [topPerformers, setTopPerformers] = useState<StudentPerformance[]>([]);
  const [classStats, setClassStats] = useState<ClassStats | null>(null);
  const [loading, setLoading] = useState(true);

  const availableSubjects = (currentUser.subjects || []) as string[];
  const availableGrades = (currentUser.gradesAssigned || []) as number[];
  const schoolId = (currentUser as any)?.schoolId || 'school-1';

  // Initialize selections
  useEffect(() => {
    if (availableSubjects.length > 0 && !selectedSubject) {
      setSelectedSubject(availableSubjects[0]);
    }
    if (availableGrades.length > 0 && !selectedGrade) {
      setSelectedGrade(availableGrades[0]);
    }
  }, [availableSubjects, availableGrades, selectedSubject, selectedGrade]);

  // Load students for selected grade
  const { users: schoolStudents, loading: loadingStudents } = useUsers({ 
    schoolId, 
    role: 'student', 
    realtime: true 
  });
  
  const studentsInClass = (schoolStudents || []).filter((s: any) => s.grade === selectedGrade);

  // Load performance data
  useEffect(() => {
    if (selectedSubject && selectedGrade) {
      loadPerformanceData();
    }
  }, [selectedSubject, selectedGrade, schoolId]);

  const loadPerformanceData = async () => {
    try {
      setLoading(true);
      
      // Simulate loading top performers - in production, fetch from grades collection
      const mockTopPerformers: StudentPerformance[] = studentsInClass
        .slice(0, 5)
        .map((student: any, index) => ({
          id: student.id,
          name: student.name,
          grade: selectedGrade,
          subject: selectedSubject,
          average: 95 - (index * 3), // Mock scores
        }));

      setTopPerformers(mockTopPerformers);

      // Calculate class statistics
      const totalStudents = studentsInClass.length;
      const mockStats: ClassStats = {
        totalStudents,
        averageScore: 82.5,
        highestScore: 98,
        lowestScore: 65,
        attendanceRate: 92.3,
      };

      setClassStats(mockStats);
    } catch (error) {
      console.error('Error loading performance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderHome = () => {
    if (loading || loadingStudents) {
      return (
        <div className="flex items-center justify-center py-12">
          <Spinner size="lg" />
        </div>
      );
    }

    const gradeDistributionData = [
      { name: 'A (90-100)', value: 8, fill: COLORS[0] },
      { name: 'B (80-89)', value: 12, fill: COLORS[1] },
      { name: 'C (70-79)', value: 6, fill: COLORS[2] },
      { name: 'D (60-69)', value: 3, fill: COLORS[3] },
      { name: 'F (<60)', value: 1, fill: COLORS[4] },
    ];

    return (
      <div className="space-y-6">
        {/* Subject and Grade Selectors */}
        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Subject
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full px-4 py-2 border border-neutral-300 dark:border-neutral-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-neutral-700 dark:text-white"
              >
                {availableSubjects.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Grade/Class
              </label>
              <select
                value={selectedGrade}
                onChange={(e) => setSelectedGrade(Number(e.target.value))}
                className="w-full px-4 py-2 border border-neutral-300 dark:border-neutral-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-neutral-700 dark:text-white"
              >
                {availableGrades.map((grade) => (
                  <option key={grade} value={grade}>
                    Grade {grade}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Class Statistics */}
        {classStats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow p-6 text-white">
              <div className="text-sm font-medium text-blue-100">Total Students</div>
              <div className="text-3xl font-bold mt-2">{classStats.totalStudents}</div>
              <div className="text-sm text-blue-100 mt-2">In Grade {selectedGrade}</div>
            </div>
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow p-6 text-white">
              <div className="text-sm font-medium text-green-100">Class Average</div>
              <div className="text-3xl font-bold mt-2">{classStats.averageScore}%</div>
              <div className="text-sm text-green-100 mt-2">{selectedSubject}</div>
            </div>
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow p-6 text-white">
              <div className="text-sm font-medium text-purple-100">Attendance Rate</div>
              <div className="text-3xl font-bold mt-2">{classStats.attendanceRate}%</div>
              <div className="text-sm text-purple-100 mt-2">Last 30 days</div>
            </div>
            <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow p-6 text-white">
              <div className="text-sm font-medium text-orange-100">Score Range</div>
              <div className="text-3xl font-bold mt-2">{classStats.highestScore}</div>
              <div className="text-sm text-orange-100 mt-2">Highest: {classStats.highestScore} | Lowest: {classStats.lowestScore}</div>
            </div>
          </div>
        )}

        {/* Top Performers */}
        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-4">
            Top Performers - {selectedSubject}
          </h3>
          <div className="space-y-3">
            {topPerformers.length > 0 ? (
              topPerformers.map((student, index) => (
                <div
                  key={student.id}
                  className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-neutral-700 rounded-lg"
                >
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-300 font-bold">
                      #{index + 1}
                    </div>
                    <div>
                      <div className="font-medium text-neutral-900 dark:text-white">
                        {student.name}
                      </div>
                      <div className="text-sm text-neutral-500 dark:text-neutral-400">
                        Grade {student.grade}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {student.average}%
                    </div>
                    <div className="text-xs text-neutral-500 dark:text-neutral-400">Average</div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-neutral-500 dark:text-neutral-400 py-8">
                No performance data available yet
              </div>
            )}
          </div>
        </div>

        {/* Grade Distribution Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-neutral-800 rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-4">
              Grade Distribution
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={gradeDistributionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {gradeDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white dark:bg-neutral-800 rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-4">
              Performance Trends
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={[
                  { month: 'Sep', average: 78 },
                  { month: 'Oct', average: 82 },
                  { month: 'Nov', average: 85 },
                  { month: 'Dec', average: 83 },
                ]}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="average" fill="#0088FE" name="Class Average" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-4">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => setActiveView('gradesheets')}
              className="p-4 border-2 border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900 text-left transition-colors"
            >
              <div className="text-2xl mb-2">📋</div>
              <div className="font-semibold text-blue-900 dark:text-blue-100">
                Manage Grade Sheets
              </div>
              <div className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                View and edit grade sheets
              </div>
            </button>
            <button
              onClick={() => setActiveView('attendance')}
              className="p-4 border-2 border-green-200 dark:border-green-800 rounded-lg hover:bg-green-50 dark:hover:bg-green-900 text-left transition-colors"
            >
              <div className="text-2xl mb-2">✓</div>
              <div className="font-semibold text-green-900 dark:text-green-100">
                Mark Attendance
              </div>
              <div className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                Take today's attendance
              </div>
            </button>
            <button
              className="p-4 border-2 border-purple-200 dark:border-purple-800 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-900 text-left transition-colors"
            >
              <div className="text-2xl mb-2">📊</div>
              <div className="font-semibold text-purple-900 dark:text-purple-100">
                Generate Report
              </div>
              <div className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                Export class performance
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (activeView) {
      case 'home':
        return renderHome();
      case 'gradesheets':
        return (
          <TeacherAssignedTemplatesView
            schoolId={schoolId}
            teacherId={currentUser.id}
            teacherName={`${(currentUser as any).firstName || ''} ${(currentUser as any).lastName || ''}`.trim() || currentUser.name}
          />
        );
      case 'attendance':
        return loadingStudents ? (
          <div className="flex items-center justify-center py-12">
            <Spinner size="lg" />
          </div>
        ) : (
          <AttendanceMarking
            students={studentsInClass as any}
            schoolId={schoolId}
            classId={`class-${selectedGrade}`}
            className={`Grade ${selectedGrade}`}
            grade={selectedGrade}
            subjectId={selectedSubject.toLowerCase().replace(/\s+/g, '-')}
            subjectName={selectedSubject}
            teacherId={currentUser.id}
            teacherName={currentUser.name}
          />
        );
      default:
        return renderHome();
    }
  };

  return (
    <div className="space-y-6">
      {/* Navigation Tabs */}
      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow">
        <nav className="flex space-x-1 p-2" aria-label="Academics Navigation">
          {[
            { id: 'home', label: 'Home', icon: '🏠' },
            { id: 'gradesheets', label: 'Master Grade Sheets', icon: '📋' },
            { id: 'attendance', label: 'Attendance', icon: '✓' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveView(tab.id as AcademicsView)}
              className={`flex-1 flex items-center justify-center space-x-2 px-4 py-3 rounded-lg font-medium text-sm transition-colors ${
                activeView === tab.id
                  ? 'bg-primary-500 text-white'
                  : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-700'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Content Area */}
      <div>{renderContent()}</div>
    </div>
  );
};

export default TeacherAcademics;
