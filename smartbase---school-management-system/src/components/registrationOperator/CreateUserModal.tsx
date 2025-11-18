import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usePermissions } from '../../hooks/usePermissions';
import api from '../../services/api';
import { auditLogService } from '../../services/auditLog.service';
import { UserRole } from '../../types';

interface CreateUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface UserFormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phoneNumber: string;
  role: UserRole;
  // Student specific
  grade?: number;
  section?: string;
  rollNumber?: string;
  dateOfBirth?: string;
  // Teacher specific
  subjects?: string;
  gradesAssigned?: string;
  degree?: string;
  experience?: number;
  // Parent specific
  occupation?: string;
  workplace?: string;
  childrenIds?: string;
  // Staff specific
  jobTitle?: string;
  credentials?: string;
}

export const CreateUserModal: React.FC<CreateUserModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { user } = useAuth();
  const { canCreateUsers } = usePermissions();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<UserFormData>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phoneNumber: '',
    role: 'student',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!canCreateUsers()) {
      setError('You do not have permission to create users');
      return;
    }

    if (!user?.schoolId) {
      setError('School ID not found');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Prepare payload
      const payload: any = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        phoneNumber: formData.phoneNumber,
        role: formData.role,
        schoolId: user.schoolId,
        createdBy: user.uid,
        createdAt: new Date().toISOString(),
      };

      // Add role-specific fields
      if (formData.role === 'student') {
        payload.grade = formData.grade;
        payload.section = formData.section;
        payload.rollNumber = formData.rollNumber;
        payload.dateOfBirth = formData.dateOfBirth;
      } else if (formData.role === 'teacher') {
        console.log('\n=== TEACHER DATA PROCESSING ===');
        console.log('Raw subjects input:', formData.subjects);
        console.log('Raw grades input:', formData.gradesAssigned);
        
        const subjectsArray = formData.subjects?.split(',').map(s => s.trim()).filter(Boolean);
        const gradesArray = formData.gradesAssigned?.split(',').map(g => parseInt(g.trim())).filter(n => !isNaN(n));
        
        console.log('Processed subjects array:', subjectsArray);
        console.log('Processed grades array:', gradesArray);
        
        payload.subjects = subjectsArray || [];
        payload.gradesAssigned = gradesArray || [];
        payload.degree = formData.degree;
        payload.experience = formData.experience;
        
        console.log('Final payload.subjects:', payload.subjects);
        console.log('Final payload.gradesAssigned:', payload.gradesAssigned);
        console.log('================================\n');
      } else if (formData.role === 'parent') {
        payload.occupation = formData.occupation;
        payload.workplace = formData.workplace;
        payload.childrenIds = formData.childrenIds?.split(',').map(s => s.trim()).filter(Boolean);
      } else if (formData.role === 'staff') {
        payload.jobTitle = formData.jobTitle;
        payload.credentials = formData.credentials;
      }

      // Debug: Log the payload being sent
      console.log('=== CREATE USER PAYLOAD ===');
      console.log('Role:', formData.role);
      console.log('Subjects (raw):', formData.subjects);
      console.log('Grades (raw):', formData.gradesAssigned);
      console.log('Full payload:', payload);
      console.log('========================');

      // Call API to create user
      const response = await api.createUser(payload);

      if (response.success) {
        // Log the creation
        await auditLogService.logUserCreation(user, {
          role: formData.role,
          id: response.data.uid,
          firstName: formData.firstName,
          lastName: formData.lastName,
        });

        onSuccess();
        resetForm();
        onClose();
      } else {
        throw new Error(response.message || 'Failed to create user');
      }
    } catch (err: any) {
      console.error('Error creating user:', err);
      setError(err.message || 'Failed to create user');
      
      // Log failed attempt
      try {
        await auditLogService.logActivity(
          user,
          'create_user',
          formData.role,
          'unknown',
          `${formData.firstName} ${formData.lastName}`,
          {
            result: 'failure',
            errorMessage: err.message,
          }
        );
      } catch (logErr) {
        console.error('Error logging failed creation:', logErr);
      }
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      phoneNumber: '',
      role: 'student',
    });
    setError(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
          <h2 className="text-xl font-bold">Create New User</h2>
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

          {/* Role Selection */}
          <div>
            <label className="block text-sm font-medium mb-2">User Role *</label>
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
              <option value="parent">Parent</option>
              <option value="staff">Staff</option>
            </select>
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
            <label className="block text-sm font-medium mb-2">Password *</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              minLength={6}
              required
            />
            <p className="text-xs text-gray-500 mt-1">Minimum 6 characters</p>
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
          {formData.role === 'student' && (
            <>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Grade</label>
                  <input
                    type="number"
                    value={formData.grade || ''}
                    onChange={(e) => setFormData({ ...formData, grade: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="1"
                    max="12"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Section</label>
                  <input
                    type="text"
                    value={formData.section || ''}
                    onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Roll Number</label>
                  <input
                    type="text"
                    value={formData.rollNumber || ''}
                    onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Date of Birth</label>
                <input
                  type="date"
                  value={formData.dateOfBirth || ''}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </>
          )}

          {/* Teacher Specific Fields */}
          {formData.role === 'teacher' && (
            <>
              <div>
                <label className="block text-sm font-medium mb-2">Subjects (comma-separated)</label>
                <input
                  type="text"
                  value={formData.subjects || ''}
                  onChange={(e) => setFormData({ ...formData, subjects: e.target.value })}
                  placeholder="e.g., Mathematics, Physics, Chemistry"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Assigned Grades (comma-separated)</label>
                <input
                  type="text"
                  value={formData.gradesAssigned || ''}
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
                    value={formData.degree || ''}
                    onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Experience (years)</label>
                  <input
                    type="number"
                    value={formData.experience || ''}
                    onChange={(e) => setFormData({ ...formData, experience: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="0"
                  />
                </div>
              </div>
            </>
          )}

          {/* Parent Specific Fields */}
          {formData.role === 'parent' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Occupation</label>
                  <input
                    type="text"
                    value={formData.occupation || ''}
                    onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Workplace</label>
                  <input
                    type="text"
                    value={formData.workplace || ''}
                    onChange={(e) => setFormData({ ...formData, workplace: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Children IDs (comma-separated)</label>
                <input
                  type="text"
                  value={formData.childrenIds || ''}
                  onChange={(e) => setFormData({ ...formData, childrenIds: e.target.value })}
                  placeholder="Student IDs of children"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </>
          )}

          {/* Staff Specific Fields */}
          {formData.role === 'staff' && (
            <>
              <div>
                <label className="block text-sm font-medium mb-2">Job Title</label>
                <input
                  type="text"
                  value={formData.jobTitle || ''}
                  onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Credentials</label>
                <textarea
                  value={formData.credentials || ''}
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
              {loading ? 'Creating...' : 'Create User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateUserModal;
