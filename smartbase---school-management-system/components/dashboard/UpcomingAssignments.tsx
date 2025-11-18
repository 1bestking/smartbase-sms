import React from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { Assignment } from '../../types';
import { CalendarIcon } from '../icons/CalendarIcon';
import { BriefcaseIcon } from '../icons/BriefcaseIcon';

interface UpcomingAssignmentsProps {
  assignments: Assignment[];
  onStartCareerSession: () => void;
}

const UpcomingAssignments: React.FC<UpcomingAssignmentsProps> = ({ assignments, onStartCareerSession }) => {
  const upcomingAssignments = assignments.filter(a => a.status === 'Pending').slice(0, 3);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

export default UpcomingAssignments;