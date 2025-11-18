import React from 'react';
import { Assignment, Grade, StudentAttendanceRecord, Goal } from '../../types';
import TodaysFocusWidget from './TodaysFocusWidget';
import UpcomingAssignments from './UpcomingAssignments';
import GoalTracker from './GoalTracker';
import Achievements from './Achievements';

interface ProactiveStudentDashboardProps {
  assignments: Assignment[];
  grades: Grade[];
  attendance: StudentAttendanceRecord[];
  goals: Goal[];
  setGoals: React.Dispatch<React.SetStateAction<Goal[]>>;
  onStartCareerSession: () => void;
}

const ProactiveStudentDashboard: React.FC<ProactiveStudentDashboardProps> = (props) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <TodaysFocusWidget assignments={props.assignments} grades={props.grades} />
        <UpcomingAssignments assignments={props.assignments} onStartCareerSession={props.onStartCareerSession} />
      </div>
      <div className="space-y-6">
        <GoalTracker goals={props.goals} setGoals={props.setGoals} grades={props.grades} />
        <Achievements 
          assignments={props.assignments} 
          grades={props.grades} 
          attendance={props.attendance} 
        />
      </div>
    </div>
  );
};

export default ProactiveStudentDashboard;