import React from 'react';
import { GlassCard } from '../../ui/3d/GlassCard';
import { ClassCardSkeleton } from '../../ui/3d/LoadingSkeleton';
import type { TeacherAssignment } from '../../../types/teacher';
import { useDashboardContext } from '../../../context/TeacherDashboardContext';
import { colorPalette } from '../../../utils/teacher/designSystem';

interface ClassSelectorProps {
  assignments: TeacherAssignment[];
  loading?: boolean;
}

export const ClassSelector: React.FC<ClassSelectorProps> = ({ assignments, loading }) => {
  const { setSelectedAssignment, setActiveView } = useDashboardContext();

  const handleSelectClass = (assignment: TeacherAssignment) => {
    setSelectedAssignment(assignment);
    setActiveView('subject-selection');
  };

  if (loading) {
    return (
      <div className="p-8">
        <h2 className="text-3xl font-bold text-white mb-8">
          Select Your Class
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <ClassCardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  if (assignments.length === 0) {
    return (
      <div className="p-8">
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📚</div>
          <h3 className="text-2xl font-bold text-white mb-2">No Classes Assigned</h3>
          <p className="text-white/60">Please contact your administrator to get class assignments.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h2 className="text-3xl font-bold text-white mb-8">
        Select Your Class
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {assignments.map((assignment) => (
          <GlassCard
            key={assignment.id}
            hover
            onClick={() => handleSelectClass(assignment)}
            gradient={colorPalette.primary.gradient}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-white">
                  {assignment.className}
                </h3>
                <span className="px-3 py-1 bg-white/20 rounded-full text-white text-sm font-medium">
                  Grade {assignment.grade}
                </span>
              </div>
              
              <div className="space-y-3 text-white/80">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                  </svg>
                  <span>{assignment.students.length} Students</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
                  </svg>
                  <span>{assignment.subjects.length} Subjects</span>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-white/20">
                <p className="text-sm text-white/60">
                  Section {assignment.section}
                </p>
              </div>

              {/* Subject pills preview */}
              <div className="mt-4 flex flex-wrap gap-2">
                {assignment.subjects.slice(0, 3).map((subject) => (
                  <span 
                    key={subject.subjectId}
                    className="px-2 py-1 bg-white/10 rounded-full text-xs text-white"
                  >
                    {subject.subjectName}
                  </span>
                ))}
                {assignment.subjects.length > 3 && (
                  <span className="px-2 py-1 bg-white/10 rounded-full text-xs text-white">
                    +{assignment.subjects.length - 3} more
                  </span>
                )}
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
};
