import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import Tabs from '../ui/Tabs';
import EnhancedGradebook from './EnhancedGradebook';
import UserLibrary from './UserLibrary';
import Connect from '../../src/components/Connect/Connect';
import EnhancedTeacherOverview from './EnhancedTeacherOverview';
import TeacherAcademics from './TeacherAcademics';
import AboutSchool from './AboutSchool';
import { useTeacherAssignments } from '../../hooks/useTeacherAssignments';
import AIToolsHub from './teacher/AIToolsHub';
import Feed from '../feed/Feed';

interface TeacherDashboardProps {
  activeView: string;
  setActiveView: (view: string) => void;
  currentUser: User;
}

const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ activeView, setActiveView, currentUser }) => {
  // Fetch real-time teacher assignments from Firebase
  const { 
    assignedClasses, 
    gradesAssigned, 
    subjects, 
    loading: assignmentsLoading,
    error: assignmentsError 
  } = useTeacherAssignments(currentUser.id, currentUser.schoolId);

  // Use Firebase data if available, otherwise fall back to user object
  const availableSubjects = subjects.length > 0 ? subjects : (currentUser.subjects || []) as string[];
  const availableGrades = gradesAssigned.length > 0 ? gradesAssigned : (currentUser.gradesAssigned || []) as number[];

  const [selectedSubject, setSelectedSubject] = useState<string>(availableSubjects[0] || 'Physics');
  const [selectedGrade, setSelectedGrade] = useState<number>(availableGrades[0] || 11);

  // Update selected subject when available subjects change
  useEffect(() => {
    if (availableSubjects.length > 0 && !availableSubjects.includes(selectedSubject)) {
      setSelectedSubject(availableSubjects[0]);
    }
  }, [availableSubjects, selectedSubject]);

  // Update selected grade when available grades change
  useEffect(() => {
    if (availableGrades.length > 0 && !availableGrades.includes(selectedGrade)) {
      setSelectedGrade(availableGrades[0]);
    }
  }, [availableGrades, selectedGrade]);

  const isFullHeightView = activeView === 'Connect' || activeView === 'Collaboration Hub';

  const renderContent = () => {
    switch (activeView) {
      case 'Dashboard':
        return <EnhancedTeacherOverview 
            teacherId={currentUser.id}
            schoolId={currentUser.schoolId}
            teacherName={currentUser.name}
            assignedClasses={assignedClasses}
            onClassSelect={(classId, className, grade, subject) => {
                setSelectedSubject(subject);
                setSelectedGrade(grade);
                // You can add navigation logic here if needed
                console.log('Selected:', { classId, className, grade, subject });
            }}
        />;
      case 'Feed':
        return <Feed currentUser={currentUser} showHeader={false} />;
      case 'Academics':
        return <TeacherAcademics currentUser={currentUser} />;
      case 'Gradebook':
        return <EnhancedGradebook currentUser={currentUser} />;
      case 'AI Tools':
        return <AIToolsHub currentUser={currentUser} />;
      case 'Collaboration Hub':
      case 'Connect':
        return <Connect />;
      case 'Library':
        return (
          <UserLibrary 
            userRole={currentUser.role}
            userId={currentUser.id}
            userName={currentUser.name}
          />
        );
      case 'About School':
        return <AboutSchool currentUser={currentUser} />;
      default:
        return <EnhancedTeacherOverview 
            teacherId={currentUser.id}
            schoolId={currentUser.schoolId}
            teacherName={currentUser.name}
            assignedClasses={assignedClasses}
            onClassSelect={(classId, className, grade, subject) => {
                setSelectedSubject(subject);
                setSelectedGrade(grade);
                console.log('Selected:', { classId, className, grade, subject });
            }}
        />;
    }
  };
  
  const tabs = [
    'Dashboard',
    'Gradebook',
    'AI Tools',
    'Connect',
    'Library',
  ];

  return (
    <div className={isFullHeightView ? "h-full flex flex-col" : ""}>
      <div className="border-b border-neutral-200 dark:border-neutral-700">
        <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Tabs">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveView(tab)}
              className={`${
                activeView === tab
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300 dark:text-neutral-400 dark:hover:text-neutral-200 dark:hover:border-neutral-600'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>
      <div className={isFullHeightView ? "mt-6 flex-1 overflow-hidden" : "mt-6"}>{renderContent()}</div>
    </div>
  );
};

export default TeacherDashboard;
