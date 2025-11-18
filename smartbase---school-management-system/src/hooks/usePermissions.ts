import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

export interface PermissionCheck {
  hasPermission: (permission: string) => boolean;
  canCreateUsers: () => boolean;
  canManageStudents: () => boolean;
  canViewPayments: () => boolean;
  canManageAttendance: () => boolean;
  canGenerateReports: () => boolean;
  canManageDocuments: () => boolean;
  canManageUsers: () => boolean;
  isOperator: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  permissions: string[];
}

/**
 * Hook for checking user permissions across the application
 * Works for all roles but specifically designed for registration operators
 */
export const usePermissions = (): PermissionCheck => {
  const { user } = useAuth();

  // Check if user has a specific permission
  const hasPermission = (permission: string): boolean => {
    if (!user) return false;

    // Admins and SuperAdmins have all permissions
    if (user.role === 'admin' || user.role === 'superAdmin') {
      return true;
    }

    // For registration operators, check their assigned permissions
    if (user.role === 'regOperator') {
      const permissions = user.operatorPermissions || [];
      return permissions.includes(permission) || permissions.includes('all');
    }

    // Other roles don't have operator permissions
    return false;
  };

  // Specific permission checks
  const canCreateUsers = (): boolean => {
    return hasPermission('create_users') || user?.role === 'admin' || user?.role === 'superAdmin';
  };

  const canManageStudents = (): boolean => {
    return hasPermission('manage_students') || user?.role === 'admin' || user?.role === 'superAdmin';
  };

  const canViewPayments = (): boolean => {
    return hasPermission('view_payments') || user?.role === 'admin' || user?.role === 'superAdmin';
  };

  const canManageAttendance = (): boolean => {
    return hasPermission('manage_attendance') || user?.role === 'admin' || user?.role === 'superAdmin' || user?.role === 'teacher';
  };

  const canGenerateReports = (): boolean => {
    return hasPermission('generate_reports') || user?.role === 'admin' || user?.role === 'superAdmin';
  };

  const canManageDocuments = (): boolean => {
    return hasPermission('manage_documents') || user?.role === 'admin' || user?.role === 'superAdmin';
  };

  const canManageUsers = (): boolean => {
    return hasPermission('manage_users') || hasPermission('create_users') || user?.role === 'admin' || user?.role === 'superAdmin';
  };

  // Role checks
  const isOperator = user?.role === 'regOperator';
  const isAdmin = user?.role === 'admin';
  const isSuperAdmin = user?.role === 'superAdmin';

  // Get all permissions for the current user
  const permissions = user?.role === 'regOperator' ? (user.operatorPermissions || []) : [];

  return {
    hasPermission,
    canCreateUsers,
    canManageStudents,
    canViewPayments,
    canManageAttendance,
    canGenerateReports,
    canManageDocuments,
    canManageUsers,
    isOperator,
    isAdmin,
    isSuperAdmin,
    permissions,
  };
};

export default usePermissions;
