import React from 'react';
import { GlassCard } from '../../ui/3d/GlassCard';
import type { TeacherAssignment } from '../../../types/teacher';
import { colorPalette } from '../../../utils/teacher/designSystem';

interface User {
  firstName: string;
  lastName: string;
}

interface DashboardOverviewProps {
  user: User;
  assignments: TeacherAssignment[];
  onSelectClass: () => void;
  onOpenCommunication?: () => void;
  onOpenReports?: () => void;
  onOpenSchedule?: () => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  user,
  assignments,
  onSelectClass,
  onOpenCommunication,
  onOpenReports,
  onOpenSchedule
}) => {
  const totalStudents = assignments.reduce((sum, a) => sum + a.students.length, 0);
  const totalSubjects = assignments.reduce((sum, a) => sum + a.subjects.length, 0);

  const stats = [
    {
      label: 'Total Classes',
      value: assignments.length,
      icon: '🏫',
      gradient: colorPalette.primary.gradient
    },
    {
      label: 'Total Students',
      value: totalStudents,
      icon: '👥',
      gradient: colorPalette.success.gradient
    },
    {
      label: 'Subjects Teaching',
      value: totalSubjects,
      icon: '📚',
      gradient: colorPalette.secondary.gradient
    },
    {
      label: 'Pending Submissions',
      value: 0,
      icon: '📤',
      gradient: colorPalette.warning.gradient
    }
  ];

  const quickActions = [
    {
      label: 'My Classes',
      description: 'View and select your assigned classes',
      icon: '🏫',
      action: onSelectClass,
      gradient: colorPalette.primary.gradient
    },
    {
      label: 'Grade Submissions',
      description: 'View your grade submission history',
      icon: '📊',
      action: () => {},
      gradient: colorPalette.success.gradient
    },
    {
      label: 'Attendance',
      description: 'Mark attendance for your classes',
      icon: '✓',
      action: () => {},
      gradient: colorPalette.info.gradient
    },
    {
      label: 'Assignments',
      description: 'Create and manage assignments',
      icon: '📝',
      action: () => {},
      gradient: colorPalette.secondary.gradient
    },
    {
      label: 'Communication',
      description: 'Send announcements and messages',
      icon: '📢',
      action: onOpenCommunication || (() => {}),
      gradient: colorPalette.warning.gradient
    },
    {
      label: 'Reports',
      description: 'View analytics and reports',
      icon: '📊',
      action: onOpenReports || (() => {}),
      gradient: colorPalette.info.gradient
    },
    {
      label: 'Schedule',
      description: 'View your weekly timetable',
      icon: '📅',
      action: onOpenSchedule || (() => {}),
      gradient: colorPalette.secondary.gradient
    }
  ];

  return (
    <div className="p-8 space-y-8">
      {/* Welcome Section */}
      <div className="text-center py-8">
        <h1 className="text-5xl font-bold text-white mb-4">
          Welcome back, {user.firstName}! 👋
        </h1>
        <p className="text-xl text-white/80">
          Here's your teaching overview for today
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <GlassCard key={index} hover={false} gradient={stat.gradient}>
            <div className="p-6">
              <div className="text-4xl mb-3">{stat.icon}</div>
              <div className="text-4xl font-bold text-white mb-1">
                {stat.value}
              </div>
              <div className="text-white/80 text-sm">
                {stat.label}
              </div>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {quickActions.map((action, index) => (
            <GlassCard 
              key={index} 
              hover 
              onClick={action.action}
              gradient={action.gradient}
            >
              <div className="p-6 flex items-center gap-4">
                <div className="text-5xl">{action.icon}</div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">
                    {action.label}
                  </h3>
                  <p className="text-white/70 text-sm">
                    {action.description}
                  </p>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>

      {/* Recent Classes */}
      {assignments.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-white mb-6">Your Classes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {assignments.slice(0, 3).map((assignment) => (
              <GlassCard
                key={assignment.id}
                hover
                onClick={onSelectClass}
                gradient={colorPalette.primary.gradient}
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-white">
                      {assignment.className}
                    </h3>
                    <span className="px-3 py-1 bg-white/20 rounded-full text-white text-sm">
                      Grade {assignment.grade}
                    </span>
                  </div>
                  <div className="text-white/80 space-y-2">
                    <div>👥 {assignment.students.length} Students</div>
                    <div>📚 {assignment.subjects.length} Subjects</div>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
          {assignments.length > 3 && (
            <button
              onClick={onSelectClass}
              className="mt-6 px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-xl text-white transition-all duration-300"
            >
              View All Classes ({assignments.length})
            </button>
          )}
        </div>
      )}
    </div>
  );
};
