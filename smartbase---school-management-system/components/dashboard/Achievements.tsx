import React, { useMemo } from 'react';
import { Assignment, Grade, StudentAttendanceRecord, Achievement } from '../../types';
import Card from '../ui/Card';
import { StarBadgeIcon } from '../icons/StarBadgeIcon';
import { CalendarCheckIcon } from '../icons/CalendarCheckIcon';
import { ClipboardCheckIcon } from '../icons/ClipboardCheckIcon';

interface AchievementsProps {
  assignments: Assignment[];
  grades: Grade[];
  attendance: StudentAttendanceRecord[];
}

const Achievements: React.FC<AchievementsProps> = ({ assignments, grades, attendance }) => {

  const achievements: Achievement[] = useMemo(() => {
    // Perfect Attendance
    const hasAbsence = attendance.some(day => day.records.some(rec => rec.status === 'Absent'));
    
    // High Achiever
    const topGrade = Math.max(...grades.map(g => g.overall));
    const topSubject = grades.find(g => g.overall === topGrade)?.subject || '';

    // On Top of It (all submitted)
    const hasPending = assignments.some(a => a.status === 'Pending');

    return [
      {
        id: 'ach-1',
        title: 'Perfect Attendance',
        description: 'You haven\'t missed a single class recently. Great job!',
        icon: CalendarCheckIcon,
        earned: !hasAbsence,
      },
      {
        id: 'ach-2',
        title: 'High Achiever',
        description: `Top performance in ${topSubject} with ${topGrade.toFixed(1)}%! Keep it up!`,
        icon: StarBadgeIcon,
        earned: topGrade >= 90,
      },
      {
        id: 'ach-3',
        title: 'On Top of It',
        description: 'You\'ve submitted all your assignments. No deadlines looming!',
        icon: ClipboardCheckIcon,
        earned: !hasPending,
      },
    ];
  }, [assignments, grades, attendance]);

  return (
    <Card className="p-6">
      <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100 mb-4">Achievements</h3>
      <div className="grid grid-cols-3 gap-4">
        {achievements.map(ach => (
          <div 
            key={ach.id}
            className="flex flex-col items-center text-center"
            title={ach.earned ? ach.description : `Earn this by: ${ach.description}`}
          >
            <div className={`p-4 rounded-full transition-all duration-300 ${ach.earned ? 'bg-amber-100 dark:bg-amber-900/50' : 'bg-neutral-200 dark:bg-neutral-700'}`}>
              <ach.icon className={`w-10 h-10 ${ach.earned ? 'text-amber-500' : 'text-neutral-400 dark:text-neutral-500'}`} />
            </div>
            <p className={`mt-2 text-xs font-semibold ${ach.earned ? 'text-neutral-700 dark:text-neutral-200' : 'text-neutral-400 dark:text-neutral-500'}`}>
              {ach.title}
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default Achievements;