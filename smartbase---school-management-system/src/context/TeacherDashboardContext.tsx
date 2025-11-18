import React, { createContext, useContext, useState, ReactNode } from 'react';
import type { TeacherAssignment, SubjectAssignment } from '../types/teacher';

interface DashboardContextType {
  selectedAssignment: TeacherAssignment | null;
  setSelectedAssignment: (assignment: TeacherAssignment | null) => void;
  selectedSubject: SubjectAssignment | null;
  setSelectedSubject: (subject: SubjectAssignment | null) => void;
  activeView: string;
  setActiveView: (view: string) => void;
}

const TeacherDashboardContext = createContext<DashboardContextType | undefined>(undefined);

interface TeacherDashboardProviderProps {
  children: ReactNode;
}

export const TeacherDashboardProvider: React.FC<TeacherDashboardProviderProps> = ({ children }) => {
  const [selectedAssignment, setSelectedAssignment] = useState<TeacherAssignment | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<SubjectAssignment | null>(null);
  const [activeView, setActiveView] = useState('overview');

  return (
    <TeacherDashboardContext.Provider
      value={{
        selectedAssignment,
        setSelectedAssignment,
        selectedSubject,
        setSelectedSubject,
        activeView,
        setActiveView
      }}
    >
      {children}
    </TeacherDashboardContext.Provider>
  );
};

export const useDashboardContext = () => {
  const context = useContext(TeacherDashboardContext);
  if (!context) {
    throw new Error('useDashboardContext must be used within TeacherDashboardProvider');
  }
  return context;
};
