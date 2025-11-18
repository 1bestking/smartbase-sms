import React from 'react';
import { User } from '../../types';
import NotificationsBell from '../notifications/NotificationsBell';
import ProfileDropdown from './ProfileDropdown';

interface HeaderProps {
  user: User;
  activeView: string;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  onLogout: () => void;
  onNavigateToProfile: () => void;
  onNavigateToSettings: () => void;
  onNavigateToNotifications: () => void;
}

const Header: React.FC<HeaderProps> = ({
  user,
  activeView,
  isSidebarOpen,
  onToggleSidebar,
  onLogout,
  onNavigateToProfile,
  onNavigateToSettings,
  onNavigateToNotifications
}) => {
  // Hide header for Academics Designer page to maximize screen space
  if (activeView === 'Academics Designer') {
    return null;
  }

  return (
    <header 
      className="flex items-center justify-between p-3 md:p-4 border-b sticky top-0 z-40 backdrop-blur-sm"
      style={{
        backgroundColor: 'var(--surface-color)',
        borderColor: 'var(--border-color)',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
      }}
    >
      {/* Left Section */}
      <div className="flex items-center space-x-3 md:space-x-4">
        {/* Mobile hamburger menu */}
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-lg hover:opacity-70 transition-all"
          aria-label="Toggle menu"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--primary-color) 10%, transparent)',
            color: 'var(--primary-color)'
          }}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {isSidebarOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>

        {/* Page Title */}
        <h1 
          className="text-lg md:text-2xl font-bold"
          style={{ color: 'var(--text-primary)' }}
        >
          {activeView}
        </h1>
      </div>

      {/* Right Section */}
      <div className="flex items-center space-x-2 md:space-x-3">
        {/* Notifications Bell - Hide for superAdmin */}
        {user.role !== 'superAdmin' && (
          <NotificationsBell onNavigateToNotifications={onNavigateToNotifications} />
        )}

        {/* Profile Dropdown */}
        <ProfileDropdown
          user={user}
          onLogout={onLogout}
          onNavigateToProfile={onNavigateToProfile}
          onNavigateToSettings={onNavigateToSettings}
        />
      </div>
    </header>
  );
};

export default Header;
