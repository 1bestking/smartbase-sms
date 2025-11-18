import React from 'react';
import { UserRole } from '../../types';
import { useAuth } from '../../context/AuthContext';
import Card from '../ui/Card';
import Button from '../ui/Button';

interface RouteGuardProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
  fallbackMessage?: string;
}

/**
 * RouteGuard - Protects routes based on user roles
 * 
 * Usage:
 * <RouteGuard allowedRoles={['admin', 'teacher']}>
 *   <ProtectedComponent />
 * </RouteGuard>
 */
const RouteGuard: React.FC<RouteGuardProps> = ({ 
  children, 
  allowedRoles, 
  fallbackMessage = 'You do not have permission to access this content.' 
}) => {
  const { currentUser } = useAuth();

  // Check if user is logged in
  if (!currentUser) {
    return (
      <Card className="p-8 max-w-md mx-auto mt-12">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100 mb-4">
            Authentication Required
          </h2>
          <p className="text-neutral-600 dark:text-neutral-400 mb-6">
            You must be logged in to access this content.
          </p>
        </div>
      </Card>
    );
  }

  // Check if user has the required role
  if (!allowedRoles.includes(currentUser.role)) {
    return (
      <Card className="p-8 max-w-md mx-auto mt-12">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-error-600 dark:text-error-400 mb-4">
            Access Denied
          </h2>
          <p className="text-neutral-600 dark:text-neutral-400 mb-6">
            {fallbackMessage}
          </p>
          <p className="text-sm text-neutral-500 dark:text-neutral-500 mb-4">
            Required role(s): {allowedRoles.join(', ')}
          </p>
          <p className="text-sm text-neutral-500 dark:text-neutral-500">
            Your role: {currentUser.role}
          </p>
        </div>
      </Card>
    );
  }

  // User has access, render children
  return <>{children}</>;
};

export default RouteGuard;
