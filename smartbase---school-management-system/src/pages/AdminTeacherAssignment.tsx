import React from 'react';
import { TeacherClassAssignmentForm } from '../components/admin/TeacherClassAssignmentForm';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Admin Page for Assigning Teachers to Classes with Template Assignment
 * 
 * This page demonstrates how to use the TeacherClassAssignmentForm component.
 * The form includes automatic template selection when subjects are clicked.
 * 
 * USAGE:
 * 1. Navigate to this page from your admin dashboard
 * 2. Pass teacher information (typically from URL params or props)
 * 3. The form will handle template assignment automatically
 */

export const AdminTeacherAssignment: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // In production, get teacher info from route params or props
  // Example: const { teacherId, teacherName } = useParams();
  const teacherInfo = {
    id: 'teacher123',
    name: 'john paul',
  };

  const handleAssignmentComplete = (assignments: any[]) => {
    console.log('✅ Assignment complete:', assignments);
    
    // Navigate back to teacher list or show success
    // navigate('/admin/teachers');
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header with Back Button */}
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-neutral-600 dark:text-neutral-400 hover:text-primary-600 dark:hover:text-primary-400 mb-4"
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Teachers
          </button>
        </div>

        {/* Teacher Assignment Form */}
        <TeacherClassAssignmentForm
          teacherId={teacherInfo.id}
          teacherName={teacherInfo.name}
          schoolId={user?.schoolId || ''}
          onSubmit={handleAssignmentComplete}
        />
      </div>
    </div>
  );
};

export default AdminTeacherAssignment;
