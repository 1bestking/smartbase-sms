import React, { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useAssignments } from '../../hooks/useAssignments';
import { useToast } from '../ui/Toast';

interface AssignmentFormData {
  title: string;
  description: string;
  subject: string;
  grade: number;
  dueDate: string;
  totalPoints?: number;
  attachments?: string[];
}

export const TeacherAssignments: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [selectedGrade, setSelectedGrade] = useState<number | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<AssignmentFormData>({
    title: '',
    description: '',
    subject: '',
    grade: 0,
    dueDate: '',
    totalPoints: 100,
    attachments: [],
  });

  // Get teacher's assigned subjects and grades from user profile
  const assignedSubjects = useMemo(() => {
    if (user?.role === 'teacher' && user.subjects) {
      return user.subjects;
    }
    return [];
  }, [user]);

  const assignedGrades = useMemo(() => {
    if (user?.role === 'teacher' && user.gradesAssigned) {
      return user.gradesAssigned;
    }
    return [];
  }, [user]);

  // Fetch assignments filtered by teacher's assigned subjects/grades
  const { 
    assignments, 
    loading, 
    createAssignment, 
    updateAssignment, 
    deleteAssignment 
  } = useAssignments({
    schoolId: user?.schoolId || '',
    teacherId: user?.uid || '',
    subject: selectedSubject || undefined,
    grade: selectedGrade || undefined,
  });

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation: ensure subject and grade are in teacher's assigned list
    if (!assignedSubjects.includes(formData.subject)) {
      toast.error('You can only create assignments for your assigned subjects');
      return;
    }

    if (!assignedGrades.includes(formData.grade)) {
      toast.error('You can only create assignments for your assigned grades');
      return;
    }

    try {
      await createAssignment({
        ...formData,
        teacherId: user?.uid || '',
        teacherName: `${user?.firstName} ${user?.lastName}`,
        schoolId: user?.schoolId || '',
        status: 'pending',
      });

      // Reset form
      setFormData({
        title: '',
        description: '',
        subject: '',
        grade: 0,
        dueDate: '',
        totalPoints: 100,
        attachments: [],
      });
      setShowCreateModal(false);
    } catch (error) {
      console.error('Error creating assignment:', error);
    }
  };

  const handleUpdateAssignment = async (assignmentId: string) => {
    // Validation: ensure updated subject and grade are in teacher's assigned list
    if (!assignedSubjects.includes(formData.subject)) {
      toast.error('You can only update assignments for your assigned subjects');
      return;
    }

    if (!assignedGrades.includes(formData.grade)) {
      toast.error('You can only update assignments for your assigned grades');
      return;
    }

    try {
      await updateAssignment(assignmentId, formData);
      setEditingAssignment(null);
      setFormData({
        title: '',
        description: '',
        subject: '',
        grade: 0,
        dueDate: '',
        totalPoints: 100,
        attachments: [],
      });
    } catch (error) {
      console.error('Error updating assignment:', error);
    }
  };

  const handleDeleteAssignment = async (assignmentId: string) => {
    if (window.confirm('Are you sure you want to delete this assignment?')) {
      try {
        await deleteAssignment(assignmentId);
      } catch (error) {
        console.error('Error deleting assignment:', error);
      }
    }
  };

  const handleEditClick = (assignment: any) => {
    setFormData({
      title: assignment.title,
      description: assignment.description,
      subject: assignment.subject,
      grade: assignment.grade,
      dueDate: assignment.dueDate,
      totalPoints: assignment.totalPoints,
      attachments: assignment.attachments || [],
    });
    setEditingAssignment(assignment.id);
    setShowCreateModal(true);
  };

  // Check if teacher has any assigned subjects/grades
  if (assignedSubjects.length === 0 || assignedGrades.length === 0) {
    return (
      <div className="p-6">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800">
            You do not have any assigned subjects or grades. Please contact your administrator.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">My Assignments</h2>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Create Assignment
        </button>
      </div>

      {/* Filter Section */}
      <div className="bg-white rounded-lg shadow p-4 flex gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium mb-2">Filter by Subject</label>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg"
          >
            <option value="">All Subjects</option>
            {assignedSubjects.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium mb-2">Filter by Grade</label>
          <select
            value={selectedGrade || ''}
            onChange={(e) => setSelectedGrade(e.target.value ? Number(e.target.value) : null)}
            className="w-full px-3 py-2 border rounded-lg"
          >
            <option value="">All Grades</option>
            {assignedGrades.map((grade) => (
              <option key={grade} value={grade}>
                Grade {grade}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Assignments List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-8">Loading assignments...</div>
        ) : assignments.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No assignments found. Create your first assignment!
          </div>
        ) : (
          assignments.map((assignment) => (
            <div key={assignment.id} className="bg-white rounded-lg shadow p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold">{assignment.title}</h3>
                  <p className="text-gray-600 mt-1">{assignment.description}</p>
                  <div className="mt-2 flex gap-4 text-sm text-gray-500">
                    <span>Subject: {assignment.subject}</span>
                    <span>Grade: {assignment.grade}</span>
                    <span>Due: {new Date(assignment.dueDate).toLocaleDateString()}</span>
                    <span>Points: {assignment.totalPoints}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditClick(assignment)}
                    className="px-3 py-1 text-blue-600 hover:bg-blue-50 rounded"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteAssignment(assignment.id)}
                    className="px-3 py-1 text-red-600 hover:bg-red-50 rounded"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create/Edit Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h3 className="text-xl font-bold mb-4">
              {editingAssignment ? 'Edit Assignment' : 'Create New Assignment'}
            </h3>
            <form onSubmit={editingAssignment ? (e) => { e.preventDefault(); handleUpdateAssignment(editingAssignment); } : handleCreateAssignment}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Title *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Description *</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    rows={4}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Subject *</label>
                    <select
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                      required
                    >
                      <option value="">Select Subject</option>
                      {assignedSubjects.map((subject) => (
                        <option key={subject} value={subject}>
                          {subject}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Grade *</label>
                    <select
                      value={formData.grade || ''}
                      onChange={(e) => setFormData({ ...formData, grade: Number(e.target.value) })}
                      className="w-full px-3 py-2 border rounded-lg"
                      required
                    >
                      <option value="">Select Grade</option>
                      {assignedGrades.map((grade) => (
                        <option key={grade} value={grade}>
                          Grade {grade}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Due Date *</label>
                    <input
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Total Points</label>
                    <input
                      type="number"
                      value={formData.totalPoints || ''}
                      onChange={(e) => setFormData({ ...formData, totalPoints: Number(e.target.value) })}
                      className="w-full px-3 py-2 border rounded-lg"
                      min="0"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingAssignment(null);
                    setFormData({
                      title: '',
                      description: '',
                      subject: '',
                      grade: 0,
                      dueDate: '',
                      totalPoints: 100,
                      attachments: [],
                    });
                  }}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  {editingAssignment ? 'Update' : 'Create'} Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherAssignments;
