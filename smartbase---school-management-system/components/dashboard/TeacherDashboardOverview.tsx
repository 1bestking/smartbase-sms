import React from 'react';
import EarlyWarningWidget from './EarlyWarningWidget';
import { ClassAssignment } from '../../types/academics';

interface TeacherDashboardOverviewProps {
    onSubjectChange: (subject: string) => void;
    onGradeChange: (grade: number) => void;
    currentSubject: string;
    currentGrade: number;
    availableSubjects?: string[];
    availableGrades?: number[];
    assignedClasses?: ClassAssignment[];
}

const TeacherDashboardOverview: React.FC<TeacherDashboardOverviewProps> = ({ 
    onSubjectChange, 
    onGradeChange, 
    currentSubject, 
    currentGrade, 
    availableSubjects = [], 
    availableGrades = [],
    assignedClasses = []
}) => {
    const subjectOptions = availableSubjects.length > 0 ? availableSubjects : ['Physics', 'Mathematics'];
    const gradeOptions = availableGrades.length > 0 ? availableGrades : [10, 11, 12];

    return (
        <div className="space-y-6">
            {/* Class Selector */}
            <div className="flex items-center space-x-4">
                <h2 className="text-xl font-bold">My Classes</h2>
                <div>
                    <label htmlFor="subject-select" className="sr-only">Subject</label>
                    <select
                        id="subject-select"
                        value={currentSubject}
                        onChange={(e) => onSubjectChange(e.target.value)}
                        className="bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600 rounded-md p-2 text-sm font-medium"
                    >
                        {subjectOptions.map((subj) => (
                            <option key={subj} value={subj}>{subj}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="grade-select" className="sr-only">Grade</label>
                    <select
                        id="grade-select"
                        value={currentGrade}
                        onChange={(e) => onGradeChange(Number(e.target.value))}
                        className="bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600 rounded-md p-2 text-sm font-medium"
                    >
                        {gradeOptions.map((g) => (
                            <option key={g} value={g}>Grade {g}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Assigned Classes Overview */}
            {assignedClasses.length > 0 && (
                <div className="bg-white dark:bg-neutral-800 rounded-lg p-6 shadow">
                    <h3 className="text-lg font-semibold mb-4">Assigned Classes & Subjects</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {assignedClasses.map((classAssignment) => (
                            <div 
                                key={classAssignment.classId} 
                                className="border border-neutral-200 dark:border-neutral-700 rounded-lg p-4 hover:shadow-md transition-shadow"
                            >
                                <div className="flex items-center justify-between mb-3">
                                    <h4 className="font-semibold text-base">{classAssignment.className}</h4>
                                    <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs rounded-full">
                                        Grade {classAssignment.grade}
                                    </span>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm text-neutral-600 dark:text-neutral-400 font-medium">Subjects:</p>
                                    <div className="flex flex-wrap gap-1">
                                        {classAssignment.subjects.map((subject) => (
                                            <span 
                                                key={subject.subjectId}
                                                className="px-2 py-0.5 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs rounded"
                                            >
                                                {subject.subjectName}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    {assignedClasses.length === 0 && (
                        <p className="text-neutral-500 text-center py-4">No classes assigned yet. Contact your administrator.</p>
                    )}
                </div>
            )}

            <EarlyWarningWidget selectedGrade={currentGrade} />
            {/* Other overview widgets can be added here */}
        </div>
    );
};

export default TeacherDashboardOverview;
