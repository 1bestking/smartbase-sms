import React, { lazy, Suspense } from 'react';
import Spinner from '../components/ui/Spinner';

/**
 * Lazy-loaded route components for code splitting
 * Each component is loaded only when the user navigates to that route
 * This dramatically reduces the initial bundle size
 */

// Loading fallback component
const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen">
    <Spinner size="lg" />
    <span className="ml-3 text-gray-600 dark:text-gray-400">Loading...</span>
  </div>
);

// Admin Dashboard Components
export const AdminDashboard = lazy(() => import('../components/dashboard/AdminDashboard'));
export const SuperAdminDashboard = lazy(() => import('../components/dashboard/SuperAdminDashboard'));
export const CompleteSuperAdminDashboard = lazy(() => import('../components/dashboard/CompleteSuperAdminDashboard'));

// Academics
export const AcademicsDashboard = lazy(() => import('../components/dashboard/academics/AcademicsDashboard'));
export const TemplateDesigner = lazy(() => import('../components/dashboard/TemplateDesigner'));
export const TemplateManagement = lazy(() => import('../components/dashboard/academics/TemplateManagement'));
export const EnhancedGradebook = lazy(() => import('../components/dashboard/EnhancedGradebook'));
export const GradeSubmissions = lazy(() => import('../components/dashboard/academics/GradeSubmissions'));
export const GradeSettingsPage = lazy(() => import('../components/dashboard/GradeSettingsPage'));

// Student & Reports
export const StudentReportCardViewer = lazy(() => import('../components/dashboard/StudentReportCardViewer'));
export const EnhancedStudentDashboard = lazy(() => import('../components/dashboard/EnhancedStudentDashboard'));
export const PublishedGradeSheets = lazy(() => import('../components/dashboard/academics/PublishedGradeSheets'));

// Class Management
export const ClassManagementDashboard = lazy(() => import('../components/dashboard/ClassManagementDashboard'));
export const ClassManagement = lazy(() => import('../components/dashboard/ClassManagement'));

// Attendance
export const AttendanceReports = lazy(() => import('../components/dashboard/AttendanceReports'));
export const AttendanceSubmissionViewer = lazy(() => import('../components/dashboard/AttendanceSubmissionViewer'));

// Teacher
export const TeacherDashboard = lazy(() => import('../components/dashboard/TeacherDashboard'));
export const TeacherAssignedTemplatesView = lazy(() => import('../components/dashboard/TeacherAssignedTemplatesView'));

// Learners/Students
export const LearnersDashboard = lazy(() => import('../components/dashboard/learners/LearnersDashboard'));
export const AiTutor = lazy(() => import('../components/dashboard/learners/AiTutor'));

// Other Features
export const PaymentsDashboard = lazy(() => import('../components/dashboard/PaymentsDashboard'));
export const MessagingDashboard = lazy(() => import('../components/dashboard/MessagingDashboard'));

// Election Features
export const AdminElectionDashboard = lazy(() => import('../components/dashboard/election/AdminElectionDashboard'));
export const StudentElectionVoting = lazy(() => import('../components/dashboard/election/StudentElectionVoting'));

/**
 * Higher-order component to wrap lazy components with Suspense
 * Usage: <LazyComponent component={AdminDashboard} />
 */
interface LazyComponentProps {
  component: React.LazyExoticComponent<React.ComponentType<any>>;
  [key: string]: any;
}

export const LazyComponent: React.FC<LazyComponentProps> = ({ component: Component, ...props }) => (
  <Suspense fallback={<LoadingFallback />}>
    <Component {...props} />
  </Suspense>
);

/**
 * Preload a lazy component before the user navigates to it
 * Call this on hover or when you know the user is likely to navigate
 * Example: onMouseEnter={() => preloadComponent(AdminDashboard)}
 */
export const preloadComponent = (component: React.LazyExoticComponent<React.ComponentType<any>>) => {
  // @ts-ignore - preload is not in the type definition but exists
  component.preload?.();
};
