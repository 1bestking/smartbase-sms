import React from 'react';
import { GlassCard } from '../../ui/3d/GlassCard';
import type { SubjectAssignment } from '../../../types/teacher';
import { useDashboardContext } from '../../../context/TeacherDashboardContext';
import { colorPalette } from '../../../utils/teacher/designSystem';

interface SubjectSelectorProps {
  subjects: SubjectAssignment[];
  className: string;
}

export const SubjectSelector: React.FC<SubjectSelectorProps> = ({ subjects, className }) => {
  const { setSelectedSubject, setActiveView } = useDashboardContext();

  const handleSelectSubject = (subject: SubjectAssignment, action: 'grades' | 'attendance' | 'assignments') => {
    setSelectedSubject(subject);
    if (action === 'grades') {
      setActiveView('grade-management');
    } else if (action === 'attendance') {
      setActiveView('attendance-management');
    } else if (action === 'assignments') {
      setActiveView('assignment-management');
    }
  };

  const subjectColors = [
    colorPalette.primary.gradient,
    colorPalette.secondary.gradient,
    colorPalette.success.gradient,
    colorPalette.warning.gradient,
    colorPalette.info.gradient,
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">
          Select Subject
        </h2>
        <p className="text-white/60 text-lg">
          Choose a subject for {className}
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subjects.map((subject, index) => (
          <GlassCard
            key={subject.subjectId}
            gradient={subjectColors[index % subjectColors.length]}
          >
            <div className="p-8">
              <div className="text-center">
                <div className="text-5xl mb-4">📖</div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  {subject.subjectName}
                </h3>
                
                {subject.gradeTemplateId && (
                  <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 bg-white/20 rounded-full text-sm text-white">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                      <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
                    </svg>
                    Template Assigned
                  </div>
                )}
                
                {/* Action Buttons */}
                <div className="mt-6 space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleSelectSubject(subject, 'grades')}
                      className="px-4 py-3 bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/30 rounded-lg text-white font-medium transition-all duration-300 hover:scale-105"
                    >
                      📊 Grades
                    </button>
                    <button
                      onClick={() => handleSelectSubject(subject, 'attendance')}
                      className="px-4 py-3 bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/30 rounded-lg text-white font-medium transition-all duration-300 hover:scale-105"
                    >
                      ✓ Attendance
                    </button>
                  </div>
                  <button
                    onClick={() => handleSelectSubject(subject, 'assignments')}
                    className="w-full px-4 py-3 bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/30 rounded-lg text-white font-medium transition-all duration-300 hover:scale-105"
                  >
                    📚 Assignments
                  </button>
                </div>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>

      <button
        onClick={() => setActiveView('class-selection')}
        className="mt-8 px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-xl text-white transition-all duration-300"
      >
        ← Back to Classes
      </button>
    </div>
  );
};
