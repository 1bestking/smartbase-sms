import React, { useState } from 'react';
import { GlassCard } from '../../ui/3d/GlassCard';
import { useDashboardContext } from '../../../context/TeacherDashboardContext';
import { colorPalette } from '../../../utils/teacher/designSystem';

interface TeacherScheduleProps {
  teacherId: string;
  teacherName: string;
}

export const TeacherSchedule: React.FC<TeacherScheduleProps> = ({
  teacherId,
  teacherName
}) => {
  const { setActiveView } = useDashboardContext();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const timeSlots = [
    '08:00 - 09:00',
    '09:00 - 10:00',
    '10:00 - 11:00',
    '11:00 - 12:00',
    '12:00 - 13:00',
    '13:00 - 14:00',
    '14:00 - 15:00',
    '15:00 - 16:00'
  ];

  const schedule: Record<string, Record<string, any>> = {
    'Monday': {
      '08:00 - 09:00': { class: 'Grade 10A', subject: 'Mathematics', room: '101' },
      '09:00 - 10:00': { class: 'Grade 11B', subject: 'Physics', room: '205' },
      '11:00 - 12:00': { class: 'Grade 9C', subject: 'Chemistry', room: '302' }
    },
    'Tuesday': {
      '08:00 - 09:00': { class: 'Grade 10A', subject: 'Mathematics', room: '101' },
      '10:00 - 11:00': { class: 'Grade 11B', subject: 'Physics', room: '205' }
    },
    'Wednesday': {
      '09:00 - 10:00': { class: 'Grade 10A', subject: 'Mathematics', room: '101' },
      '13:00 - 14:00': { class: 'Grade 9C', subject: 'Chemistry', room: '302' }
    },
    'Thursday': {
      '08:00 - 09:00': { class: 'Grade 11B', subject: 'Physics', room: '205' },
      '11:00 - 12:00': { class: 'Grade 10A', subject: 'Mathematics', room: '101' }
    },
    'Friday': {
      '08:00 - 09:00': { class: 'Grade 9C', subject: 'Chemistry', room: '302' },
      '09:00 - 10:00': { class: 'Grade 10A', subject: 'Mathematics', room: '101' },
      '10:00 - 11:00': { class: 'Grade 11B', subject: 'Physics', room: '205' }
    }
  };

  const upcomingEvents = [
    { title: 'Parent-Teacher Meeting', date: '2025-11-05', time: '14:00', type: 'meeting' },
    { title: 'Staff Development', date: '2025-11-10', time: '09:00', type: 'training' },
    { title: 'Grade 10A - Math Exam', date: '2025-11-15', time: '08:00', type: 'exam' },
    { title: 'Department Meeting', date: '2025-11-20', time: '15:00', type: 'meeting' }
  ];

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">My Schedule</h2>
          <p className="text-white/60">View your weekly timetable and upcoming events</p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <GlassCard gradient={colorPalette.primary.gradient}>
          <div className="p-6 text-center">
            <div className="text-4xl font-bold text-white mb-1">18</div>
            <div className="text-sm text-white/80">Classes This Week</div>
          </div>
        </GlassCard>
        <GlassCard gradient={colorPalette.success.gradient}>
          <div className="p-6 text-center">
            <div className="text-4xl font-bold text-white mb-1">25</div>
            <div className="text-sm text-white/80">Teaching Hours</div>
          </div>
        </GlassCard>
        <GlassCard gradient={colorPalette.warning.gradient}>
          <div className="p-6 text-center">
            <div className="text-4xl font-bold text-white mb-1">4</div>
            <div className="text-sm text-white/80">Upcoming Events</div>
          </div>
        </GlassCard>
        <GlassCard gradient={colorPalette.info.gradient}>
          <div className="p-6 text-center">
            <div className="text-4xl font-bold text-white mb-1">3</div>
            <div className="text-sm text-white/80">Free Periods</div>
          </div>
        </GlassCard>
      </div>

      {/* Weekly Timetable */}
      <GlassCard>
        <div className="p-6">
          <h3 className="text-2xl font-bold text-white mb-6">Weekly Timetable</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-white">
              <thead>
                <tr className="border-b border-white/20">
                  <th className="p-3 text-left text-white/80">Time</th>
                  {daysOfWeek.map(day => (
                    <th key={day} className="p-3 text-center text-white/80">{day}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {timeSlots.map(time => (
                  <tr key={time} className="border-b border-white/10">
                    <td className="p-3 text-white/60 font-medium">{time}</td>
                    {daysOfWeek.map(day => {
                      const classInfo = schedule[day]?.[time];
                      return (
                        <td key={`${day}-${time}`} className="p-2">
                          {classInfo ? (
                            <div className="bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-lg p-3 border border-purple-500/30 hover:border-purple-500/50 transition-all">
                              <div className="font-bold text-sm">{classInfo.class}</div>
                              <div className="text-xs text-white/80">{classInfo.subject}</div>
                              <div className="text-xs text-white/60">Room {classInfo.room}</div>
                            </div>
                          ) : (
                            <div className="bg-white/5 rounded-lg p-3 text-center text-white/40 text-xs">
                              Free Period
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </GlassCard>

      {/* Upcoming Events */}
      <GlassCard>
        <div className="p-6">
          <h3 className="text-2xl font-bold text-white mb-6">Upcoming Events</h3>
          <div className="space-y-3">
            {upcomingEvents.map((event, idx) => {
              const getEventColor = (type: string) => {
                switch (type) {
                  case 'meeting': return 'border-blue-500/50 bg-blue-500/10';
                  case 'training': return 'border-green-500/50 bg-green-500/10';
                  case 'exam': return 'border-red-500/50 bg-red-500/10';
                  default: return 'border-purple-500/50 bg-purple-500/10';
                }
              };

              const getEventIcon = (type: string) => {
                switch (type) {
                  case 'meeting': return '👥';
                  case 'training': return '📚';
                  case 'exam': return '📝';
                  default: return '📅';
                }
              };

              return (
                <div key={idx} className={`flex items-center justify-between p-4 rounded-lg border ${getEventColor(event.type)}`}>
                  <div className="flex items-center gap-4">
                    <div className="text-3xl">{getEventIcon(event.type)}</div>
                    <div>
                      <div className="text-white font-bold">{event.title}</div>
                      <div className="text-white/60 text-sm">
                        {new Date(event.date).toLocaleDateString('en-US', { 
                          weekday: 'short', 
                          month: 'short', 
                          day: 'numeric' 
                        })} at {event.time}
                      </div>
                    </div>
                  </div>
                  <button className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white text-sm transition-all">
                    View Details
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </GlassCard>

      {/* Today's Classes */}
      <GlassCard>
        <div className="p-6">
          <h3 className="text-2xl font-bold text-white mb-6">Today's Classes</h3>
          <div className="space-y-3">
            {[
              { time: '08:00 AM', class: 'Grade 10A', subject: 'Mathematics', room: '101', status: 'completed' },
              { time: '09:00 AM', class: 'Grade 11B', subject: 'Physics', room: '205', status: 'in-progress' },
              { time: '11:00 AM', class: 'Grade 9C', subject: 'Chemistry', room: '302', status: 'upcoming' }
            ].map((classItem, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <div className="text-white font-bold">{classItem.time}</div>
                    <div className={`text-xs ${
                      classItem.status === 'completed' ? 'text-green-400' :
                      classItem.status === 'in-progress' ? 'text-blue-400' :
                      'text-white/60'
                    }`}>
                      {classItem.status === 'completed' ? '✓ Done' :
                       classItem.status === 'in-progress' ? '⏰ Now' :
                       'Upcoming'}
                    </div>
                  </div>
                  <div className="w-px h-12 bg-white/20"></div>
                  <div>
                    <div className="text-white font-bold">{classItem.class} - {classItem.subject}</div>
                    <div className="text-white/60 text-sm">Room {classItem.room}</div>
                  </div>
                </div>
                <button className="px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 rounded-lg text-purple-200 text-sm transition-all">
                  View Class
                </button>
              </div>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Back Button */}
      <button
        onClick={() => setActiveView('overview')}
        className="px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-xl text-white transition-all duration-300"
      >
        ← Back to Dashboard
      </button>
    </div>
  );
};
