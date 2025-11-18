import React from 'react';
import Modal from './Modal';
import { User } from '../../types';
import Badge from './Badge';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
}

const UserProfileModal: React.FC<UserProfileModalProps> = ({ isOpen, onClose, user }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="User Profile" size="lg">
      <div className="space-y-6">
        {/* Profile Header */}
        <div className="flex items-center space-x-6 p-6 bg-gradient-to-r from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20 rounded-lg">
          <img
            src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || user.firstName + ' ' + user.lastName)}&size=150&background=random`}
            alt={user.name || `${user.firstName} ${user.lastName}`}
            className="w-24 h-24 rounded-full border-4 border-white dark:border-neutral-700 shadow-lg object-cover"
          />
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">
              {user.name || `${user.firstName} ${user.lastName}`}
            </h2>
            <p className="text-neutral-600 dark:text-neutral-400 mt-1">{user.email}</p>
            <div className="mt-3 flex items-center space-x-3">
              <Badge color="primary">{user.role}</Badge>
              <Badge color={user.status === 'Active' || user.status === 'active' ? 'success' : 'error'}>
                {user.status}
              </Badge>
            </div>
          </div>
        </div>

        {/* Basic Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wide mb-3">
              Basic Information
            </h3>
            <div className="space-y-3">
              <InfoRow label="First Name" value={user.firstName} />
              <InfoRow label="Last Name" value={user.lastName} />
              <InfoRow label="Email" value={user.email} />
              <InfoRow label="Phone" value={user.phoneNumber || 'Not provided'} />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wide mb-3">
              Account Details
            </h3>
            <div className="space-y-3">
              <InfoRow label="User ID" value={user.id || user.uid} />
              <InfoRow label="Role" value={user.role} />
              <InfoRow label="Status" value={user.status} />
              <InfoRow 
                label="Last Login" 
                value={user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never'} 
              />
            </div>
          </div>
        </div>

        {/* Role-Specific Information */}
        {user.role === 'student' && (
          <div>
            <h3 className="text-sm font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wide mb-3">
              Student Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <InfoRow label="Grade" value={user.grade?.toString() || 'Not assigned'} />
              <InfoRow label="Age" value={user.age?.toString() || 'Not provided'} />
              <InfoRow label="Date of Birth" value={user.dateOfBirth || 'Not provided'} />
              <InfoRow label="Previous School" value={user.previousSchool || 'None'} />
            </div>
            {user.additionalInfo && (
              <div className="mt-4">
                <InfoRow label="Additional Info" value={user.additionalInfo} />
              </div>
            )}
          </div>
        )}

        {user.role === 'teacher' && (
          <div>
            <h3 className="text-sm font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wide mb-3">
              Teacher Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <InfoRow label="Degree" value={user.degree || 'Not provided'} />
              <InfoRow label="Experience" value={user.experience ? `${user.experience} years` : 'Not provided'} />
              <InfoRow label="Age" value={user.age?.toString() || 'Not provided'} />
              <InfoRow label="Subjects" value={user.subjects?.join(', ') || 'Not assigned'} />
            </div>
            {user.gradesAssigned && user.gradesAssigned.length > 0 && (
              <div className="mt-4">
                <InfoRow label="Assigned Grades" value={user.gradesAssigned.join(', ')} />
              </div>
            )}
          </div>
        )}

        {user.role === 'parent' && (
          <div>
            <h3 className="text-sm font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wide mb-3">
              Parent Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <InfoRow label="Occupation" value={user.occupation || 'Not provided'} />
              <InfoRow label="Workplace" value={user.workplace || 'Not provided'} />
              <InfoRow label="Relationship" value={user.relationship || 'Not provided'} />
              <InfoRow label="Linked Student" value={user.linkedStudentId || 'None'} />
            </div>
          </div>
        )}

        {user.role === 'regOperator' && (
          <div>
            <h3 className="text-sm font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wide mb-3">
              Registration Operator Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <InfoRow label="Login ID" value={user.loginId || user.email} />
            </div>
          </div>
        )}

        {/* Address */}
        {user.address && (
          <div>
            <h3 className="text-sm font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wide mb-3">
              Address
            </h3>
            <p className="text-neutral-700 dark:text-neutral-300">{user.address}</p>
          </div>
        )}

        {/* School Information */}
        <div>
          <h3 className="text-sm font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wide mb-3">
            School Information
          </h3>
          <InfoRow label="School ID" value={user.schoolId || 'Not assigned'} />
        </div>
      </div>
    </Modal>
  );
};

const InfoRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex justify-between py-2 border-b border-neutral-100 dark:border-neutral-700">
    <span className="text-neutral-600 dark:text-neutral-400 font-medium">{label}:</span>
    <span className="text-neutral-800 dark:text-neutral-200">{value}</span>
  </div>
);

export default UserProfileModal;
