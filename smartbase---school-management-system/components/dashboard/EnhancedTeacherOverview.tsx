import React, { useState } from 'react';
import { ClassAssignment } from '../../types/academics';
import { useTeacherStudents } from '../../hooks/useTeacherAssignments';

interface EnhancedTeacherOverviewProps {
    teacherId: string;
    schoolId: string;
    teacherName: string;
    assignedClasses: ClassAssignment[];
    onClassSelect?: (classId: string, className: string, grade: number, subject: string) => void;
}

const EnhancedTeacherOverview: React.FC<EnhancedTeacherOverviewProps> = ({ 
    teacherId,
    schoolId,
    teacherName,
    assignedClasses,
    onClassSelect
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedGrade, setSelectedGrade] = useState<number | 'all'>('all');
    const [selectedSubject, setSelectedSubject] = useState<string | 'all'>('all');
    
    const { students } = useTeacherStudents(teacherId, schoolId);

    // Extract unique grades and subjects
    const allGrades = [...new Set(assignedClasses.map(c => c.grade))].sort((a, b) => a - b);
    const allSubjects = [...new Set(
        assignedClasses.flatMap(c => c.subjects.map(s => s.subjectName))
    )].sort();

    // Filter classes based on search and filters
    const filteredClasses = assignedClasses.filter(classItem => {
        const matchesSearch = classItem.className.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesGrade = selectedGrade === 'all' || classItem.grade === selectedGrade;
        const matchesSubject = selectedSubject === 'all' || 
            classItem.subjects.some(s => s.subjectName === selectedSubject);
        return matchesSearch && matchesGrade && matchesSubject;
    });

    // Get student count per class
    const getStudentCount = (grade: number) => {
        return students.filter(s => s.grade === grade).length;
    };

    // Get total stats
    const totalClasses = assignedClasses.length;
    const totalSubjects = allSubjects.length;
    const totalStudents = students.length;

    if (assignedClasses.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16 px-4">
                <div className="text-center max-w-md">
                    <div className="mb-4">
                        <svg className="mx-auto h-24 w-24 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                        No Classes Assigned Yet
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                        You haven't been assigned to any classes yet. Please contact your school administrator to get started.
                    </p>
                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                        <p className="text-sm text-blue-800 dark:text-blue-300">
                            💡 Once assigned, your classes will appear here with student counts and quick access to manage your subjects.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Welcome Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl shadow-lg p-8 text-white">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">
                            Welcome back, {teacherName}! 👋
                        </h1>
                        <p className="text-blue-100 text-lg">
                            Here's your teaching overview for today
                        </p>
                    </div>
                    <div className="hidden md:block">
                        <svg className="w-24 h-24 text-white/20" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z"/>
                        </svg>
                    </div>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border-l-4 border-blue-500">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Classes</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{totalClasses}</p>
                        </div>
                        <div className="bg-blue-100 dark:bg-blue-900/30 rounded-full p-3">
                            <svg className="w-8 h-8 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border-l-4 border-green-500">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Subjects</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{totalSubjects}</p>
                        </div>
                        <div className="bg-green-100 dark:bg-green-900/30 rounded-full p-3">
                            <svg className="w-8 h-8 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border-l-4 border-purple-500">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Students</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{totalStudents}</p>
                        </div>
                        <div className="bg-purple-100 dark:bg-purple-900/30 rounded-full p-3">
                            <svg className="w-8 h-8 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters and Search */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <div className="flex flex-col md:flex-row gap-4">
                    {/* Search */}
                    <div className="flex-1">
                        <label htmlFor="search" className="sr-only">Search classes</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                            <input
                                type="text"
                                id="search"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="Search your classes..."
                            />
                        </div>
                    </div>

                    {/* Grade Filter */}
                    <div className="w-full md:w-48">
                        <label htmlFor="grade-filter" className="sr-only">Filter by grade</label>
                        <select
                            id="grade-filter"
                            value={selectedGrade}
                            onChange={(e) => setSelectedGrade(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                            className="block w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="all">All Grades</option>
                            {allGrades.map(grade => (
                                <option key={grade} value={grade}>Grade {grade}</option>
                            ))}
                        </select>
                    </div>

                    {/* Subject Filter */}
                    <div className="w-full md:w-48">
                        <label htmlFor="subject-filter" className="sr-only">Filter by subject</label>
                        <select
                            id="subject-filter"
                            value={selectedSubject}
                            onChange={(e) => setSelectedSubject(e.target.value)}
                            className="block w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="all">All Subjects</option>
                            {allSubjects.map(subject => (
                                <option key={subject} value={subject}>{subject}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Active Filters Display */}
                {(searchTerm || selectedGrade !== 'all' || selectedSubject !== 'all') && (
                    <div className="mt-4 flex items-center gap-2 flex-wrap">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Active filters:</span>
                        {searchTerm && (
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-sm">
                                Search: {searchTerm}
                                <button onClick={() => setSearchTerm('')} className="hover:text-blue-900">×</button>
                            </span>
                        )}
                        {selectedGrade !== 'all' && (
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 rounded-full text-sm">
                                Grade {selectedGrade}
                                <button onClick={() => setSelectedGrade('all')} className="hover:text-green-900">×</button>
                            </span>
                        )}
                        {selectedSubject !== 'all' && (
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 rounded-full text-sm">
                                {selectedSubject}
                                <button onClick={() => setSelectedSubject('all')} className="hover:text-purple-900">×</button>
                            </span>
                        )}
                        <button
                            onClick={() => {
                                setSearchTerm('');
                                setSelectedGrade('all');
                                setSelectedSubject('all');
                            }}
                            className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white underline"
                        >
                            Clear all
                        </button>
                    </div>
                )}
            </div>

            {/* Classes Grid */}
            <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                    My Classes ({filteredClasses.length})
                </h2>
                
                {filteredClasses.length === 0 ? (
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-12 text-center">
                        <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="text-gray-600 dark:text-gray-400">No classes match your filters</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredClasses.map((classItem) => {
                            const studentCount = getStudentCount(classItem.grade);
                            
                            return (
                                <div
                                    key={classItem.classId}
                                    className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-200 dark:border-gray-700 group"
                                >
                                    {/* Class Header */}
                                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-700 dark:to-gray-700 p-6 border-b border-gray-200 dark:border-gray-600">
                                        <div className="flex items-start justify-between mb-2">
                                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                                {classItem.className}
                                            </h3>
                                            <span className="px-3 py-1 bg-blue-600 text-white text-xs font-semibold rounded-full">
                                                Grade {classItem.grade}
                                            </span>
                                        </div>
                                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                            </svg>
                                            <span className="font-medium">{studentCount} students</span>
                                        </div>
                                    </div>

                                    {/* Subjects */}
                                    <div className="p-6">
                                        <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                                            Subjects You Teach:
                                        </p>
                                        <div className="flex flex-wrap gap-2 mb-4">
                                            {classItem.subjects.map((subject, subjectIndex) => (
                                                <span
                                                    key={`${classItem.classId}-${subject.subjectId}-${subjectIndex}`}
                                                    className="px-3 py-2 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30 text-green-700 dark:text-green-300 rounded-lg text-sm font-medium border border-green-200 dark:border-green-700"
                                                >
                                                    📊 {subject.subjectName}
                                                </span>
                                            ))}
                                        </div>

                                        {/* Quick Actions */}
                                        <div className="grid grid-cols-2 gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                                            <button className="flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                                </svg>
                                                Attendance
                                            </button>
                                            <button className="flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-purple-700 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/30 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/50 transition-colors">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                </svg>
                                                Grades
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default EnhancedTeacherOverview;
