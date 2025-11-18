import React, { useState } from 'react';
import { GlassCard } from '../../ui/3d/GlassCard';
import { useDashboardContext } from '../../../context/TeacherDashboardContext';
import { colorPalette } from '../../../utils/teacher/designSystem';

interface TeacherProfileProps {
  user: {
    uid: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    schoolId: string;
  };
}

export const TeacherProfile: React.FC<TeacherProfileProps> = ({ user }) => {
  const { setActiveView } = useDashboardContext();
  const [activeTab, setActiveTab] = useState<'profile' | 'settings' | 'preferences'>('profile');

  const [profileData, setProfileData] = useState({
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: '+1 (555) 123-4567',
    department: 'Science',
    employeeId: 'EMP-12345',
    joinDate: '2020-09-01',
    qualification: 'M.Ed. in Mathematics',
    specialization: 'Advanced Mathematics, Physics'
  });

  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    weeklyReports: true,
    studentSubmissions: true,
    gradeReminders: false,
    parentMessages: true
  });

  const [preferences, setPreferences] = useState({
    theme: 'dark',
    language: 'en',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
    defaultView: 'overview'
  });

  const handleSaveProfile = () => {
    alert('✅ Profile updated successfully!');
  };

  const handleSaveSettings = () => {
    alert('✅ Settings saved successfully!');
  };

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Profile & Settings</h2>
          <p className="text-white/60">Manage your account and preferences</p>
        </div>
      </div>

      {/* Profile Card */}
      <GlassCard gradient={colorPalette.primary.gradient}>
        <div className="p-8">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-white/20 flex items-center justify-center text-white text-4xl font-bold">
              {user.firstName.charAt(0)}{user.lastName.charAt(0)}
            </div>
            <div className="flex-1">
              <h3 className="text-3xl font-bold text-white mb-1">
                {user.firstName} {user.lastName}
              </h3>
              <p className="text-white/80 text-lg">{user.role} • {profileData.department}</p>
              <p className="text-white/60 text-sm mt-1">Employee ID: {profileData.employeeId}</p>
            </div>
            <button className="px-6 py-3 bg-white/20 hover:bg-white/30 rounded-xl text-white font-medium transition-all">
              Edit Photo
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-6 py-3 rounded-xl font-medium transition-all ${
            activeTab === 'profile'
              ? 'bg-white/20 text-white'
              : 'bg-white/5 text-white/60 hover:bg-white/10'
          }`}
        >
          👤 Profile
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`px-6 py-3 rounded-xl font-medium transition-all ${
            activeTab === 'settings'
              ? 'bg-white/20 text-white'
              : 'bg-white/5 text-white/60 hover:bg-white/10'
          }`}
        >
          ⚙️ Settings
        </button>
        <button
          onClick={() => setActiveTab('preferences')}
          className={`px-6 py-3 rounded-xl font-medium transition-all ${
            activeTab === 'preferences'
              ? 'bg-white/20 text-white'
              : 'bg-white/5 text-white/60 hover:bg-white/10'
          }`}
        >
          🎨 Preferences
        </button>
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <GlassCard>
          <div className="p-6 space-y-6">
            <h3 className="text-2xl font-bold text-white mb-4">Personal Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-white/80 text-sm mb-2 block">First Name</label>
                <input
                  type="text"
                  value={profileData.firstName}
                  onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white"
                />
              </div>

              <div>
                <label className="text-white/80 text-sm mb-2 block">Last Name</label>
                <input
                  type="text"
                  value={profileData.lastName}
                  onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white"
                />
              </div>

              <div>
                <label className="text-white/80 text-sm mb-2 block">Email</label>
                <input
                  type="email"
                  value={profileData.email}
                  disabled
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white/60 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="text-white/80 text-sm mb-2 block">Phone</label>
                <input
                  type="tel"
                  value={profileData.phone}
                  onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white"
                />
              </div>

              <div>
                <label className="text-white/80 text-sm mb-2 block">Department</label>
                <input
                  type="text"
                  value={profileData.department}
                  onChange={(e) => setProfileData({ ...profileData, department: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white"
                />
              </div>

              <div>
                <label className="text-white/80 text-sm mb-2 block">Join Date</label>
                <input
                  type="date"
                  value={profileData.joinDate}
                  disabled
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white/60 cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="text-white/80 text-sm mb-2 block">Qualification</label>
              <input
                type="text"
                value={profileData.qualification}
                onChange={(e) => setProfileData({ ...profileData, qualification: e.target.value })}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white"
              />
            </div>

            <div>
              <label className="text-white/80 text-sm mb-2 block">Specialization</label>
              <textarea
                value={profileData.specialization}
                onChange={(e) => setProfileData({ ...profileData, specialization: e.target.value })}
                rows={3}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white"
              />
            </div>

            <button
              onClick={handleSaveProfile}
              style={{ background: colorPalette.success.gradient }}
              className="px-6 py-3 rounded-xl text-white font-medium transition-all duration-300 hover:scale-105"
            >
              💾 Save Changes
            </button>
          </div>
        </GlassCard>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <GlassCard>
          <div className="p-6 space-y-6">
            <h3 className="text-2xl font-bold text-white mb-4">Notification Settings</h3>
            
            <div className="space-y-4">
              {Object.entries(settings).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                  <div>
                    <div className="text-white font-medium">
                      {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    </div>
                    <div className="text-white/60 text-sm">
                      {key === 'emailNotifications' && 'Receive updates via email'}
                      {key === 'pushNotifications' && 'Receive browser notifications'}
                      {key === 'weeklyReports' && 'Get weekly summary reports'}
                      {key === 'studentSubmissions' && 'Notify when students submit work'}
                      {key === 'gradeReminders' && 'Remind to submit grades'}
                      {key === 'parentMessages' && 'Notify about parent messages'}
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={value}
                      onChange={(e) => setSettings({ ...settings, [key]: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-white/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                  </label>
                </div>
              ))}
            </div>

            <button
              onClick={handleSaveSettings}
              style={{ background: colorPalette.success.gradient }}
              className="px-6 py-3 rounded-xl text-white font-medium transition-all duration-300 hover:scale-105"
            >
              💾 Save Settings
            </button>
          </div>
        </GlassCard>
      )}

      {/* Preferences Tab */}
      {activeTab === 'preferences' && (
        <GlassCard>
          <div className="p-6 space-y-6">
            <h3 className="text-2xl font-bold text-white mb-4">Display Preferences</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-white/80 text-sm mb-2 block">Theme</label>
                <select
                  value={preferences.theme}
                  onChange={(e) => setPreferences({ ...preferences, theme: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white"
                >
                  <option value="dark">Dark</option>
                  <option value="light">Light</option>
                  <option value="auto">Auto</option>
                </select>
              </div>

              <div>
                <label className="text-white/80 text-sm mb-2 block">Language</label>
                <select
                  value={preferences.language}
                  onChange={(e) => setPreferences({ ...preferences, language: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white"
                >
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                </select>
              </div>

              <div>
                <label className="text-white/80 text-sm mb-2 block">Date Format</label>
                <select
                  value={preferences.dateFormat}
                  onChange={(e) => setPreferences({ ...preferences, dateFormat: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white"
                >
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>

              <div>
                <label className="text-white/80 text-sm mb-2 block">Time Format</label>
                <select
                  value={preferences.timeFormat}
                  onChange={(e) => setPreferences({ ...preferences, timeFormat: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white"
                >
                  <option value="12h">12 Hour</option>
                  <option value="24h">24 Hour</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="text-white/80 text-sm mb-2 block">Default Dashboard View</label>
                <select
                  value={preferences.defaultView}
                  onChange={(e) => setPreferences({ ...preferences, defaultView: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white"
                >
                  <option value="overview">Dashboard Overview</option>
                  <option value="schedule">My Schedule</option>
                  <option value="classes">My Classes</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleSaveSettings}
              style={{ background: colorPalette.success.gradient }}
              className="px-6 py-3 rounded-xl text-white font-medium transition-all duration-300 hover:scale-105"
            >
              💾 Save Preferences
            </button>
          </div>
        </GlassCard>
      )}

      {/* Back Button */}
      <button
        onClick={() => setActiveView('overview')}
        className="px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-xl text-white transition-all duration-300"
      >
        ← Back to Dashboard
      </button>
    </div>
  );
};
