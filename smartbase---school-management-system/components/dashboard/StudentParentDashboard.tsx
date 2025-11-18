import React from 'react';
import DashboardOverview from './DashboardOverview';
import Assignments from './Assignments';
import { gradesData } from '../data/gradesData';
import { User } from '../../types';
import CalendarView from './CalendarView';
import { studentSchedule } from '../data/calendarData';
import StudentAttendanceView from './StudentAttendanceView';
import LearnersDashboard from './learners/LearnersDashboard';
import NewLearnerHub from './learners/NewLearnerHub';
import Payments from './Payments';
import UserLibrary from './UserLibrary';
import SubmitComplaint from './SubmitComplaint';
import ParentTeacherConnect from './ParentTeacherConnect';
import ParentResources from './ParentResources';
import Connect from '../../src/components/Connect/Connect';
import { parentData } from '../data/parentData';
import EnhancedStudentDashboard from './EnhancedStudentDashboard';
import StudentReportCardViewer from './StudentReportCardViewer';
import { usersData } from '../data/users';
import { useUsers } from '../../src/hooks/useUsers';
import { CURRENT_ACADEMIC_YEAR, getAcademicYears } from '../../config/academicYear';
import Card from '../ui/Card';
import StudentElections from './StudentElections';
import AboutSchool from './AboutSchool';
import MyReceipts from '../../src/components/student/MyReceipts';
import Feed from '../feed/Feed';

interface StudentParentDashboardProps {
  activeView: string;
  setActiveView: (view: string) => void;
  onStartCareerSession: () => void;
  onStartQuiz: () => void;
  onShowLeaderboard: () => void;
  onShowAnalytics: () => void;
  onShowAiTutor: () => void;
  onShowStoryWeaver: () => void;
  onShowPresentationCoach: () => void;
  onStartVoting: () => void;
  onStartMultiplayerQuiz: () => void;
  currentUser: User;
  userRole: 'student' | 'parent';
}

const StudentParentDashboard: React.FC<StudentParentDashboardProps> = (props) => {
  const { activeView, userRole } = props;
  const [selectedAcademicYear, setSelectedAcademicYear] = React.useState(CURRENT_ACADEMIC_YEAR);
  
  // Quick summary for Parent role using permanently assigned fields
  const parentSummary = userRole === 'parent' ? {
    occupation: props.currentUser.occupation || '—',
    workplace: props.currentUser.workplace || '—',
    relationship: props.currentUser.relationship || '—',
    childrenCount: (props.currentUser.childrenIds || []).length
  } : null;
  
  // Load students from Firestore for parent linkage
  const schoolId = props.currentUser.schoolId || 'school-1';
  const { users: schoolUsers, loading: loadingSchoolUsers } = useUsers({ schoolId, role: 'student', realtime: true });

  // For parents: get their children and manage selected child
  const getParentChildren = () => {
    if (userRole !== 'parent') return [];
    const childrenIds = props.currentUser.childrenIds || [];
    // Prefer Firestore users; fallback to local mock if none
    const source = (schoolUsers && schoolUsers.length > 0) ? schoolUsers : usersData;
    return source.filter(user => childrenIds.includes(user.id));
  };
  
  const parentChildren = getParentChildren();
  const [selectedChildId, setSelectedChildId] = React.useState<string>(
    parentChildren.length > 0 ? parentChildren[0].id : ''
  );
  
  const selectedChild = parentChildren.find(child => child.id === selectedChildId) || parentChildren[0];

  const renderStudentView = () => {
    switch (activeView) {
      case 'Dashboard':
        return <EnhancedStudentDashboard 
            studentName={props.currentUser.name || `${props.currentUser.firstName} ${props.currentUser.lastName}`}
            studentGrade={props.currentUser.grade || 10}
            studentId={props.currentUser.studentId || props.currentUser.id}
            studentAvatar={props.currentUser.avatar}
            onNavigate={props.setActiveView}
        />;
      case 'Feed':
        return <Feed currentUser={props.currentUser} showHeader={false} />;
      case 'Assignments':
        return <Assignments />;
      case 'Calendar':
        return <CalendarView events={studentSchedule} />;
      case 'Attendance':
        return <StudentAttendanceView />;
      case 'Learners Hub':
        return <NewLearnerHub currentUser={props.currentUser} onNavigate={props.setActiveView} />;
      case 'Payments':
        return <Payments currentUser={props.currentUser} />;
      case 'Receipts':
        return <MyReceipts />;
      case 'Library':
        return (
          <UserLibrary 
            userRole={userRole}
            userId={props.currentUser.id}
            userName={props.currentUser.name}
          />
        );
      case 'Report Card':
        return <StudentReportCardViewer currentUser={props.currentUser} />;
      case 'Report Complaint':
        return <SubmitComplaint />;
      case 'Connect':
        return <Connect />;
      case 'Elections':
        return <StudentElections currentUser={props.currentUser} />;
      case 'About School':
        return <AboutSchool currentUser={props.currentUser} />;
      default:
        return <EnhancedStudentDashboard 
            studentName={props.currentUser.name || `${props.currentUser.firstName} ${props.currentUser.lastName}`}
            studentGrade={props.currentUser.grade || 10}
            studentId={props.currentUser.studentId || props.currentUser.id}
            studentAvatar={props.currentUser.avatar}
            onNavigate={props.setActiveView}
        />;
    }
  };

  const renderParentView = () => {
    switch(activeView) {
      case 'Dashboard':
        return (
          <>
            {parentSummary && (
              <Card className="p-4 mb-4">
                <div className="flex flex-wrap gap-4 text-sm text-neutral-700 dark:text-neutral-300">
                  <div><span className="font-semibold">Relationship:</span> {parentSummary.relationship}</div>
                  <div><span className="font-semibold">Occupation:</span> {parentSummary.occupation}</div>
                  <div><span className="font-semibold">Workplace:</span> {parentSummary.workplace}</div>
                  <div><span className="font-semibold">Linked Children:</span> {parentSummary.childrenCount}</div>
                </div>
              </Card>
            )}
            <DashboardOverview grades={gradesData} assignments={[]} onStartCareerSession={() => {}} />
          </>
        );
      case 'Feed':
        return <Feed currentUser={props.currentUser} showHeader={false} />;
      case 'Assignments':
        return <Assignments />;
      case 'Attendance':
        return <StudentAttendanceView />;
      case 'Payments':
        return <Payments />;
      case 'Receipts':
        return <MyReceipts />;
      case 'Connect':
        return <ParentTeacherConnect parent={props.currentUser} teachers={parentData.teachers} />;
      case 'Resources':
        return <ParentResources resources={parentData.resources} />;
      case 'About School':
        return <AboutSchool currentUser={props.currentUser} />;
      default:
        return <DashboardOverview grades={gradesData} assignments={[]} onStartCareerSession={() => {}} />;
    }
  };

  return userRole === 'student' ? renderStudentView() : renderParentView();
};

export default StudentParentDashboard;
