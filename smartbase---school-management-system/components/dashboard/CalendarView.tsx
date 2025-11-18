import React, { useState } from 'react';
// FIX: Corrected import path for CalendarEvent type.
import { CalendarEvent } from '../../types';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { ChevronLeftIcon } from '../icons/ChevronLeftIcon';
import { ChevronRightIcon } from '../icons/ChevronRightIcon';

interface CalendarViewProps {
  events: CalendarEvent[];
}

const CalendarView: React.FC<CalendarViewProps> = ({ events }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const timeSlots = Array.from({ length: 11 }, (_, i) => `${String(i + 8).padStart(2, '0')}:00`); // 8 AM to 6 PM

  const handlePrevWeek = () => {
    setCurrentDate(new Date(currentDate.setDate(currentDate.getDate() - 7)));
  };

  const handleNextWeek = () => {
    setCurrentDate(new Date(currentDate.setDate(currentDate.getDate() + 7)));
  };

  const getWeekRange = (date: Date) => {
    const start = new Date(date);
    const day = start.getDay();
    const diff = start.getDate() - day + (day === 0 ? -6 : 1);
    start.setDate(diff);

    const end = new Date(start);
    end.setDate(start.getDate() + 6);

    return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}`;
  };
  
  const timeToMinutes = (time: string) => {
      const [hours, minutes] = time.split(':').map(Number);
      return hours * 60 + minutes;
  };
  
  const eventColors: { [key: string]: { bg: string, border: string } } = {
    primary: { bg: 'bg-primary-100 dark:bg-primary-900/50', border: 'border-l-4 border-primary-500' },
    emerald: { bg: 'bg-emerald-100 dark:bg-emerald-900/50', border: 'border-l-4 border-emerald-500' },
    amber: { bg: 'bg-amber-100 dark:bg-amber-900/50', border: 'border-l-4 border-amber-500' },
    rose: { bg: 'bg-rose-100 dark:bg-rose-900/50', border: 'border-l-4 border-rose-500' },
    indigo: { bg: 'bg-indigo-100 dark:bg-indigo-900/50', border: 'border-l-4 border-indigo-500' },
  };

  return (
    <Card className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">{getWeekRange(currentDate)}</h3>
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm" onClick={handlePrevWeek} aria-label="Previous week">
            <ChevronLeftIcon className="w-5 h-5" />
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setCurrentDate(new Date())}>
            Today
          </Button>
          <Button variant="ghost" size="sm" onClick={handleNextWeek} aria-label="Next week">
            <ChevronRightIcon className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-[auto,1fr] min-w-full" style={{ gridTemplateColumns: 'auto 1fr' }}>
        {/* Time column */}
        <div className="text-right text-xs text-neutral-400 dark:text-neutral-500 pr-2">
            {timeSlots.map(time => (
                 <div key={time} className="h-16 flex items-start justify-end -mt-2.5 pt-2.5">{time}</div>
            ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-px border-t border-neutral-200 dark:border-neutral-700 bg-neutral-200 dark:bg-neutral-700">
          {daysOfWeek.map(day => (
            <div key={day} className="bg-white dark:bg-neutral-800/50 relative">
              <div className="text-center py-2 border-b border-neutral-200 dark:border-neutral-700 text-sm font-medium text-neutral-600 dark:text-neutral-300 sticky top-0 bg-white/70 dark:bg-neutral-800/70 backdrop-blur-sm z-10">
                {day.substring(0,3)}
              </div>
              
              {/* Vertical lines for time slots */}
              {timeSlots.slice(1).map(time => (
                <div key={`${day}-${time}`} className="h-16 border-t border-dashed border-neutral-200 dark:border-neutral-700/50" />
              ))}
              
              {/* Events for this day */}
              {events.filter(e => e.day === day).map(event => {
                const startMinutes = timeToMinutes(event.startTime) - timeToMinutes('08:00');
                const endMinutes = timeToMinutes(event.endTime) - timeToMinutes('08:00');
                const durationMinutes = endMinutes - startMinutes;
                
                // 1 hour (60 mins) = 4rem (h-16)
                const top = (startMinutes / 60) * 4;
                const height = (durationMinutes / 60) * 4;

                return (
                  <div
                    key={event.id}
                    className={`absolute w-[calc(100%-4px)] left-0.5 ml-0.5 p-2 rounded-lg text-xs ${eventColors[event.color].bg} ${eventColors[event.color].border}`}
                    style={{ top: `${top}rem`, height: `${height}rem` }}
                  >
                    <p className="font-bold text-neutral-800 dark:text-neutral-100">{event.title}</p>
                    <p className="text-neutral-600 dark:text-neutral-300">{event.startTime} - {event.endTime}</p>
                    <p className="text-neutral-500 dark:text-neutral-400">{event.location}</p>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

export default CalendarView;