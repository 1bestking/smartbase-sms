import React from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
// FIX: Corrected import path for Grade and Assignment types.
import { Grade, Assignment } from '../../types';
import { AcademicCapIcon } from '../icons/AcademicCapIcon';
import { CalendarIcon } from '../icons/CalendarIcon';
import { SparklesIcon } from '../icons/SparklesIcon';
import { BriefcaseIcon } from '../icons/BriefcaseIcon';

interface DashboardOverviewProps {
  grades: Grade[];
  assignments: Assignment[];
  onStartCareerSession: () => void;
}

const DashboardOverview: React.FC<DashboardOverviewProps> = ({ grades, assignments, onStartCareerSession }) => {
  const totalGpa = grades.reduce((acc, grade) => acc + grade.gpa, 0);
  const averageGpa = (totalGpa / grades.length).toFixed(2);

  const upcomingAssignments = assignments.filter(a => a.status === 'Pending').slice(0, 3);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
      <Card className="p-6 flex items-center space-x-4">
        <div className="bg-primary-100 dark:bg-primary-900/50 p-3 rounded-full">
          <AcademicCapIcon className="w-8 h-8 text-primary-500" />
        </div>
        <div>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">Overall GPA</p>
          <p className="text-3xl font-bold text-neutral-800 dark:text-neutral-100">{averageGpa}</p>
        </div>
      </Card>
      <Card className="p-6 flex items-center space-x-4">
        <div className="bg-emerald-100 dark:bg-emerald-900/50 p-3 rounded-full">
          <SparklesIcon className="w-8 h-8 text-emerald-500" />
        </div>
        <div>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">Latest Achievement</p>
          <p className="text-xl font-semibold text-neutral-800 dark:text-neutral-100">Top Performer in Art</p>
        </div>
      </Card>
      <Card className="p-6">
        <div className="flex items-start space-x-4">
            <div className="bg-amber-100 dark:bg-amber-900/50 p-3 rounded-full">
                <CalendarIcon className="w-8 h-8 text-amber-500" />
            </div>
            <div>
                 <p className="text-sm text-neutral-500 dark:text-neutral-400">Upcoming Deadlines</p>
                 {upcomingAssignments.length > 0 ? (
                    <ul className="mt-2 space-y-1">
                        {upcomingAssignments.map(a => (
                             <li key={a.id} className="text-sm font-medium text-neutral-700 dark:text-neutral-200 truncate" title={a.title}>{a.title}</li>
                        ))}
                    </ul>
                 ) : (
                    <p className="text-sm font-medium mt-2 text-neutral-700 dark:text-neutral-200">No pending assignments!</p>
                 )}
            </div>
        </div>
      </Card>
       <Card className="p-6 flex flex-col justify-between">
            <div>
                <div className="bg-indigo-100 dark:bg-indigo-900/50 p-3 rounded-full w-fit mb-2">
                    <BriefcaseIcon className="w-8 h-8 text-indigo-500" />
                </div>
                 <h4 className="font-semibold text-neutral-700 dark:text-neutral-200">AI Career Counselor</h4>
                 <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">Explore your future career path.</p>
            </div>
            <Button variant="secondary" className="w-full mt-4" onClick={onStartCareerSession}>Start Exploring</Button>
      </Card>
    </div>
  );
};

export default DashboardOverview;