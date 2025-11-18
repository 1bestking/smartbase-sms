
// FIX: Corrected import path for Student type.
import { Student } from '../../types';

export const studentsData: Student[] = [
  {
    id: 's001',
    name: 'Sophia Miller',
    avatar: 'https://picsum.photos/id/1011/100/100',
    email: 'sophia.m@example.com',
    role: 'student',
    lastLogin: '2025-10-12T10:30:00Z',
    grades: { assignment: 88, midterm: 92, final: 95 },
    overall: 92.1,
    // FIX: Renamed 'status' to 'performanceStatus' and added user 'status' to conform to the extended User type.
    performanceStatus: 'Excelling',
    status: 'Active',
    grade: 11,
  },
  {
    id: 's002',
    name: 'Benjamin Carter',
    avatar: 'https://picsum.photos/id/1005/100/100',
    email: 'ben.c@example.com',
    role: 'student',
    lastLogin: '2025-10-10T11:00:00Z',
    grades: { assignment: 95, midterm: 85, final: 91 },
    overall: 90.1,
    // FIX: Renamed 'status' to 'performanceStatus' and added user 'status' to conform to the extended User type.
    performanceStatus: 'On Track',
    status: 'Active',
    grade: 11,
  },
  {
    id: 's003',
    name: 'Olivia Chen',
    avatar: 'https://picsum.photos/id/1027/100/100',
    email: 'olivia.c@example.com',
    role: 'student',
    lastLogin: '2025-10-12T11:20:00Z',
    grades: { assignment: 78, midterm: 82, final: 80 },
    overall: 80.0,
    // FIX: Renamed 'status' to 'performanceStatus' and added user 'status' to conform to the extended User type.
    performanceStatus: 'On Track',
    status: 'Active',
    grade: 10,
  },
  {
    id: 's004',
    name: 'Liam Rodriguez',
    avatar: 'https://picsum.photos/id/1012/100/100',
    email: 'liam.r@example.com',
    role: 'student',
    lastLogin: '2025-10-12T11:25:00Z',
    grades: { assignment: 70, midterm: 65, final: 72 },
    overall: 69.2,
    // FIX: Renamed 'status' to 'performanceStatus' and added user 'status' to conform to the extended User type.
    performanceStatus: 'Needs Attention',
    status: 'Active',
    grade: 10,
  },
  {
    id: 's005',
    name: 'Ava Nguyen',
    avatar: 'https://picsum.photos/id/1013/100/100',
    email: 'ava.n@example.com',
    role: 'student',
    lastLogin: '2025-10-12T09:30:00Z',
    grades: { assignment: 92, midterm: 88, final: 85 },
    overall: 87.9,
    // FIX: Renamed 'status' to 'performanceStatus' and added user 'status' to conform to the extended User type.
    performanceStatus: 'On Track',
    status: 'Active',
    grade: 11,
  },
  {
    id: 's006',
    name: 'Noah Williams',
    avatar: 'https://picsum.photos/id/1014/100/100',
    email: 'noah.w@example.com',
    role: 'student',
    lastLogin: '2025-10-11T15:00:00Z',
    grades: { assignment: 55, midterm: 60, final: 52 },
    overall: 55.4,
    // FIX: Renamed 'status' to 'performanceStatus' and added user 'status' to conform to the extended User type.
    performanceStatus: 'At Risk',
    status: 'Active',
    grade: 10,
  },
];