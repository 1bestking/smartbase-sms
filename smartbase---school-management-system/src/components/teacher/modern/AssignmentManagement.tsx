import React, { useState, useEffect } from 'react';
import { GlassCard } from '../../ui/3d/GlassCard';
import { StatusBadge } from '../../ui/3d/StatusBadge';
import { useDashboardContext } from '../../../context/TeacherDashboardContext';
import { useAssignmentOperations } from '../../../hooks/teacher/useTeacherData';
import { TeacherService } from '../../../services/teacher/teacherService';
import type { Assignment, AssignmentSubmission } from '../../../types/teacher';
import { colorPalette } from '../../../utils/teacher/designSystem';

interface AssignmentManagementProps {
  teacherId: string;
  teacherName: string;
  schoolId: string;
  adminId: string;
}

type ViewMode = 'list' | 'create' | 'view' | 'grade';

export const AssignmentManagement: React.FC<AssignmentManagementProps> = ({
  teacherId,
  teacherName,
  schoolId,
  adminId
}) => {
  const { selectedAssignment, selectedSubject, setActiveView } = useDashboardContext();
  const { createAssignment, updateAssignment, deleteAssignment, loading } = useAssignmentOperations();

  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selectedAssignmentData, setSelectedAssignmentData] = useState<Assignment | null>(null);

  // Form state for creating/editing assignments
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'homework' as 'homework' | 'project' | 'quiz' | 'exam',
    dueDate: '',
    maxScore: 100,
    instructions: '',
    attachments: [] as string[]
  });

  // Load assignments for selected class/subject
  useEffect(() => {
    if (selectedAssignment && selectedSubject) {
      loadAssignments();
    }
  }, [selectedAssignment, selectedSubject]);

  const loadAssignments = async () => {
    if (!selectedAssignment || !selectedSubject) return;
    
    try {
      const data = await TeacherService.getAssignments(
        teacherId,
        selectedAssignment.classId,
        selectedSubject.subjectId
      );
      setAssignments(data);
    } catch (error) {
      console.error('Error loading assignments:', error);
    }
  };

  const handleCreateAssignment = async () => {
    if (!selectedAssignment || !selectedSubject) return;

    const newAssignment: Partial<Assignment> = {
      ...formData,
      teacherId,
      teacherName,
      schoolId,
      classId: selectedAssignment.classId,
      className: selectedAssignment.className,
      grade: selectedAssignment.grade,
      subject: selectedSubject.subjectName,
      subjectId: selectedSubject.subjectId,
      status: 'active',
      createdAt: new Date().toISOString(),
      students: selectedAssignment.students.map(s => ({
        studentId: s.studentId,
        studentName: s.studentName,
        rollNumber: s.rollNumber,
        status: 'pending',
        submittedAt: null,
        score: null,
        feedback: ''
      }))
    };

    try {
      await createAssignment(newAssignment);
      alert('✅ Assignment created successfully!');
      setViewMode('list');
      resetForm();
      loadAssignments();
    } catch (error) {
      alert('❌ Failed to create assignment');
    }
  };

  const handleDeleteAssignment = async (assignmentId: string) => {
    if (!confirm('Are you sure you want to delete this assignment?')) return;

    try {
      await deleteAssignment(assignmentId);
      alert('✅ Assignment deleted successfully!');
      loadAssignments();
    } catch (error) {
      alert('❌ Failed to delete assignment');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      type: 'homework',
      dueDate: '',
      maxScore: 100,
      instructions: '',
      attachments: []
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'closed': return 'bg-gray-500';
      case 'draft': return 'bg-yellow-500';
      default: return 'bg-blue-500';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'homework': return '📝';
      case 'project': return '🎨';
      case 'quiz': return '📋';
      case 'exam': return '📊';
      default: return '📄';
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

  // List View
  if (viewMode === 'list') {
    return (
      <div className="p-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">Assignments</h2>
            <p className="text-white/60">
              {selectedAssignment.className} - {selectedSubject.subjectName}
            </p>
          </div>
          <button
            onClick={() => setViewMode('create')}
            style={{ background: colorPalette.primary.gradient }}
            className="px-6 py-3 rounded-xl text-white font-medium transition-all duration-300 hover:scale-105"
          >
            + Create Assignment
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <GlassCard gradient={colorPalette.primary.gradient}>
            <div className="p-6 text-center">
              <div className="text-4xl font-bold text-white mb-1">{assignments.length}</div>
              <div className="text-sm text-white/80">Total</div>
            </div>
          </GlassCard>
          <GlassCard gradient={colorPalette.success.gradient}>
            <div className="p-6 text-center">
              <div className="text-4xl font-bold text-white mb-1">
                {assignments.filter(a => a.status === 'active').length}
              </div>
              <div className="text-sm text-white/80">Active</div>
            </div>
          </GlassCard>
          <GlassCard gradient={colorPalette.warning.gradient}>
            <div className="p-6 text-center">
              <div className="text-4xl font-bold text-white mb-1">
                {assignments.filter(a => new Date(a.dueDate) < new Date()).length}
              </div>
              <div className="text-sm text-white/80">Overdue</div>
            </div>
          </GlassCard>
          <GlassCard gradient={colorPalette.info.gradient}>
            <div className="p-6 text-center">
              <div className="text-4xl font-bold text-white mb-1">
                {assignments.filter(a => a.status === 'closed').length}
              </div>
              <div className="text-sm text-white/80">Closed</div>
            </div>
          </GlassCard>
        </div>

        {/* Assignments List */}
        <div className="space-y-4">
          {assignments.length === 0 ? (
            <GlassCard>
              <div className="p-12 text-center">
                <div className="text-6xl mb-4">📚</div>
                <h3 className="text-xl font-bold text-white mb-2">No Assignments Yet</h3>
                <p className="text-white/60 mb-6">Create your first assignment to get started</p>
                <button
                  onClick={() => setViewMode('create')}
                  className="px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-xl text-white transition-all duration-300"
                >
                  + Create Assignment
                </button>
              </div>
            </GlassCard>
          ) : (
            assignments.map((assignment) => {
              const submittedCount = assignment.students?.filter(s => s.status === 'submitted').length || 0;
              const totalStudents = assignment.students?.length || 0;
              const submissionRate = totalStudents > 0 ? (submittedCount / totalStudents) * 100 : 0;

              return (
                <GlassCard key={assignment.id} hover>
                  <div className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-3xl">{getTypeIcon(assignment.type)}</span>
                          <div>
                            <h3 className="text-xl font-bold text-white">{assignment.title}</h3>
                            <p className="text-white/60 text-sm">{assignment.description}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                          <div>
                            <div className="text-white/60 text-xs mb-1">Due Date</div>
                            <div className="text-white text-sm">
                              {new Date(assignment.dueDate).toLocaleDateString()}
                            </div>
                          </div>
                          <div>
                            <div className="text-white/60 text-xs mb-1">Max Score</div>
                            <div className="text-white text-sm">{assignment.maxScore} points</div>
                          </div>
                          <div>
                            <div className="text-white/60 text-xs mb-1">Submissions</div>
                            <div className="text-white text-sm">
                              {submittedCount}/{totalStudents} ({submissionRate.toFixed(0)}%)
                            </div>
                          </div>
                          <div>
                            <div className="text-white/60 text-xs mb-1">Status</div>
                            <span className={`inline-block px-2 py-1 rounded text-xs text-white ${getStatusColor(assignment.status)}`}>
                              {assignment.status}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => {
                            setSelectedAssignmentData(assignment);
                            setViewMode('view');
                          }}
                          className="px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/40 rounded-lg text-blue-200 transition-all duration-300"
                        >
                          View
                        </button>
                        <button
                          onClick={() => {
                            setSelectedAssignmentData(assignment);
                            setViewMode('grade');
                          }}
                          className="px-4 py-2 bg-green-500/20 hover:bg-green-500/30 border border-green-500/40 rounded-lg text-green-200 transition-all duration-300"
                        >
                          Grade
                        </button>
                        <button
                          onClick={() => handleDeleteAssignment(assignment.id!)}
                          className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 rounded-lg text-red-200 transition-all duration-300"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </GlassCard>
              );
            })
          )}
        </div>

        {/* Back Button */}
        <button
          onClick={() => setActiveView('subject-selection')}
          className="px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-xl text-white transition-all duration-300"
        >
          ← Back to Subjects
        </button>
      </div>
    );
  }

  // Create View
  if (viewMode === 'create') {
    return (
      <div className="p-8 space-y-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold text-white">Create Assignment</h2>
          <button
            onClick={() => setViewMode('list')}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-lg text-white transition-all duration-300"
          >
            ← Back
          </button>
        </div>

        <GlassCard>
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-white/80 text-sm mb-2 block">Assignment Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Enter assignment title"
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40"
                />
              </div>

              <div>
                <label className="text-white/80 text-sm mb-2 block">Type *</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white"
                >
                  <option value="homework">📝 Homework</option>
                  <option value="project">🎨 Project</option>
                  <option value="quiz">📋 Quiz</option>
                  <option value="exam">📊 Exam</option>
                </select>
              </div>

              <div>
                <label className="text-white/80 text-sm mb-2 block">Due Date *</label>
                <input
                  type="datetime-local"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white"
                />
              </div>

              <div>
                <label className="text-white/80 text-sm mb-2 block">Max Score *</label>
                <input
                  type="number"
                  value={formData.maxScore}
                  onChange={(e) => setFormData({ ...formData, maxScore: parseInt(e.target.value) })}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-white/80 text-sm mb-2 block">Description *</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief description of the assignment"
                rows={3}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40"
              />
            </div>

            <div>
              <label className="text-white/80 text-sm mb-2 block">Instructions</label>
              <textarea
                value={formData.instructions}
                onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                placeholder="Detailed instructions for students"
                rows={6}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40"
              />
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleCreateAssignment}
                disabled={!formData.title || !formData.description || !formData.dueDate || loading}
                style={{ background: colorPalette.success.gradient }}
                className="px-6 py-3 rounded-xl text-white font-medium transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating...' : '✓ Create Assignment'}
              </button>
              <button
                onClick={() => {
                  setViewMode('list');
                  resetForm();
                }}
                className="px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-xl text-white transition-all duration-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </GlassCard>
      </div>
    );
  }

  // View/Grade modes would go here
  return null;
};
