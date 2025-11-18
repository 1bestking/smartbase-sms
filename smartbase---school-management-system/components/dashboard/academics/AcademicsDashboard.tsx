import React, { useState, useMemo } from 'react';
import { Student, GradeSubmission, SavedTemplate, Instructor, SchoolClass, PublishedGradeSheet } from '../../../types/academics';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { GradeChart, PerformanceMetrics } from './GradeChart';
import { SmartInsights, PredictiveAlerts } from './SmartInsights';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

interface AcademicsDashboardProps {
    students: Student[];
    submissions: GradeSubmission[];
    templates: SavedTemplate[];
    instructors: Instructor[];
    classes: SchoolClass[];
    publishedSheets: PublishedGradeSheet[];
    onViewSheet: (sheet: PublishedGradeSheet) => void;
}

export const AcademicsDashboard: React.FC<AcademicsDashboardProps> = ({ students, submissions, templates, instructors, classes, publishedSheets, onViewSheet }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

    const academicYears = useMemo(() => {
        const years = new Set(submissions.map(s => s.academicYear));
        return Array.from(years).sort().reverse();
    }, [submissions]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        const foundStudent = students.find(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()));
        setSelectedStudent(foundStudent || null);
    };

    const studentGradeSheets = useMemo(() => {
        if (!selectedStudent) return [];
        return publishedSheets.filter(sheet => sheet.studentId === selectedStudent.id);
    }, [selectedStudent, publishedSheets]);
    
    const submittedCount = submissions.filter(s => s.status === 'submitted').length;
    const totalGradeSheets = publishedSheets.length;
    const publishedCount = publishedSheets.length;

    // Generate mock chart data
    const performanceTrendData = useMemo(() => {
        return [
            { name: 'Term 1', score: 75 },
            { name: 'Term 2', score: 78 },
            { name: 'Term 3', score: 82 },
            { name: 'Term 4', score: 85 },
        ];
    }, []);

    const subjectPerformanceData = useMemo(() => {
        return [
            { subject: 'Math', score: 85 },
            { subject: 'Science', score: 78 },
            { subject: 'English', score: 92 },
            { subject: 'History', score: 80 },
            { subject: 'Geography', score: 75 },
        ];
    }, []);

    const gradeDistributionData = useMemo(() => {
        return [
            { name: 'A (90-100)', value: 15 },
            { name: 'B (80-89)', value: 25 },
            { name: 'C (70-79)', value: 30 },
            { name: 'D (60-69)', value: 20 },
            { name: 'F (0-59)', value: 10 },
        ];
    }, []);

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.setFontSize(18);
        doc.text('Academic Performance Report', 14, 20);
        doc.setFontSize(11);
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);
        
        // Add statistics
        doc.text(`Total Templates: ${templates.length}`, 14, 45);
        doc.text(`Pending Submissions: ${submittedCount}`, 14, 52);
        doc.text(`Published Sheets: ${publishedCount}`, 14, 59);
        
        doc.save('academic-report.pdf');
    };

    const topStudent = useMemo(() => {
        let top = { studentId: '', score: 0 };

        submissions.forEach(sub => {
            sub.submittedData?.forEach(data => {
                const allScores = Object.values(data.grades).flat().map(s => Number(s)).filter(s => !isNaN(s));
                if(allScores.length === 0) return;
                
                const average = allScores.reduce((sum, score) => sum + score, 0) / allScores.length;

                if (average > top.score) {
                    top = { studentId: data.studentId, score: average };
                }
            });
        });
        
        if (!top.studentId) return null;

        const student = students.find(s => s.id === top.studentId);
        const studentClass = classes.find(c => c.id === student?.classId);

        return {
            name: student?.name || 'Unknown',
            className: studentClass?.name || 'Unknown',
            score: top.score.toFixed(2),
        };

    }, [submissions, students, classes]);

    return (
        <div className="space-y-6 md:space-y-8 animate-fadeIn">
            {/* Header with Export Button */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Dashboard</h1>
                    <p className="text-sm md:text-base text-slate-600 mt-1">Overview of academic performance and statistics</p>
                </div>
                <button 
                    onClick={exportToPDF}
                    className="flex items-center px-4 py-2 md:px-6 md:py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white text-sm md:text-base font-semibold rounded-xl hover:from-green-700 hover:to-emerald-700 transform hover:scale-105 transition-all duration-200 shadow-lg">
                    <i data-feather="download" className="w-4 h-4 md:w-5 md:h-5 mr-2"></i>
                    Export Report
                </button>
            </div>

            {/* Enhanced Stats Cards with Gradients */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                <StatCard 
                    icon="layout"
                    title="Total Templates"
                    value={templates.length}
                    gradient="from-blue-500 to-blue-600"
                    iconBg="bg-blue-100"
                    iconColor="text-blue-600"
                />
                <StatCard 
                    icon="clock"
                    title="Pending Submissions"
                    value={submittedCount}
                    gradient="from-orange-500 to-orange-600"
                    iconBg="bg-orange-100"
                    iconColor="text-orange-600"
                    trend={submittedCount > 0 ? 'urgent' : undefined}
                />
                <StatCard 
                    icon="check-circle"
                    title="Published Sheets"
                    value={publishedCount}
                    gradient="from-green-500 to-green-600"
                    iconBg="bg-green-100"
                    iconColor="text-green-600"
                />
                <StatCard 
                    icon="file-text"
                    title="Total Grade Sheets"
                    value={totalGradeSheets}
                    gradient="from-purple-500 to-purple-600"
                    iconBg="bg-purple-100"
                    iconColor="text-purple-600"
                />
            </div>
            
            {topStudent && (
                 <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                    <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
                        <i data-feather="star" className="w-5 h-5 mr-2 text-yellow-500"></i>
                        Highlights
                    </h2>
                    <div className="bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-1 rounded-xl">
                        <div className="bg-white p-6 rounded-lg flex items-center space-x-6">
                            <div className="flex-shrink-0 relative">
                                <div className="absolute inset-0 bg-yellow-400 rounded-full blur-lg opacity-50 animate-pulse"></div>
                                <div className="relative bg-gradient-to-br from-yellow-400 to-orange-500 p-3 rounded-full">
                                    <i data-feather="award" className="w-10 h-10 text-white"></i>
                                </div>
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-semibold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Top Performing Student</p>
                                <h3 className="text-3xl font-bold text-slate-800 mt-1">{topStudent.name}</h3>
                                <p className="text-slate-600 mt-2">
                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800">
                                        {topStudent.className}
                                    </span>
                                    <span className="mx-2 text-slate-400">&bull;</span>
                                    Average Score: 
                                    <span className="ml-1 text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600">
                                        {topStudent.score}%
                                    </span>
                                </p>
                            </div>
                        </div>
                    </div>
                 </div>
            )}

            <div className="bg-white p-4 md:p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                <h2 className="text-lg md:text-xl font-bold text-slate-800 mb-4 md:mb-6 flex items-center">
                    <i data-feather="search" className="w-5 h-5 md:w-6 md:h-6 mr-2 text-blue-600"></i>
                    Student Grade Search
                </h2>
                <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                    <div className="flex-grow relative group">
                        <i data-feather="search" className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-slate-400 group-focus-within:text-blue-600 transition-colors"></i>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search for a student by name..."
                            className="w-full pl-10 md:pl-12 pr-3 md:pr-4 py-2.5 md:py-3 text-sm md:text-base border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 outline-none"
                        />
                    </div>
                    <button 
                        type="submit" 
                        className="w-full sm:w-auto px-6 md:px-8 py-2.5 md:py-3 text-sm md:text-base bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-800 transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl">
                        Search
                    </button>
                </form>

                {selectedStudent && (
                    <div className="mt-6 animate-slideDown">
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-100">
                            <h3 className="text-xl font-bold text-slate-800 flex items-center">
                                <i data-feather="user" className="w-5 h-5 mr-2 text-blue-600"></i>
                                {selectedStudent.name}
                            </h3>
                            <p className="text-slate-600 mt-1 ml-7">
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-white text-slate-700 shadow-sm">
                                    <i data-feather="book-open" className="w-4 h-4 mr-1"></i>
                                    {classes.find(c => c.id === selectedStudent.classId)?.name}
                                </span>
                            </p>
                        </div>
                        
                        {studentGradeSheets.length > 0 ? (
                            <div className="mt-6">
                                <h4 className="font-bold text-slate-800 mb-4 flex items-center">
                                    <i data-feather="file-text" className="w-5 h-5 mr-2 text-green-600"></i>
                                    Published Grade Sheets
                                </h4>
                                <ul className="space-y-3">
                                    {studentGradeSheets.map(sheet => (
                                        <li key={sheet.id} className="group flex justify-between items-center bg-white p-4 rounded-xl border-2 border-slate-100 hover:border-blue-300 hover:shadow-md transition-all duration-200">
                                            <div className="flex items-center space-x-3">
                                                <div className="bg-gradient-to-br from-green-400 to-emerald-500 p-2 rounded-lg">
                                                    <i data-feather="file-check" className="w-5 h-5 text-white"></i>
                                                </div>
                                                <div>
                                                    <span className="font-semibold text-slate-800">{sheet.title}</span>
                                                    <span className="block text-sm text-slate-500 mt-1">
                                                        <i data-feather="calendar" className="w-3 h-3 inline mr-1"></i>
                                                        {sheet.academicYear}
                                                    </span>
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => onViewSheet(sheet)} 
                                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transform group-hover:scale-105 transition-all duration-200 font-medium shadow-sm">
                                                View
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ) : (
                            <EmptyState 
                                icon="inbox"
                                title="No grade sheets found"
                                description={`No published grade sheets are available for ${selectedStudent.name} yet.`}
                            />
                        )}
                    </div>
                )}
            </div>
             {/* Data Visualization Section */}
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
                <GradeChart 
                    type="line"
                    data={performanceTrendData}
                    title="Performance Trends"
                    description="Average grade progression over terms"
                />
                <GradeChart 
                    type="pie"
                    data={gradeDistributionData}
                    title="Grade Distribution"
                    description="Breakdown of student grades"
                />
             </div>

             {/* Performance Metrics */}
             <div className="bg-white p-4 md:p-6 rounded-2xl shadow-lg">
                <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
                    <i data-feather="activity" className="w-6 h-6 mr-2 text-blue-600"></i>
                    Performance Metrics
                </h2>
                <PerformanceMetrics 
                    average={80.5}
                    highest={95.8}
                    lowest={62.3}
                    trend="up"
                />
             </div>

             {/* Subject Performance Radar */}
             <GradeChart 
                type="radar"
                data={subjectPerformanceData}
                title="Subject Performance Analysis"
                description="Student performance across different subjects"
             />

             {/* Smart Insights Section */}
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
                <SmartInsights students={students} submissions={submissions} />
                <PredictiveAlerts students={students} />
             </div>

             <div className="bg-white p-4 md:p-6 rounded-xl shadow-lg">
                <h2 className="text-lg md:text-xl font-bold text-slate-800 mb-4 md:mb-6 flex items-center">
                    <i data-feather="filter" className="w-5 h-5 md:w-6 md:h-6 mr-2 text-slate-600"></i>
                    Filters
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                     <div>
                        <label className="text-sm font-semibold text-slate-700 block mb-2 flex items-center">
                            <i data-feather="calendar" className="w-4 h-4 mr-1"></i>
                            Academic Year
                        </label>
                        <select className="w-full p-3 border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none">
                            {academicYears.length > 0 ? academicYears.map(year => <option key={year}>{year}</option>) : <option>No Years Available</option>}
                        </select>
                     </div>
                     <div>
                        <label className="text-sm font-semibold text-slate-700 block mb-2 flex items-center">
                            <i data-feather="users" className="w-4 h-4 mr-1"></i>
                            Class
                        </label>
                        <select className="w-full p-3 border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none">
                            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                     </div>
                     <div>
                        <label className="text-sm font-semibold text-slate-700 block mb-2 flex items-center">
                            <i data-feather="book" className="w-4 h-4 mr-1"></i>
                            Subject
                        </label>
                        <select className="w-full p-3 border-2 border-slate-200 rounded-xl bg-slate-50 text-slate-400 cursor-not-allowed" disabled>
                            <option>All Subjects</option>
                        </select>
                     </div>
                </div>
            </div>
        </div>
    );
};

// Reusable StatCard Component
interface StatCardProps {
    icon: string;
    title: string;
    value: number;
    gradient: string;
    iconBg: string;
    iconColor: string;
    trend?: 'urgent' | 'good';
}

const StatCard: React.FC<StatCardProps> = ({ icon, title, value, gradient, iconBg, iconColor, trend }) => (
    <div className="group relative bg-white p-4 md:p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden">
        <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>
        <div className="relative">
            <div className="flex items-center justify-between mb-3 md:mb-4">
                <div className={`${iconBg} p-2 md:p-3 rounded-xl`}>
                    <i data-feather={icon} className={`w-5 h-5 md:w-6 md:h-6 ${iconColor}`}></i>
                </div>
                {trend === 'urgent' && (
                    <span className="px-2 py-1 bg-red-100 text-red-600 text-xs font-bold rounded-full animate-pulse">!</span>
                )}
            </div>
            <h3 className="text-slate-500 text-xs md:text-sm font-semibold uppercase tracking-wide">{title}</h3>
            <p className={`text-2xl md:text-4xl font-bold mt-1 md:mt-2 bg-gradient-to-br ${gradient} bg-clip-text text-transparent`}>
                {value}
            </p>
        </div>
    </div>
);

// Empty State Component
interface EmptyStateProps {
    icon: string;
    title: string;
    description: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description }) => (
    <div className="mt-6 text-center py-12 px-4 bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl border-2 border-dashed border-slate-300">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-200 rounded-full mb-4">
            <i data-feather={icon} className="w-8 h-8 text-slate-400"></i>
        </div>
        <h3 className="text-lg font-bold text-slate-700 mb-2">{title}</h3>
        <p className="text-slate-500 max-w-md mx-auto">{description}</p>
    </div>
);
