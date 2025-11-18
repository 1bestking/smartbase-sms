
import { StudentAttendanceRecord, SubjectAttendance } from '../../types';

export const studentAttendanceData: StudentAttendanceRecord[] = [
  {
    date: '2025-10-14',
    records: [
      { subject: 'Math', status: 'Present' },
      { subject: 'History', status: 'Present' },
      { subject: 'Physics Lab', status: 'Present' },
    ]
  },
  {
    date: '2025-10-13',
    records: [
      { subject: 'Physics', status: 'Present' },
      { subject: 'English', status: 'Late' },
    ]
  },
  {
    date: '2025-10-12',
    records: [
      { subject: 'Math', status: 'Present' },
      { subject: 'History', status: 'Present' },
      { subject: 'Study Hall', status: 'Absent' },
    ]
  },
];

export const subjectAttendanceData: SubjectAttendance[] = [
  { subject: 'Mathematics', present: 28, total: 30 },
  { subject: 'Physics', present: 29, total: 30 },
  { subject: 'English', present: 27, total: 30 },
  { subject: 'History', present: 30, total: 30 },
  { subject: 'Art', present: 25, total: 25 },
];
