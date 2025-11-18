import React, { useState } from 'react';
import { useAuth } from '../../src/context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { SunIcon, MoonIcon } from '../icons/ThemeIcons';

type TabType = 'profile' | 'settings';

const UserProfile: React.FC = () => {
  const { currentUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<TabType>('profile');

  // Profile form states
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    firstName: currentUser?.firstName || '',
    lastName: currentUser?.lastName || '',
    email: currentUser?.email || '',
    phoneNumber: currentUser?.phoneNumber || '',
  });

  const getUserInitials = () => {
    const firstInitial = currentUser?.firstName?.charAt(0) || '';
    const lastInitial = currentUser?.lastName?.charAt(0) || '';
    return `${firstInitial}${lastInitial}`.toUpperCase() || 'U';
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'superAdmin':
        return 'Super Admin';
      case 'regOperator':
        return 'Registration Operator';
      default:
        return role.charAt(0).toUpperCase() + role.slice(1);
    }
  };

  const handleSaveProfile = async () => {
    // TODO: Implement Firebase profile update
    console.log('Saving profile:', profileData);
    setIsEditing(false);
    // You can implement Firebase update here
  };

  const handleCancelEdit = () => {
    setProfileData({
      firstName: currentUser?.firstName || '',
      lastName: currentUser?.lastName || '',
      email: currentUser?.email || '',
      phoneNumber: currentUser?.phoneNumber || '',
    });
    setIsEditing(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-neutral-800 dark:text-neutral-100">
          {activeTab === 'profile' ? 'My Profile' : 'Settings'}
        </h1>
        <p className="text-neutral-600 dark:text-neutral-400 mt-1">
          Manage your account information and preferences
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-neutral-200 dark:border-neutral-700">
        <nav className="flex space-x-6">
          <button
            onClick={() => setActiveTab('profile')}
            className={`
              pb-3 px-1 border-b-2 font-medium text-sm transition-colors
              ${activeTab === 'profile'
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
              }
            `}
          >
            Profile
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`
              pb-3 px-1 border-b-2 font-medium text-sm transition-colors
              ${activeTab === 'settings'
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
              }
            `}
          >
            Settings
          </button>
        </nav>
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="space-y-6">
          {/* Avatar Section */}
          <Card className="p-6">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
              {/* Avatar */}
              {currentUser?.avatar ? (
                <img
                  src={currentUser.avatar}
                  alt={`${currentUser.firstName} ${currentUser.lastName}`}
                  className="w-24 h-24 rounded-full object-cover border-4 border-neutral-200 dark:border-neutral-600"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold text-3xl border-4 border-neutral-200 dark:border-neutral-600">
                  {getUserInitials()}
                </div>
              )}

              {/* User Info */}
              <div className="flex-1 text-center md:text-left">
                <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">
                  {currentUser?.firstName} {currentUser?.lastName}
                </h2>
                <p className="text-neutral-600 dark:text-neutral-400 mt-1">
                  {currentUser?.email}
                </p>
                <div className="mt-2">
                  <span className="inline-block px-3 py-1 text-sm font-medium rounded-full bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-300">
                    {currentUser && getRoleLabel(currentUser.role)}
                  </span>
                </div>
                {currentUser?.schoolId && (
                  <p className="text-sm text-neutral-500 dark:text-neutral-500 mt-2">
                    School ID: {currentUser.schoolId}
                  </p>
                )}
              </div>

              {/* Edit Button */}
              {!isEditing && (
                <Button onClick={() => setIsEditing(true)} variant="secondary">
                  Edit Profile
                </Button>
              )}
            </div>
          </Card>

          {/* Profile Form */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-neutral-800 dark:text-neutral-100 mb-4">
              Personal Information
            </h3>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="First Name"
                  value={profileData.firstName}
                  onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })}
                  disabled={!isEditing}
                />
                <Input
                  label="Last Name"
                  value={profileData.lastName}
                  onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })}
                  disabled={!isEditing}
                />
              </div>

              <Input
                label="Email Address"
                type="email"
                value={profileData.email}
                onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                disabled={!isEditing}
              />

              <Input
                label="Phone Number"
                type="tel"
                value={profileData.phoneNumber}
                onChange={(e) => setProfileData({ ...profileData, phoneNumber: e.target.value })}
                disabled={!isEditing}
                placeholder="Optional"
              />
            </div>

            {isEditing && (
              <div className="flex justify-end gap-3 mt-6">
                <Button variant="secondary" onClick={handleCancelEdit}>
                  Cancel
                </Button>
                <Button onClick={handleSaveProfile}>
                  Save Changes
                </Button>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          {/* Appearance Settings */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-neutral-800 dark:text-neutral-100 mb-4">
              Appearance
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
                  Theme
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {/* Light Theme */}
                  <button
                    onClick={() => setTheme('light')}
                    className={`
                      p-4 rounded-lg border-2 transition-all
                      ${theme === 'light'
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-neutral-300 dark:border-neutral-600 hover:border-primary-300'
                      }
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-white shadow-sm">
                        <SunIcon className="w-6 h-6 text-yellow-500" />
                      </div>
                      <div className="text-left">
                        <p className="font-medium text-neutral-800 dark:text-neutral-100">
                          Light
                        </p>
                        <p className="text-xs text-neutral-600 dark:text-neutral-400">
                          Bright and clear
                        </p>
                      </div>
                    </div>
                  </button>

                  {/* Dark Theme */}
                  <button
                    onClick={() => setTheme('dark')}
                    className={`
                      p-4 rounded-lg border-2 transition-all
                      ${theme === 'dark'
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-neutral-300 dark:border-neutral-600 hover:border-primary-300'
                      }
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-neutral-800 shadow-sm">
                        <MoonIcon className="w-6 h-6 text-blue-400" />
                      </div>
                      <div className="text-left">
                        <p className="font-medium text-neutral-800 dark:text-neutral-100">
                          Dark
                        </p>
                        <p className="text-xs text-neutral-600 dark:text-neutral-400">
                          Easy on the eyes
                        </p>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </Card>

          {/* Notification Preferences */}
          {currentUser?.role !== 'superAdmin' && (
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-neutral-800 dark:text-neutral-100 mb-4">
                Notification Preferences
              </h3>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-neutral-800 dark:text-neutral-100">
                      Email Notifications
                    </p>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">
                      Receive notifications via email
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked className="sr-only peer" />
                    <div className="w-11 h-6 bg-neutral-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-neutral-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-neutral-600 peer-checked:bg-primary-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-neutral-800 dark:text-neutral-100">
                      Grade Updates
                    </p>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">
                      Get notified when grades are published
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked className="sr-only peer" />
                    <div className="w-11 h-6 bg-neutral-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-neutral-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-neutral-600 peer-checked:bg-primary-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-neutral-800 dark:text-neutral-100">
                      Announcements
                    </p>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">
                      Receive school announcements
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked className="sr-only peer" />
                    <div className="w-11 h-6 bg-neutral-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-neutral-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-neutral-600 peer-checked:bg-primary-600"></div>
                  </label>
                </div>
              </div>
            </Card>
          )}

          {/* Account Security */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-neutral-800 dark:text-neutral-100 mb-4">
              Account Security
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-neutral-800 dark:text-neutral-100">
                    Password
                  </p>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">
                    Last changed 30 days ago
                  </p>
                </div>
                <Button variant="secondary" size="sm">
                  Change Password
                </Button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-neutral-800 dark:text-neutral-100">
                    Two-Factor Authentication
                  </p>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">
                    Add an extra layer of security
                  </p>
                </div>
                <Button variant="secondary" size="sm">
                  Enable
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default UserProfile;
