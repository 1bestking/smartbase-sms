import React from 'react';
import { TeacherDashboardProvider, useDashboardContext } from '../../../context/TeacherDashboardContext';
import { useTeacherAssignments } from '../../../hooks/teacher/useTeacherData';
import { ClassSelector } from './ClassSelector';
import { SubjectSelector } from './SubjectSelector';
import { DashboardOverview } from './DashboardOverview';
import { GradeManagement } from './GradeManagement';
import { AttendanceManagement } from './AttendanceManagement';
import { AssignmentManagement } from './AssignmentManagement';
import { CommunicationHub } from './CommunicationHub';
import { ReportsAnalytics } from './ReportsAnalytics';
import { TeacherSchedule } from './TeacherSchedule';
import { TeacherProfile } from './TeacherProfile';
import { colorPalette } from '../../../utils/teacher/designSystem';
import Connect from '../../Connect/Connect';

interface User {
  uid: string;
  schoolId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
}

interface ModernTeacherDashboardProps {
  user: User;
}

const DashboardContent: React.FC<{ user: User }> = ({ user }) => {
  const { 
    activeView, 
    selectedAssignment, 
    setActiveView 
  } = useDashboardContext();
  
  const { assignments, loading } = useTeacherAssignments(user.uid, user.schoolId);

  const renderContent = () => {
    switch (activeView) {
      case 'overview':
        return (
          <DashboardOverview 
            user={user}
            assignments={assignments}
            onSelectClass={() => setActiveView('class-selection')}
            onOpenCommunication={() => setActiveView('communication-hub')}
            onOpenReports={() => setActiveView('reports-analytics')}
            onOpenSchedule={() => setActiveView('teacher-schedule')}
          />
        );
      
      case 'class-selection':
        return <ClassSelector assignments={assignments} loading={loading} />;
      
      case 'subject-selection':
        if (!selectedAssignment) {
          setActiveView('class-selection');
          return null;
        }
        return (
          <SubjectSelector 
            subjects={selectedAssignment.subjects}
            className={selectedAssignment.className}
          />
        );
      
      case 'grade-management':
        return (
          <GradeManagement
            teacherId={user.uid}
            teacherName={`${user.firstName} ${user.lastName}`}
            schoolId={user.schoolId}
            adminId={user.schoolId} // Assuming schoolId as adminId for now
          />
        );
      
      case 'attendance-management':
        return (
          <AttendanceManagement
            teacherId={user.uid}
            teacherName={`${user.firstName} ${user.lastName}`}
            schoolId={user.schoolId}
            adminId={user.schoolId} // Assuming schoolId as adminId for now
          />
        );
      
      case 'assignment-management':
        return (
          <AssignmentManagement
            teacherId={user.uid}
            teacherName={`${user.firstName} ${user.lastName}`}
            schoolId={user.schoolId}
            adminId={user.schoolId} // Assuming schoolId as adminId for now
          />
        );
      
      case 'communication-hub':
        return (
          <CommunicationHub
            teacherId={user.uid}
            teacherName={`${user.firstName} ${user.lastName}`}
            schoolId={user.schoolId}
          />
        );
      
      case 'reports-analytics':
        return (
          <ReportsAnalytics
            teacherId={user.uid}
            schoolId={user.schoolId}
          />
        );
      
      case 'teacher-schedule':
        return (
          <TeacherSchedule
            teacherId={user.uid}
            teacherName={`${user.firstName} ${user.lastName}`}
          />
        );
      
      case 'teacher-profile':
        return <TeacherProfile user={user} />;
      
      case 'connect':
        return <Connect />;
      
      default:
        return <DashboardOverview user={user} assignments={assignments} onSelectClass={() => setActiveView('class-selection')} onOpenCommunication={() => setActiveView('communication-hub')} onOpenReports={() => setActiveView('reports-analytics')} onOpenSchedule={() => setActiveView('teacher-schedule')} />;
    }
  };

  return (
    <div 
      className="min-h-screen"
      style={{
        background: `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`,
      }}
    >
      {/* Header */}
      <header className="bg-black/20 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setActiveView('overview')}
                className="text-2xl font-bold text-white hover:text-white/80 transition-colors"
              >
                🎓 Teacher Dashboard
              </button>
            </div>
            
            <div className="flex items-center gap-4">
              <button
                onClick={() => setActiveView('connect')}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-lg text-white text-sm transition-all duration-300"
              >
                💬 Connect
              </button>
              <button
                onClick={() => setActiveView('teacher-schedule')}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-lg text-white text-sm transition-all duration-300"
              >
                📅 Schedule
              </button>
              <div className="text-right">
                <p className="text-white font-medium">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-white/60 text-sm">{user.role}</p>
              </div>
              <button
                onClick={() => setActiveView('teacher-profile')}
                className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white font-bold transition-all duration-300 cursor-pointer"
              >
                {user.firstName.charAt(0)}{user.lastName.charAt(0)}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Breadcrumb Navigation */}
      {activeView !== 'overview' && (
        <div className="bg-black/10 backdrop-blur-sm border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <nav className="flex items-center gap-2 text-sm text-white/80">
              <button 
                onClick={() => setActiveView('overview')}
                className="hover:text-white transition-colors"
              >
                Home
              </button>
              {activeView !== 'overview' && (
                <>
                  <span>/</span>
                  <button 
                    onClick={() => setActiveView('class-selection')}
                    className="hover:text-white transition-colors"
                  >
                    Classes
                  </button>
                </>
              )}
              {selectedAssignment && activeView !== 'class-selection' && (
                <>
                  <span>/</span>
                  <span className="text-white">{selectedAssignment.className}</span>
                </>
              )}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto">
        {renderContent()}
      </main>
    </div>
  );
};

export const ModernTeacherDashboard: React.FC<ModernTeacherDashboardProps> = ({ user }) => {
  return (
    <TeacherDashboardProvider>
      <DashboardContent user={user} />
    </TeacherDashboardProvider>
  );
};
