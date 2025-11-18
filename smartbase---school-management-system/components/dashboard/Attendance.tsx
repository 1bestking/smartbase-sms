
import React from 'react';
import Card from '../ui/Card';
// FIX: Updated data import path to reflect refactoring.
import { studentAttendanceData, subjectAttendanceData } from '../data/attendanceData';
import { CalendarDaysIcon } from '../icons/CalendarDaysIcon';
import Badge from '../ui/Badge';

const Attendance: React.FC = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <Card className="p-0 overflow-hidden">
          <div className="p-6">
            <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100 flex items-center">
              <CalendarDaysIcon className="w-6 h-6 mr-3 text-primary-500" />
              Daily Attendance Log
            </h3>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">Recent attendance records for your classes.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead className="text-xs text-neutral-700 uppercase bg-neutral-50 dark:bg-neutral-700 dark:text-neutral-300">
                    <tr>
                        <th className="px-6 py-3">Date</th>
                        <th className="px-6 py-3">Records</th>
                    </tr>
                </thead>
                <tbody>
                    {studentAttendanceData.map(record => (
                        <tr key={record.date} className="border-b dark:border-neutral-700">
                            <td className="px-6 py-4 font-medium">{new Date(record.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</td>
                            <td className="px-6 py-4">
                                <div className="flex flex-wrap gap-2">
                                {record.records.map((rec, i) => (
                                    <div key={i} className="flex items-center text-xs p-1 bg-neutral-100 dark:bg-neutral-700/50 rounded-md">
                                        <span className="font-semibold mr-2">{rec.subject}:</span>
                                         <Badge 
                                            color={rec.status === 'Present' ? 'success' : rec.status === 'Late' ? 'warning' : 'error'}
                                        >
                                            {rec.status}
                                        </Badge>
                                    </div>
                                ))}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
          </div>
        </Card>
      </div>
      <div className="lg:col-span-1">
        <Card className="p-6">
            <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100 mb-4">
              Overall Attendance
            </h3>
            <ul className="space-y-3">
              {subjectAttendanceData.map(sub => {
                const percentage = (sub.present / sub.total) * 100;
                let barColor = 'bg-primary-500';
                if (percentage < 90) barColor = 'bg-amber-500';
                if (percentage < 75) barColor = 'bg-red-500';
                
                return (
                  <li key={sub.subject}>
                    <div className="flex justify-between items-center mb-1 text-sm">
                        <span className="font-medium">{sub.subject}</span>
                        <span className="font-semibold">{percentage.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-neutral-200 dark:bg-neutral-700 rounded-full h-2.5">
                        <div className={`${barColor} h-2.5 rounded-full`} style={{ width: `${percentage}%` }}></div>
                    </div>
                  </li>
                )
              })}
            </ul>
        </Card>
      </div>
    </div>
  );
};

export default Attendance;