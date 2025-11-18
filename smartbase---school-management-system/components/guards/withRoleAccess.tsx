import React, { ComponentType } from 'react';
import { UserRole } from '../../types';
import { useAuth } from '../../context/AuthContext';
import RouteGuard from './RouteGuard';

/**
 * Higher-Order Component for role-based access control
 * 
 * Usage:
 * const ProtectedComponent = withRoleAccess(MyComponent, ['admin', 'teacher']);
 */
export function withRoleAccess<P extends object>(
  Component: ComponentType<P>,
  allowedRoles: UserRole[],
  fallbackMessage?: string
) {
  return function ProtectedComponent(props: P) {
    return (
      <RouteGuard allowedRoles={allowedRoles} fallbackMessage={fallbackMessage}>
        <Component {...props} />
      </RouteGuard>
    );
  };
}

/**
 * Custom hook to check if user has required role
 */
export function useRoleAccess(requiredRoles: UserRole[]): boolean {
  const { currentUser } = useAuth();
  
  if (!currentUser) return false;
  return requiredRoles.includes(currentUser.role);
}

/**
 * Custom hook to check if user has any of the required roles
 */
export function useHasAnyRole(roles: UserRole[]): boolean {
  const { currentUser } = useAuth();
  
  if (!currentUser) return false;
  return roles.some(role => currentUser.role === role);
}

/**
 * Custom hook to check if user is admin or super admin
 */
export function useIsAdmin(): boolean {
  const { currentUser } = useAuth();
  
  if (!currentUser) return false;
  return currentUser.role === 'admin' || currentUser.role === 'superAdmin';
}
