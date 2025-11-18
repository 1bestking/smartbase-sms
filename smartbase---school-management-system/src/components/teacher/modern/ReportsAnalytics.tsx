import React, { useState, useEffect } from 'react';
import { GlassCard } from '../../ui/3d/GlassCard';
import { useDashboardContext } from '../../../context/TeacherDashboardContext';
import { TeacherService } from '../../../services/teacher/teacherService';
import { colorPalette } from '../../../utils/teacher/designSystem';

interface ReportsAnalyticsProps {
  teacherId: string;
  schoolId: string;
}

type ReportType = 'overview' | 'grades' | 'attendance' | 'performance' | 'assignments';

export const ReportsAnalytics: React.FC<ReportsAnalyticsProps> = ({
  teacherId,
  schoolId
}) => {
  const { selectedAssignment, selectedSubject, setActiveView } = useDashboardContext();
  const [reportType, setReportType] = useState<ReportType>('overview');
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    loadAnalytics();
  }, [reportType, dateRange]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const data = await TeacherService.getAnalytics(
        teacherId,
        schoolId,
        reportType,
        dateRange.startDate,
        dateRange.endDate
      );
      setAnalyticsData(data);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportReport = (format: 'pdf' | 'excel' | 'csv') => {
    alert(`Exporting report as ${format.toUpperCase()}...`);
    // Implementation would use jsPDF or similar library
  };

  // Overview Report
  if (reportType === 'overview') {
    return (
      <div className="p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">Reports & Analytics</h2>
            <p className="text-white/60">Comprehensive insights into your teaching</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => exportReport('pdf')}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-lg text-white transition-all duration-300"
            >
              📄 Export PDF
            </button>
            <button
              onClick={() => exportReport('excel')}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-lg text-white transition-all duration-300"
            >
              📊 Export Excel
            </button>
          </div>
        </div>

        {/* Date Range Selector */}
        <GlassCard>
          <div className="p-6">
            <h3 className="text-lg font-bold text-white mb-4">Date Range</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-white/80 text-sm mb-2 block">Start Date</label>
                <input
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                />
              </div>
              <div>
                <label className="text-white/80 text-sm mb-2 block">End Date</label>
                <input
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                />
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <GlassCard gradient={colorPalette.primary.gradient}>
            <div className="p-6 text-center">
              <div className="text-4xl font-bold text-white mb-1">12</div>
              <div className="text-sm text-white/80">Total Classes</div>
            </div>
          </GlassCard>
          <GlassCard gradient={colorPalette.success.gradient}>
            <div className="p-6 text-center">
              <div className="text-4xl font-bold text-white mb-1">350</div>
              <div className="text-sm text-white/80">Total Students</div>
            </div>
          </GlassCard>
          <GlassCard gradient={colorPalette.warning.gradient}>
            <div className="p-6 text-center">
              <div className="text-4xl font-bold text-white mb-1">87%</div>
              <div className="text-sm text-white/80">Avg Attendance</div>
            </div>
          </GlassCard>
          <GlassCard gradient={colorPalette.info.gradient}>
            <div className="p-6 text-center">
              <div className="text-4xl font-bold text-white mb-1">78%</div>
              <div className="text-sm text-white/80">Avg Grade</div>
            </div>
          </GlassCard>
        </div>

        {/* Report Categories */}
        <div>
          <h3 className="text-2xl font-bold text-white mb-6">Select Report Type</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <GlassCard hover onClick={() => setReportType('grades')}>
              <div className="p-6 text-center">
                <div className="text-5xl mb-4">📊</div>
                <h4 className="text-xl font-bold text-white mb-2">Grade Reports</h4>
                <p className="text-white/60 text-sm">Student performance & distributions</p>
              </div>
            </GlassCard>

            <GlassCard hover onClick={() => setReportType('attendance')}>
              <div className="p-6 text-center">
                <div className="text-5xl mb-4">📅</div>
                <h4 className="text-xl font-bold text-white mb-2">Attendance</h4>
                <p className="text-white/60 text-sm">Attendance trends & patterns</p>
              </div>
            </GlassCard>

            <GlassCard hover onClick={() => setReportType('performance')}>
              <div className="p-6 text-center">
                <div className="text-5xl mb-4">📈</div>
                <h4 className="text-xl font-bold text-white mb-2">Performance</h4>
                <p className="text-white/60 text-sm">Student progress tracking</p>
              </div>
            </GlassCard>

            <GlassCard hover onClick={() => setReportType('assignments')}>
              <div className="p-6 text-center">
                <div className="text-5xl mb-4">📚</div>
                <h4 className="text-xl font-bold text-white mb-2">Assignments</h4>
                <p className="text-white/60 text-sm">Submission & completion rates</p>
              </div>
            </GlassCard>
          </div>
        </div>

        {/* Recent Activity */}
        <GlassCard>
          <div className="p-6">
            <h3 className="text-xl font-bold text-white mb-4">Recent Analytics</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                <div>
                  <div className="text-white font-medium">Grade 10A - Mathematics</div>
                  <div className="text-white/60 text-sm">Average: 85% • Highest: 98%</div>
                </div>
                <span className="text-green-400">↑ 5%</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                <div>
                  <div className="text-white font-medium">Grade 11B - Physics</div>
                  <div className="text-white/60 text-sm">Attendance: 92%</div>
                </div>
                <span className="text-green-400">↑ 3%</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                <div>
                  <div className="text-white font-medium">Grade 9C - Chemistry</div>
                  <div className="text-white/60 text-sm">Assignment Completion: 78%</div>
                </div>
                <span className="text-red-400">↓ 2%</span>
              </div>
            </div>
          </div>
        </GlassCard>

        <button
          onClick={() => setActiveView('overview')}
          className="px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-xl text-white transition-all duration-300"
        >
          ← Back to Dashboard
        </button>
      </div>
    );
  }

  // Grade Report View
  if (reportType === 'grades') {
    return (
      <div className="p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">Grade Distribution Report</h2>
            <p className="text-white/60">{dateRange.startDate} to {dateRange.endDate}</p>
          </div>
          <button
            onClick={() => setReportType('overview')}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-lg text-white transition-all duration-300"
          >
            ← Back
          </button>
        </div>

        {/* Grade Distribution Chart */}
        <GlassCard>
          <div className="p-6">
            <h3 className="text-xl font-bold text-white mb-6">Grade Distribution</h3>
            <div className="grid grid-cols-5 gap-4">
              {['A', 'B', 'C', 'D', 'F'].map((grade, idx) => {
                const counts = [45, 78, 102, 45, 12];
                const colors = ['bg-green-500', 'bg-blue-500', 'bg-yellow-500', 'bg-orange-500', 'bg-red-500'];
                return (
                  <div key={grade} className="text-center">
                    <div className={`h-40 ${colors[idx]} rounded-t-lg relative`} style={{ height: `${(counts[idx] / 150) * 160}px` }}>
                      <div className="absolute top-2 left-0 right-0 text-white font-bold">{counts[idx]}</div>
                    </div>
                    <div className="text-white font-bold mt-2 text-xl">{grade}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </GlassCard>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <GlassCard>
            <div className="p-6">
              <h4 className="text-white/80 text-sm mb-2">Average Grade</h4>
              <div className="text-3xl font-bold text-white">78.5%</div>
              <div className="text-green-400 text-sm mt-1">↑ 3.2% from last period</div>
            </div>
          </GlassCard>
          <GlassCard>
            <div className="p-6">
              <h4 className="text-white/80 text-sm mb-2">Pass Rate</h4>
              <div className="text-3xl font-bold text-white">92.3%</div>
              <div className="text-green-400 text-sm mt-1">↑ 1.5% from last period</div>
            </div>
          </GlassCard>
          <GlassCard>
            <div className="p-6">
              <h4 className="text-white/80 text-sm mb-2">Class Average</h4>
              <div className="text-3xl font-bold text-white">B+</div>
              <div className="text-white/60 text-sm mt-1">Top performing class</div>
            </div>
          </GlassCard>
        </div>

        {/* Top & Bottom Performers */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <GlassCard>
            <div className="p-6">
              <h3 className="text-lg font-bold text-white mb-4">Top Performers</h3>
              <div className="space-y-2">
                {['Sarah Johnson - 98%', 'Mike Chen - 95%', 'Emma Davis - 93%'].map((student, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 bg-green-500/10 rounded-lg">
                    <span className="text-white">{idx + 1}. {student.split(' - ')[0]}</span>
                    <span className="text-green-400 font-bold">{student.split(' - ')[1]}</span>
                  </div>
                ))}
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="p-6">
              <h3 className="text-lg font-bold text-white mb-4">Needs Attention</h3>
              <div className="space-y-2">
                {['Alex Smith - 65%', 'Jordan Lee - 62%', 'Pat Brown - 58%'].map((student, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 bg-orange-500/10 rounded-lg">
                    <span className="text-white">{student.split(' - ')[0]}</span>
                    <span className="text-orange-400 font-bold">{student.split(' - ')[1]}</span>
                  </div>
                ))}
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    );
  }

  // Attendance Report View
  if (reportType === 'attendance') {
    return (
      <div className="p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">Attendance Analytics</h2>
            <p className="text-white/60">{dateRange.startDate} to {dateRange.endDate}</p>
          </div>
          <button
            onClick={() => setReportType('overview')}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-lg text-white transition-all duration-300"
          >
            ← Back
          </button>
        </div>

        {/* Attendance Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <GlassCard gradient={colorPalette.success.gradient}>
            <div className="p-6 text-center">
              <div className="text-4xl font-bold text-white mb-1">87.2%</div>
              <div className="text-sm text-white/80">Avg Attendance</div>
            </div>
          </GlassCard>
          <GlassCard gradient={colorPalette.danger.gradient}>
            <div className="p-6 text-center">
              <div className="text-4xl font-bold text-white mb-1">45</div>
              <div className="text-sm text-white/80">Total Absences</div>
            </div>
          </GlassCard>
          <GlassCard gradient={colorPalette.warning.gradient}>
            <div className="p-6 text-center">
              <div className="text-4xl font-bold text-white mb-1">23</div>
              <div className="text-sm text-white/80">Late Arrivals</div>
            </div>
          </GlassCard>
          <GlassCard gradient={colorPalette.info.gradient}>
            <div className="p-6 text-center">
              <div className="text-4xl font-bold text-white mb-1">12</div>
              <div className="text-sm text-white/80">Excused</div>
            </div>
          </GlassCard>
        </div>

        {/* Trend Chart Placeholder */}
        <GlassCard>
          <div className="p-6">
            <h3 className="text-xl font-bold text-white mb-4">Attendance Trend (Last 30 Days)</h3>
            <div className="h-64 flex items-end justify-between gap-2">
              {Array.from({ length: 30 }, (_, i) => {
                const height = 60 + Math.random() * 35;
                return (
                  <div
                    key={i}
                    className="flex-1 bg-gradient-to-t from-blue-500 to-purple-500 rounded-t-lg"
                    style={{ height: `${height}%` }}
                    title={`Day ${i + 1}: ${height.toFixed(0)}%`}
                  />
                );
              })}
            </div>
            <div className="flex justify-between text-white/60 text-xs mt-2">
              <span>30 days ago</span>
              <span>Today</span>
            </div>
          </div>
        </GlassCard>

        {/* Chronic Absentees */}
        <GlassCard>
          <div className="p-6">
            <h3 className="text-lg font-bold text-white mb-4">Chronic Absentees (5+ absences)</h3>
            <div className="space-y-2">
              {[
                { name: 'John Doe', absences: 8, rate: '72%' },
                { name: 'Jane Smith', absences: 6, rate: '80%' },
                { name: 'Bob Wilson', absences: 5, rate: '83%' }
              ].map((student, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-red-500/10 rounded-lg border border-red-500/20">
                  <div>
                    <div className="text-white font-medium">{student.name}</div>
                    <div className="text-white/60 text-sm">{student.absences} absences</div>
                  </div>
                  <div className="text-right">
                    <div className="text-red-400 font-bold">{student.rate}</div>
                    <div className="text-white/60 text-xs">Attendance Rate</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>
      </div>
    );
  }

  // Default loading state
  return (
    <div className="p-8 flex items-center justify-center">
      <div className="text-white text-xl">Loading analytics...</div>
    </div>
  );
};
