
// FIX: Corrected import path for SchoolStats, EnrollmentData, PerformanceDistribution, and Teacher types.
import { SchoolStats, EnrollmentData, PerformanceDistribution, Teacher } from '../../types';

export const schoolStatsData: SchoolStats = {
    totalStudents: 1254,
    totalTeachers: 78,
    attendanceRate: 96.3,
    averageGpa: 3.21,
};

export const enrollmentData: EnrollmentData[] = [
    { year: '2021', students: 980 },
    { year: '2022', students: 1050 },
    { year: '2023', students: 1125 },
    { year: '2024', students: 1190 },
    { year: '2025', students: 1254 },
];

export const performanceDistributionData: PerformanceDistribution[] = [
    { tier: 'Excellent (GPA > 3.5)', count: 489 },
    { tier: 'Good (GPA 3.0-3.5)', count: 376 },
    { tier: 'Average (GPA 2.0-3.0)', count: 288 },
    { tier: 'At Risk (GPA < 2.0)', count: 101 },
];

export const teacherRosterData: Teacher[] = [
    // FIX: Changed `avatarUrl` to `avatar` to match the Teacher type.
    { id: 't001', name: 'Mr. Anderson', avatar: 'https://picsum.photos/id/1005/100/100', subject: 'Physics', yearsOfService: 12, role: 'teacher', email: 't001@example.com', lastLogin: '', status: 'Active' },
    // FIX: Changed `avatarUrl` to `avatar` to match the Teacher type.
    { id: 't002', name: 'Ms. Davis', avatar: 'https://picsum.photos/id/1027/100/100', subject: 'English', yearsOfService: 8, role: 'teacher', email: 't002@example.com', lastLogin: '', status: 'Active' },
    // FIX: Changed `avatarUrl` to `avatar` to match the Teacher type.
    { id: 't003', name: 'Dr. Martinez', avatar: 'https://picsum.photos/id/1012/100/100', subject: 'History', yearsOfService: 20, role: 'teacher', email: 't003@example.com', lastLogin: '', status: 'Active' },
    // FIX: Changed `avatarUrl` to `avatar` to match the Teacher type.
    { id: 't004', name: 'Mrs. Wilson', avatar: 'https://picsum.photos/id/1013/100/100', subject: 'Mathematics', yearsOfService: 15, role: 'teacher', email: 't004@example.com', lastLogin: '', status: 'Active' },
    // FIX: Changed `avatarUrl` to `avatar` to match the Teacher type.
    { id: 't005', name: 'Mr. Thompson', avatar: 'https://picsum.photos/id/1014/100/100', subject: 'Art', yearsOfService: 5, role: 'teacher', email: 't005@example.com', lastLogin: '', status: 'Active' },
    // FIX: Changed `avatarUrl` to `avatar` to match the Teacher type.
    { id: 't006', name: 'Ms. Garcia', avatar: 'https://picsum.photos/id/1015/100/100', subject: 'Biology', yearsOfService: 9, role: 'teacher', email: 't006@example.com', lastLogin: '', status: 'Active' },
];