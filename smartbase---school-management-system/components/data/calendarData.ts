
// FIX: Corrected import path for CalendarEvent type.
import { CalendarEvent } from '../../types';

export const studentSchedule: CalendarEvent[] = [
  { id: 's1', title: 'Mathematics', day: 'Monday', startTime: '09:00', endTime: '10:00', location: 'Room 301', color: 'primary' },
  { id: 's2', title: 'History', day: 'Monday', startTime: '10:00', endTime: '11:00', location: 'Room 204', color: 'amber' },
  { id: 's3', title: 'Lunch', day: 'Monday', startTime: '12:00', endTime: '13:00', location: 'Cafeteria', color: 'rose' },
  { id: 's4', title: 'Physics Lab', day: 'Monday', startTime: '13:00', endTime: '15:00', location: 'Lab A', color: 'indigo' },
  { id: 's5', title: 'Physics', day: 'Tuesday', startTime: '11:00', endTime: '12:00', location: 'Room 402', color: 'indigo' },
  { id: 's6', title: 'English', day: 'Tuesday', startTime: '13:00', endTime: '14:00', location: 'Room 201', color: 'emerald' },
  { id: 's7', title: 'Mathematics', day: 'Wednesday', startTime: '09:00', endTime: '10:00', location: 'Room 301', color: 'primary' },
  { id: 's8', title: 'History', day: 'Wednesday', startTime: '10:00', endTime: '11:00', location: 'Room 204', color: 'amber' },
  { id: 's9', title: 'Study Hall', day: 'Wednesday', startTime: '13:00', endTime: '14:00', location: 'Library', color: 'rose' },
  { id: 's10', title: 'Physics', day: 'Thursday', startTime: '11:00', endTime: '12:00', location: 'Room 402', color: 'indigo' },
  { id: 's11', title: 'English', day: 'Thursday', startTime: '13:00', endTime: '14:00', location: 'Room 201', color: 'emerald' },
  { id: 's12', title: 'Mathematics', day: 'Friday', startTime: '09:00', endTime: '10:00', location: 'Room 301', color: 'primary' },
  { id: 's13', title: 'Art', day: 'Friday', startTime: '10:00', endTime: '12:00', location: 'Art Studio', color: 'rose' },
];

export const teacherSchedule: CalendarEvent[] = [
  { id: 't1', title: 'Grade 10 Physics', day: 'Monday', startTime: '13:00', endTime: '15:00', location: 'Lab A', color: 'indigo' },
  { id: 't2', title: 'Grade 11 Physics', day: 'Tuesday', startTime: '09:00', endTime: '10:30', location: 'Room 402', color: 'indigo' },
  { id: 't3', title: 'Office Hours', day: 'Tuesday', startTime: '10:30', endTime: '11:30', location: 'Teacher\'s Lounge', color: 'primary' },
  { id: 't4', title: 'Department Meeting', day: 'Wednesday', startTime: '08:00', endTime: '09:00', location: 'Conf. Room 2', color: 'amber' },
  { id: 't5', title: 'Grade 11 Physics', day: 'Wednesday', startTime: '11:00', endTime: '12:30', location: 'Room 402', color: 'indigo' },
  { id: 't6', title: 'Grade 10 Physics', day: 'Thursday', startTime: '13:00', endTime: '14:00', location: 'Room 401', color: 'indigo' },
  { id: 't7', title: 'Free Period', day: 'Thursday', startTime: '14:00', endTime: '15:00', location: 'Teacher\'s Lounge', color: 'emerald' },
  { id: 't8', title: 'Grade 11 Physics', day: 'Friday', startTime: '09:00', endTime: '10:30', location: 'Room 402', color: 'indigo' },
];

export const schoolEvents: CalendarEvent[] = [
  { id: 'e1', title: 'Staff Meeting', day: 'Monday', startTime: '08:00', endTime: '09:00', location: 'Auditorium', color: 'primary' },
  { id: 'e2', title: 'Parent-Teacher Conf.', day: 'Wednesday', startTime: '16:00', endTime: '18:00', location: 'Main Hall', color: 'amber' },
  { id: 'e3', title: 'Guest Speaker', day: 'Thursday', startTime: '10:00', endTime: '11:00', location: 'Auditorium', color: 'indigo' },
  { id: 'e4', title: 'Pep Rally', day: 'Friday', startTime: '14:00', endTime: '16:00', location: 'Gymnasium', color: 'rose' },
  { id: 'e5', title: 'Half-Day', day: 'Friday', startTime: '12:00', endTime: '12:01', location: 'School-wide', color: 'emerald' },
];