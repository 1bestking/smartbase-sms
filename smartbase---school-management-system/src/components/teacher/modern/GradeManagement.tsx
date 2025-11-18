import React, { useState, useEffect } from 'react';
import { GlassCard } from '../../ui/3d/GlassCard';
import { StatusBadge } from '../../ui/3d/StatusBadge';
import { LoadingSkeleton } from '../../ui/3d/LoadingSkeleton';
import { useDashboardContext } from '../../../context/TeacherDashboardContext';
import { useGradeTemplates, useGradeSubmission } from '../../../hooks/teacher/useTeacherData';
import { TeacherService } from '../../../services/teacher/teacherService';
import type { GradeTemplate, StudentGrade } from '../../../types/teacher';
import { colorPalette } from '../../../utils/teacher/designSystem';
import { Timestamp } from 'firebase/firestore';
import { useOptimisticMutation } from '../../../hooks/useOptimisticMutation';
import { toast } from '../../ui/ToastProvider';

interface GradeManagementProps {
  teacherId: string;
  teacherName: string;
  schoolId: string;
  adminId: string;
}

export const GradeManagement: React.FC<GradeManagementProps> = ({
  teacherId,
  teacherName,
  schoolId,
  adminId
}) => {
  const { selectedAssignment, selectedSubject, setActiveView } = useDashboardContext();
  const { templates, loading: templatesLoading } = useGradeTemplates(teacherId, schoolId);
  const { saveDraft, submitToAdmin, saving, submitting } = useGradeSubmission();

  const [selectedTemplate, setSelectedTemplate] = useState<GradeTemplate | null>(null);
  const [viewMode, setViewMode] = useState<'CSG' | 'CGS' | 'Excel'>('CSG');
  const [grades, setGrades] = useState<StudentGrade[]>([]);
  const [examType, setExamType] = useState<string>('Midterm');
  const [submissionId, setSubmissionId] = useState<string | null>(null);

  // Initialize grades for students
  useEffect(() => {
    if (selectedAssignment && selectedTemplate) {
      const initialGrades: StudentGrade[] = selectedAssignment.students.map(student => ({
        studentId: student.studentId,
        studentName: student.studentName,
        rollNumber: student.rollNumber,
        scores: {},
        totalScore: 0,
        percentage: 0,
        grade: '',
        remarks: ''
      }));
      setGrades(initialGrades);
    }
  }, [selectedAssignment, selectedTemplate]);

  // Filter templates for this subject
  const subjectTemplates = templates.filter(t => 
    selectedSubject?.gradeTemplateId 
      ? t.id === selectedSubject.gradeTemplateId
      : t.assignedSubjects.includes(selectedSubject?.subjectName || '')
  );

  const handleScoreChange = (studentIndex: number, columnId: string, value: string) => {
    const newGrades = [...grades];
    newGrades[studentIndex].scores[columnId] = parseFloat(value) || 0;
    
    // Calculate total and percentage
    const total = Object.values(newGrades[studentIndex].scores)
      .reduce((sum, score) => sum + (Number(score) || 0), 0);
    
    newGrades[studentIndex].totalScore = total;
    newGrades[studentIndex].percentage = selectedTemplate 
      ? (total / selectedTemplate.gradingScale.maxScore) * 100
      : 0;
    
    // Assign letter grade
    newGrades[studentIndex].grade = calculateLetterGrade(newGrades[studentIndex].percentage);
    
    setGrades(newGrades);
  };

  const calculateLetterGrade = (percentage: number): string => {
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B';
    if (percentage >= 60) return 'C';
    if (percentage >= 50) return 'D';
    return 'F';
  };

  // Optimistic draft save mutation
  const saveDraftMutation = useOptimisticMutation({
    mutationFn: async (submission: any) => {
      const id = await saveDraft(submission);
      return { id, submission };
    },
    onMutate: () => {
      // Show immediate feedback
      toast.loading('Saving draft...');
    },
    onSuccess: (result) => {
      setSubmissionId(result.id);
      toast.dismiss();
      toast.success('Draft saved successfully! ✅');
    },
    onError: (error) => {
      toast.dismiss();
      toast.error('Failed to save draft. Please try again.');
      console.error('Save draft error:', error);
    },
    showToasts: false, // We're handling toasts manually for better control
  });

  const handleSaveDraft = async () => {
    if (!selectedAssignment || !selectedSubject || !selectedTemplate) return;

    const stats = TeacherService.calculateGradeStats(grades);

    const submission = {
      teacherId,
      teacherName,
      adminId,
      schoolId,
      classId: selectedAssignment.classId,
      className: selectedAssignment.className,
      grade: selectedAssignment.grade,
      subject: selectedSubject.subjectName,
      section: selectedAssignment.section,
      templateId: selectedTemplate.id,
      templateName: selectedTemplate.name,
      format: selectedTemplate.format,
      academicYear: new Date().getFullYear().toString(),
      term: 'Fall',
      examType,
      grades,
      stats,
      status: 'draft' as const,
      version: 1
    };

    await saveDraftMutation.mutate(submission);
  };

  // Optimistic submit mutation
  const submitMutation = useOptimisticMutation({
    mutationFn: async (id: string) => {
      await submitToAdmin(id);
      return id;
    },
    onSuccess: () => {
      toast.success('Grades submitted to admin for review! ✅');
      // Give user a moment to see the success before navigating
      setTimeout(() => setActiveView('subject-selection'), 1000);
    },
    successMessage: 'Grades submitted successfully!',
    errorMessage: 'Failed to submit grades. Please try again.',
  });

  const handleSubmit = async () => {
    if (!submissionId) {
      await handleSaveDraft();
    }
    
    if (submissionId) {
      await submitMutation.mutate(submissionId);
    }
  };

  if (!selectedAssignment || !selectedSubject) {
    return (
      <div className="p-8">
        <div className="text-center py-12">
          <div className="text-6xl mb-4">⚠️</div>
          <h3 className="text-2xl font-bold text-white mb-2">No Class or Subject Selected</h3>
          <button
            onClick={() => setActiveView('class-selection')}
            className="mt-6 px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-xl text-white transition-all duration-300"
          >
            ← Back to Classes
          </button>
        </div>
      </div>
    );
  }

  if (templatesLoading) {
    return (
      <div className="p-8">
        <LoadingSkeleton variant="rectangular" height={400} />
      </div>
    );
  }

  if (!selectedTemplate && subjectTemplates.length === 0) {
    return (
      <div className="p-8">
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📋</div>
          <h3 className="text-2xl font-bold text-white mb-2">No Templates Available</h3>
          <p className="text-white/60 mb-6">Your administrator hasn't assigned any grade templates yet.</p>
          <button
            onClick={() => setActiveView('subject-selection')}
            className="px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-xl text-white transition-all duration-300"
          >
            ← Back to Subjects
          </button>
        </div>
      </div>
    );
  }

  if (!selectedTemplate) {
    return (
      <div className="p-8">
        <h2 className="text-3xl font-bold text-white mb-2">Select Grade Template</h2>
        <p className="text-white/60 mb-8">
          {selectedAssignment.className} - {selectedSubject.subjectName}
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjectTemplates.map((template, index) => (
            <GlassCard
              key={template.id}
              hover
              onClick={() => {
                setSelectedTemplate(template);
                setViewMode(template.format);
              }}
              gradient={[
                colorPalette.primary.gradient,
                colorPalette.secondary.gradient,
                colorPalette.success.gradient
              ][index % 3]}
            >
              <div className="p-6">
                <div className="text-4xl mb-4">📊</div>
                <h3 className="text-xl font-bold text-white mb-2">{template.name}</h3>
                <p className="text-white/70 text-sm mb-4">{template.description}</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-white/80 text-sm">
                    <span>Format:</span>
                    <span className="px-2 py-1 bg-white/20 rounded-full">{template.format}</span>
                  </div>
                  <div className="flex items-center gap-2 text-white/80 text-sm">
                    <span>Max Score:</span>
                    <span className="px-2 py-1 bg-white/20 rounded-full">{template.gradingScale.maxScore}</span>
                  </div>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
        
        <button
          onClick={() => setActiveView('subject-selection')}
          className="mt-8 px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-xl text-white transition-all duration-300"
        >
          ← Back to Subjects
        </button>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Grade Entry</h2>
          <p className="text-white/60">
            {selectedAssignment.className} - {selectedSubject.subjectName}
          </p>
        </div>
        <button
          onClick={() => setSelectedTemplate(null)}
          className="px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-lg text-white transition-all duration-300"
        >
          Change Template
        </button>
      </div>

      {/* Template Info */}
      <GlassCard>
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-bold text-white">{selectedTemplate.name}</h3>
              <p className="text-white/70 text-sm">{selectedTemplate.description}</p>
            </div>
            <StatusBadge status="draft" />
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-white/60">Format:</span>
              <span className="ml-2 text-white font-medium">{selectedTemplate.format}</span>
            </div>
            <div>
              <span className="text-white/60">Max Score:</span>
              <span className="ml-2 text-white font-medium">{selectedTemplate.gradingScale.maxScore}</span>
            </div>
            <div>
              <span className="text-white/60">Students:</span>
              <span className="ml-2 text-white font-medium">{grades.length}</span>
            </div>
            <div>
              <span className="text-white/60">Exam Type:</span>
              <select
                value={examType}
                onChange={(e) => setExamType(e.target.value)}
                className="ml-2 px-2 py-1 bg-white/10 border border-white/20 rounded text-white text-sm"
              >
                <option value="Midterm">Midterm</option>
                <option value="Final">Final</option>
                <option value="Quiz">Quiz</option>
                <option value="Test">Test</option>
              </select>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Grade Entry Table */}
      <GlassCard>
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-white">
              <thead>
                <tr className="border-b border-white/20">
                  <th className="px-4 py-3 text-left">Roll No.</th>
                  <th className="px-4 py-3 text-left">Student Name</th>
                  {selectedTemplate.columns.map(col => (
                    <th key={col.id} className="px-4 py-3 text-left">{col.label}</th>
                  ))}
                  <th className="px-4 py-3 text-left">Total</th>
                  <th className="px-4 py-3 text-left">%</th>
                  <th className="px-4 py-3 text-left">Grade</th>
                </tr>
              </thead>
              <tbody>
                {grades.map((studentGrade, index) => (
                  <tr key={studentGrade.studentId} className="border-b border-white/10">
                    <td className="px-4 py-3">{studentGrade.rollNumber}</td>
                    <td className="px-4 py-3 font-medium">{studentGrade.studentName}</td>
                    {selectedTemplate.columns.map(col => (
                      <td key={col.id} className="px-4 py-3">
                        <input
                          type="number"
                          min="0"
                          max={col.validation?.max || 100}
                          value={studentGrade.scores[col.id] || ''}
                          onChange={(e) => handleScoreChange(index, col.id, e.target.value)}
                          className="w-20 px-2 py-1 bg-white/10 border border-white/20 rounded text-white text-center"
                          placeholder="0"
                        />
                      </td>
                    ))}
                    <td className="px-4 py-3 font-bold">{studentGrade.totalScore.toFixed(1)}</td>
                    <td className="px-4 py-3">{studentGrade.percentage.toFixed(1)}%</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        studentGrade.percentage >= 70 ? 'bg-green-500/20 text-green-300' :
                        studentGrade.percentage >= 50 ? 'bg-yellow-500/20 text-yellow-300' :
                        'bg-red-500/20 text-red-300'
                      }`}>
                        {studentGrade.grade || '-'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </GlassCard>

      {/* Statistics */}
      <GlassCard>
        <div className="p-6">
          <h3 className="text-lg font-bold text-white mb-4">Statistics</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {(() => {
              const stats = TeacherService.calculateGradeStats(grades);
              return (
                <>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white">{stats.averageScore.toFixed(1)}</div>
                    <div className="text-sm text-white/60">Average</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white">{stats.highestScore}</div>
                    <div className="text-sm text-white/60">Highest</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white">{stats.lowestScore}</div>
                    <div className="text-sm text-white/60">Lowest</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white">{stats.submitted}</div>
                    <div className="text-sm text-white/60">Graded</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white">{stats.passPercentage.toFixed(0)}%</div>
                    <div className="text-sm text-white/60">Pass Rate</div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      </GlassCard>

      {/* Actions */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleSaveDraft}
          disabled={saving}
          className="px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-xl text-white transition-all duration-300 disabled:opacity-50"
        >
          {saving ? 'Saving...' : '💾 Save Draft'}
        </button>
        <button
          onClick={handleSubmit}
          disabled={submitting || grades.every(g => g.totalScore === 0)}
          style={{ background: colorPalette.success.gradient }}
          className="px-6 py-3 rounded-xl text-white font-medium transition-all duration-300 hover:scale-105 disabled:opacity-50"
        >
          {submitting ? 'Submitting...' : '📤 Submit to Admin'}
        </button>
        <button
          onClick={() => setActiveView('subject-selection')}
          className="px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-xl text-white transition-all duration-300"
        >
          ← Back to Subjects
        </button>
      </div>
    </div>
  );
};
