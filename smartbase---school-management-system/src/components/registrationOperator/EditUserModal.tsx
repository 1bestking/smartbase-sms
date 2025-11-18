import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usePermissions } from '../../hooks/usePermissions';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { auditLogService } from '../../services/auditLog.service';
import { User } from '../../types';

interface EditUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  userToEdit: User | null;
}

export const EditUserModal: React.FC<EditUserModalProps> = ({ 
  isOpen, 
  onClose, 
  onSuccess, 
  userToEdit 
}) => {
  const { user } = useAuth();
  const { canManageUsers } = usePermissions();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    if (userToEdit) {
      setFormData({
        firstName: userToEdit.firstName || '',
        lastName: userToEdit.lastName || '',
        email: userToEdit.email || '',
        phoneNumber: userToEdit.phoneNumber || '',
        // Student
        grade: userToEdit.grade || '',
        section: userToEdit.section || '',
        rollNumber: userToEdit.rollNumber || '',
        dateOfBirth: userToEdit.dateOfBirth || '',
        // Teacher
        subjects: Array.isArray(userToEdit.subjects) ? userToEdit.subjects.join(', ') : '',
        gradesAssigned: Array.isArray(userToEdit.gradesAssigned) ? userToEdit.gradesAssigned.join(', ') : '',
        degree: userToEdit.degree || '',
        experience: userToEdit.experience || '',
        // Parent
        occupation: userToEdit.occupation || '',
        workplace: userToEdit.workplace || '',
        childrenIds: Array.isArray(userToEdit.childrenIds) ? userToEdit.childrenIds.join(', ') : '',
        // Staff
        jobTitle: userToEdit.jobTitle || '',
        credentials: Array.isArray(userToEdit.credentials) 
          ? userToEdit.credentials.join('\n') 
          : userToEdit.credentials || '',
      });
    }
  }, [userToEdit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!canManageUsers()) {
      setError('You do not have permission to edit users');
      return;
    }

    if (!userToEdit) {
      setError('No user selected');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const updates: any = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
      };

      // Add role-specific fields
      if (userToEdit.role === 'student') {
        updates.grade = formData.grade ? parseInt(formData.grade) : null;
        updates.section = formData.section;
        updates.rollNumber = formData.rollNumber;
        updates.dateOfBirth = formData.dateOfBirth;
      } else if (userToEdit.role === 'teacher') {
        updates.subjects = formData.subjects?.split(',').map((s: string) => s.trim()).filter(Boolean);
        updates.gradesAssigned = formData.gradesAssigned?.split(',').map((g: string) => parseInt(g.trim())).filter((n: number) => !isNaN(n));
        updates.degree = formData.degree;
        updates.experience = formData.experience ? parseInt(formData.experience) : null;
      } else if (userToEdit.role === 'parent') {
        updates.occupation = formData.occupation;
        updates.workplace = formData.workplace;
        updates.childrenIds = formData.childrenIds?.split(',').map((s: string) => s.trim()).filter(Boolean);
      } else if (userToEdit.role === 'staff') {
        updates.jobTitle = formData.jobTitle;
        updates.credentials = formData.credentials?.split('\n').filter(Boolean);
      }

      // Update in Firestore
      const userRef = doc(db, 'users', userToEdit.id);
      await updateDoc(userRef, updates);

      // Log the update
      await auditLogService.logUserUpdate(user!, {
        role: userToEdit.role,
        id: userToEdit.id,
        firstName: formData.firstName,
        lastName: formData.lastName,
      }, updates);

      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Error updating user:', err);
      setError(err.message || 'Failed to update user');
      
      // Log failed attempt
      try {
        await auditLogService.logActivity(
          user!,
          'update_user',
          userToEdit.role,
          userToEdit.id,
          `${formData.firstName} ${formData.lastName}`,
          {
            result: 'failure',
            errorMessage: err.message,
          }
        );
      } catch (logErr) {
        console.error('Error logging failed update:', logErr);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setError(null);
    onClose();
  };

  if (!isOpen || !userToEdit) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
          <h2 className="text-xl font-bold">Edit User</h2>
          <button
            onClick={handleClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          {/* Role Display (Read-only) */}
          <div>
            <label className="block text-sm font-medium mb-2">User Role</label>
            <div className="w-full px-3 py-2 bg-gray-100 border rounded-lg capitalize">
              {userToEdit.role}
            </div>
            <p className="text-xs text-gray-500 mt-1">Role cannot be changed</p>
          </div>

          {/* Basic Information */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">First Name *</label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Last Name *</label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Email *</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Phone Number</label>
            <input
              type="tel"
              value={formData.phoneNumber}
              onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Student Specific Fields */}
          {userToEdit.role === 'student' && (
            <>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Grade</label>
                  <input
                    type="number"
                    value={formData.grade}
                    onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="1"
                    max="12"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Section</label>
                  <input
                    type="text"
                    value={formData.section}
                    onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Roll Number</label>
                  <input
                    type="text"
                    value={formData.rollNumber}
                    onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Date of Birth</label>
                <input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </>
          )}

          {/* Teacher Specific Fields */}
          {userToEdit.role === 'teacher' && (
            <>
              <div>
                <label className="block text-sm font-medium mb-2">Subjects (comma-separated)</label>
                <input
                  type="text"
                  value={formData.subjects}
                  onChange={(e) => setFormData({ ...formData, subjects: e.target.value })}
                  placeholder="e.g., Mathematics, Physics, Chemistry"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Assigned Grades (comma-separated)</label>
                <input
                  type="text"
                  value={formData.gradesAssigned}
                  onChange={(e) => setFormData({ ...formData, gradesAssigned: e.target.value })}
                  placeholder="e.g., 9, 10, 11"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Degree</label>
                  <input
                    type="text"
                    value={formData.degree}
                    onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Experience (years)</label>
                  <input
                    type="number"
                    value={formData.experience}
                    onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="0"
                  />
                </div>
              </div>
            </>
          )}

          {/* Parent Specific Fields */}
          {userToEdit.role === 'parent' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Occupation</label>
                  <input
                    type="text"
                    value={formData.occupation}
                    onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Workplace</label>
                  <input
                    type="text"
                    value={formData.workplace}
                    onChange={(e) => setFormData({ ...formData, workplace: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Children IDs (comma-separated)</label>
                <input
                  type="text"
                  value={formData.childrenIds}
                  onChange={(e) => setFormData({ ...formData, childrenIds: e.target.value })}
                  placeholder="Student IDs of children"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </>
          )}

          {/* Staff Specific Fields */}
          {userToEdit.role === 'staff' && (
            <>
              <div>
                <label className="block text-sm font-medium mb-2">Job Title</label>
                <input
                  type="text"
                  value={formData.jobTitle}
                  onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Credentials (one per line)</label>
                <textarea
                  value={formData.credentials}
                  onChange={(e) => setFormData({ ...formData, credentials: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Certifications, qualifications, etc."
                />
              </div>
            </>
          )}

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Updating...' : 'Update User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditUserModal;
