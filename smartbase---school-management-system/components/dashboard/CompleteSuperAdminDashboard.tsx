import React, { useState, useEffect } from 'react';
import { 
  BuildingOfficeIcon, ChartBarIcon, CogIcon, ShieldCheckIcon, ServerIcon, 
  BanknotesIcon, MegaphoneIcon, ScaleIcon, LockClosedIcon, ChartPieIcon,
  CodeBracketIcon, DocumentChartBarIcon, AcademicCapIcon, PlusIcon,
  PencilIcon, TrashIcon, EyeIcon, CheckCircleIcon, XCircleIcon,
  ArrowPathIcon, MagnifyingGlassIcon, FunnelIcon
} from '@heroicons/react/24/outline';
import { User } from '../../types';
import LoginPageCustomizer from '../superadmin/LoginPageCustomizer';
import SchoolCreationModal from '../superadmin/SchoolCreationModal';
import SuperAdminLearnerHubControl from './SuperAdminLearnerHubControl';

interface SuperAdminDashboardProps {
  currentUser: User;
  activeView: string;
  setActiveView: (view: string) => void;
}

const CompleteSuperAdminDashboard: React.FC<SuperAdminDashboardProps> = ({ currentUser, activeView, setActiveView }) => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [schools, setSchools] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [selectedSchool, setSelectedSchool] = useState<any>(null);
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (activeView === 'Dashboard') {
      fetchPlatformStats();
    } else if (activeView === 'School Management') {
      fetchSchools();
    } else if (activeView === 'Audit Logs' || activeView === 'Access Control') {
      fetchAuditLogs();
    }
  }, [activeView]);

  const fetchPlatformStats = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/realtime-super-admin/stats');
      const data = await response.json();
      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
    setLoading(false);
  };

  const fetchSchools = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/realtime-super-admin/schools');
      const data = await response.json();
      if (data.success) {
        setSchools(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch schools:', error);
    }
    setLoading(false);
  };

  const fetchAuditLogs = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/realtime-super-admin/audit-logs');
      const data = await response.json();
      if (data.success) {
        setAuditLogs(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch audit logs:', error);
    }
    setLoading(false);
  };

  // handleCreateSchool is now handled by SchoolCreationModal component internally

  const handleSuspendSchool = async (schoolId: string, reason: string) => {
    try {
      const response = await fetch(`http://localhost:5000/api/realtime-super-admin/schools/${schoolId}/suspend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason, superAdminId: currentUser.id })
      });
      const data = await response.json();
      if (data.success) {
        alert('School suspended successfully!');
        fetchSchools();
      }
    } catch (error) {
      console.error('Failed to suspend school:', error);
      alert('Failed to suspend school');
    }
  };

  const handleDeleteSchool = async (schoolId: string) => {
    if (!confirm('Are you sure you want to delete this school? This action cannot be undone.')) return;
    
    try {
      const response = await fetch(`http://localhost:5000/api/realtime-super-admin/schools/${schoolId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ superAdminId: currentUser.id })
      });
      const data = await response.json();
      if (data.success) {
        alert('School deleted successfully!');
        fetchSchools();
      }
    } catch (error) {
      console.error('Failed to delete school:', error);
      alert('Failed to delete school');
    }
  };

  // DASHBOARD VIEW
  if (activeView === 'Dashboard') {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 text-white">
          <h1 className="text-3xl font-bold mb-2">Super Admin Platform Control</h1>
          <p className="text-indigo-100">Platform-wide management and monitoring</p>
        </div>

        {/* Key Metrics */}
        {loading ? (
          <div className="text-center py-12">
            <ArrowPathIcon className="w-12 h-12 animate-spin mx-auto text-indigo-600" />
            <p className="mt-4 text-gray-600">Loading statistics...</p>
          </div>
        ) : stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <MetricCard
              title="Total Schools"
              value={stats.totalSchools?.toLocaleString() || '0'}
              subtitle={`${stats.activeSchools || 0} active`}
              icon={BuildingOfficeIcon}
            />
            <MetricCard
              title="Platform Users"
              value={stats.totalUsers?.toLocaleString() || '0'}
              subtitle="Across all schools"
              icon={ChartBarIcon}
            />
            <MetricCard
              title="Total Students"
              value={stats.totalStudents?.toLocaleString() || '0'}
              subtitle={`${stats.totalTeachers || 0} teachers`}
              icon={AcademicCapIcon}
            />
            <MetricCard
              title="Storage Used"
              value={`${stats.totalStorageGB?.toFixed(1) || 0} GB`}
              subtitle="Total storage"
              icon={ServerIcon}
            />
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <QuickActionCard
            title="Manage Schools"
            description="Create, edit, and manage schools"
            action="Open School Management"
            onClick={() => setActiveView('School Management')}
          />
          <QuickActionCard
            title="View Audit Logs"
            description="Review all super admin actions"
            action="View Logs"
            onClick={() => setActiveView('Audit Logs')}
          />
          <QuickActionCard
            title="Platform Settings"
            description="Configure global settings"
            action="Open Settings"
            onClick={() => setActiveView('Platform Settings')}
          />
        </div>
      </div>
    );
  }

  // SCHOOL MANAGEMENT VIEW
  if (activeView === 'School Management') {
    const filteredSchools = schools.filter(school =>
      school.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      school.city?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">School Management</h2>
            <p className="text-gray-600">Manage all schools on the platform</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center space-x-2 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 font-semibold"
          >
            <PlusIcon className="w-5 h-5" />
            <span>Create School</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search schools by name or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Schools List */}
        {loading ? (
          <div className="text-center py-12">
            <ArrowPathIcon className="w-12 h-12 animate-spin mx-auto text-indigo-600" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredSchools.map((school) => (
              <SchoolCard
                key={school.id}
                school={school}
                onCustomizeLogin={() => {
                  setSelectedSchool(school);
                  setShowCustomizer(true);
                }}
                onEditStorage={() => {
                  setSelectedSchool(school);
                  // This will be handled by SchoolCard's internal state
                }}
                onSuspend={() => handleSuspendSchool(school.id, 'Manual suspension')}
                onDelete={() => handleDeleteSchool(school.id)}
                onUpdate={() => fetchSchools()}
                currentUser={currentUser}
              />
            ))}
          </div>
        )}

        {/* Create School Modal */}
        {showCreateModal && (
          <SchoolCreationModal
            isOpen={showCreateModal}
            onClose={() => setShowCreateModal(false)}
            onSuccess={() => {
              fetchSchools();
              setShowCreateModal(false);
            }}
          />
        )}

        {/* Login Customizer */}
        {showCustomizer && selectedSchool && (
          <LoginPageCustomizer
            schoolId={selectedSchool.id}
            schoolName={selectedSchool.name}
            onSave={async (config) => {
              try {
                await fetch(`http://localhost:5000/api/realtime-super-admin/schools/${selectedSchool.id}/login-page`, {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ config, superAdminId: currentUser.id })
                });
                alert('Login page updated!');
                setShowCustomizer(false);
              } catch (error) {
                alert('Failed to update login page');
              }
            }}
            onClose={() => setShowCustomizer(false)}
          />
        )}
      </div>
    );
  }

  // AUDIT LOGS VIEW
  if (activeView === 'Audit Logs' || activeView === 'Access Control') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Audit Logs</h2>
          <p className="text-gray-600">All super admin actions are logged here</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <ArrowPathIcon className="w-12 h-12 animate-spin mx-auto text-indigo-600" />
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Timestamp</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm">{new Date(log.timestamp).toLocaleString()}</td>
                    <td className="px-6 py-4 text-sm font-medium">{log.action}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{log.description}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        log.status === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // PLATFORM SETTINGS VIEW
  if (activeView === 'Platform Settings' || activeView === 'Settings') {
    return <PlatformSettingsView currentUser={currentUser} />;
  }

  // BRANDING VIEW
  if (activeView === 'Branding') {
    return <BrandingView currentUser={currentUser} />;
  }

  // LEARNERHUB CONTROL VIEW
  if (activeView === 'LearnerHub Control') {
    return <SuperAdminLearnerHubControl currentUser={currentUser} onBack={() => setActiveView('Dashboard')} />;
  }

  // DEFAULT VIEW FOR OTHER SIDEBAR ITEMS
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{activeView}</h2>
        <p className="text-gray-600 mt-2">This feature is coming soon</p>
      </div>
      <div className="bg-white rounded-xl p-12 text-center">
        <CogIcon className="w-24 h-24 mx-auto text-gray-300 mb-4" />
        <p className="text-gray-500">Feature under development</p>
      </div>
    </div>
  );
};

// School Card Component with Storage Management
const SchoolCard: React.FC<{
  school: any;
  onCustomizeLogin: () => void;
  onEditStorage: () => void;
  onSuspend: () => void;
  onDelete: () => void;
  onUpdate: () => void;
  currentUser: User;
}> = ({ school, onCustomizeLogin, onSuspend, onDelete, onUpdate, currentUser }) => {
  const [isEditingStorage, setIsEditingStorage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [storageSettings, setStorageSettings] = useState({
    storageQuotaGB: school.storageQuotaGB || 50,
    storageUsedGB: school.storageUsedGB || 0,
    maxStudents: school.maxStudents || 500,
    maxTeachers: school.maxTeachers || 50,
  });

  const handleSaveStorage = async () => {
    setSaving(true);
    try {
      const response = await fetch(`http://localhost:5000/api/superadmin/schools/${school.id}/limits`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...storageSettings,
          updatedBy: currentUser.id
        })
      });
      const data = await response.json();
      if (data.success) {
        alert('Storage limits updated successfully!');
        setIsEditingStorage(false);
        onUpdate();
      } else {
        alert('Failed to update storage limits');
      }
    } catch (error) {
      console.error('Error updating storage:', error);
      alert('Error updating storage limits');
    }
    setSaving(false);
  };

  const storagePercentage = (storageSettings.storageUsedGB / storageSettings.storageQuotaGB) * 100;

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-indigo-100 rounded-lg flex items-center justify-center">
            <BuildingOfficeIcon className="w-8 h-8 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-xl font-bold">{school.name}</h3>
            <p className="text-sm text-gray-600">{school.city}, {school.state}</p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
          school.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          {school.status}
        </span>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-sm text-gray-600">Subscription</p>
          <p className="font-semibold capitalize">{school.subscriptionTier}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Students</p>
          <p className="font-semibold">{school.currentStudents || 0} / {storageSettings.maxStudents}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Teachers</p>
          <p className="font-semibold">{school.currentTeachers || 0} / {storageSettings.maxTeachers}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Storage Used</p>
          <p className="font-semibold">{storageSettings.storageUsedGB} / {storageSettings.storageQuotaGB} GB</p>
        </div>
      </div>

      {/* Storage Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm font-medium text-gray-700">Storage Usage</span>
          <span className="text-sm text-gray-600">{storagePercentage.toFixed(1)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all ${
              storagePercentage > 90 ? 'bg-red-500' :
              storagePercentage > 75 ? 'bg-yellow-500' : 'bg-green-500'
            }`}
            style={{ width: `${Math.min(storagePercentage, 100)}%` }}
          />
        </div>
      </div>

      {/* Storage Settings (Editable) */}
      {isEditingStorage && (
        <div className="mb-4 p-4 bg-gray-50 rounded-lg border-2 border-indigo-200">
          <h4 className="font-semibold mb-3 text-indigo-900">Edit Resource Limits</h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-gray-600 block mb-1">Storage Quota (GB)</label>
              <input
                type="number"
                value={storageSettings.storageQuotaGB}
                onChange={(e) => setStorageSettings({ ...storageSettings, storageQuotaGB: parseInt(e.target.value) })}
                min="1"
                max="10000"
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600 block mb-1">Max Students</label>
              <input
                type="number"
                value={storageSettings.maxStudents}
                onChange={(e) => setStorageSettings({ ...storageSettings, maxStudents: parseInt(e.target.value) })}
                min="1"
                max="100000"
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600 block mb-1">Max Teachers</label>
              <input
                type="number"
                value={storageSettings.maxTeachers}
                onChange={(e) => setStorageSettings({ ...storageSettings, maxTeachers: parseInt(e.target.value) })}
                min="1"
                max="10000"
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={() => {
                  // Set unlimited
                  setStorageSettings({
                    ...storageSettings,
                    storageQuotaGB: 99999,
                    maxStudents: 999999,
                    maxTeachers: 99999
                  });
                }}
                className="w-full px-3 py-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 text-sm font-medium"
              >
                Set Unlimited
              </button>
            </div>
          </div>
          <div className="flex space-x-2 mt-3">
            <button
              onClick={handleSaveStorage}
              disabled={saving}
              className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 font-semibold disabled:bg-gray-400"
            >
              {saving ? 'Saving...' : 'Save Limits'}
            </button>
            <button
              onClick={() => {
                setIsEditingStorage(false);
                // Reset to original values
                setStorageSettings({
                  storageQuotaGB: school.storageQuotaGB || 50,
                  storageUsedGB: school.storageUsedGB || 0,
                  maxStudents: school.maxStudents || 500,
                  maxTeachers: school.maxTeachers || 50,
                });
              }}
              className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => setIsEditingStorage(!isEditingStorage)}
          className="flex items-center justify-center space-x-2 bg-purple-50 text-purple-600 px-4 py-2 rounded-lg hover:bg-purple-100"
        >
          <ServerIcon className="w-4 h-4" />
          <span>{isEditingStorage ? 'Cancel Edit' : 'Edit Storage'}</span>
        </button>
        <button
          onClick={onCustomizeLogin}
          className="flex items-center justify-center space-x-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-100"
        >
          <PencilIcon className="w-4 h-4" />
          <span>Customize Login</span>
        </button>
        <button
          onClick={onSuspend}
          className="flex items-center justify-center space-x-2 bg-yellow-50 text-yellow-600 px-4 py-2 rounded-lg hover:bg-yellow-100"
        >
          <XCircleIcon className="w-4 h-4" />
          <span>Suspend</span>
        </button>
        <button
          onClick={onDelete}
          className="flex items-center justify-center space-x-2 bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100"
        >
          <TrashIcon className="w-4 h-4" />
          <span>Delete</span>
        </button>
      </div>
    </div>
  );
};

// Helper Components
const MetricCard: React.FC<{ title: string; value: string; subtitle: string; icon: any }> = ({ title, value, subtitle, icon: Icon }) => (
  <div className="bg-white rounded-xl p-6 border shadow-sm">
    <Icon className="w-8 h-8 text-indigo-600 mb-4" />
    <h3 className="text-sm font-medium text-gray-600">{title}</h3>
    <p className="text-3xl font-bold mt-2">{value}</p>
    <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
  </div>
);

const QuickActionCard: React.FC<{ title: string; description: string; action: string; onClick: () => void }> = ({ title, description, action, onClick }) => (
  <div className="bg-white rounded-xl p-6 border shadow-sm">
    <h3 className="font-bold text-lg mb-2">{title}</h3>
    <p className="text-gray-600 text-sm mb-4">{description}</p>
    <button
      onClick={onClick}
      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg font-semibold"
    >
      {action}
    </button>
  </div>
);

const SettingsCard: React.FC<{ title: string; description: string; icon: any; children: React.ReactNode }> = ({ title, description, icon: Icon, children }) => (
  <div className="bg-white rounded-xl p-6 border shadow-sm">
    <div className="flex items-center space-x-3 mb-4">
      <Icon className="w-6 h-6 text-indigo-600" />
      <div>
        <h3 className="font-bold">{title}</h3>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
    </div>
    {children}
  </div>
);

// Platform Settings Component with Edit/Save functionality
const PlatformSettingsView: React.FC<{ currentUser: User }> = ({ currentUser }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    defaultGradeScale: 'letter',
    platformName: 'SmartBase',
    supportEmail: 'support@smartbase.com',
    minPasswordLength: 8,
    sessionTimeout: 3600,
    maxUploadSize: 50,
    require2FA: true,
    enabledRegions: ['US', 'UK', 'EU', 'ASIA'],
    defaultFeeCategories: ['Tuition', 'Library', 'Sports', 'Transport', 'Lab']
  });

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch('http://localhost:5000/api/superadmin/settings/global', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...settings, updatedBy: currentUser.id })
      });
      const data = await response.json();
      if (data.success) {
        alert('Settings saved successfully!');
        setIsEditing(false);
      } else {
        alert('Failed to save settings');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Error saving settings');
    }
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Platform Settings</h2>
          <p className="text-gray-600">Configure global platform settings</p>
        </div>
        <div className="flex space-x-3">
          {isEditing ? (
            <>
              <button
                onClick={() => setIsEditing(false)}
                className="px-6 py-2 bg-gray-200 rounded-lg font-semibold hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center space-x-2 px-6 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700"
            >
              <PencilIcon className="w-5 h-5" />
              <span>Edit Settings</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Default Grade Scale */}
        <div className="bg-white rounded-xl p-6 border shadow-sm">
          <div className="flex items-center space-x-3 mb-4">
            <AcademicCapIcon className="w-6 h-6 text-indigo-600" />
            <div>
              <h3 className="font-bold">Default Grade Scale</h3>
              <p className="text-sm text-gray-600">Set the default grading system for new schools</p>
            </div>
          </div>
          <select
            value={settings.defaultGradeScale}
            onChange={(e) => setSettings({ ...settings, defaultGradeScale: e.target.value })}
            disabled={!isEditing}
            className="w-full px-4 py-2 border rounded-lg disabled:bg-gray-50 disabled:cursor-not-allowed"
          >
            <option value="letter">A-F Letter Grades</option>
            <option value="numeric">1-100 Numeric</option>
            <option value="passfail">Pass/Fail</option>
          </select>
        </div>

        {/* Platform Name */}
        <div className="bg-white rounded-xl p-6 border shadow-sm">
          <div className="flex items-center space-x-3 mb-4">
            <BuildingOfficeIcon className="w-6 h-6 text-indigo-600" />
            <div>
              <h3 className="font-bold">Platform Name</h3>
              <p className="text-sm text-gray-600">Customize platform name</p>
            </div>
          </div>
          <input
            type="text"
            value={settings.platformName}
            onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
            disabled={!isEditing}
            className="w-full px-4 py-2 border rounded-lg disabled:bg-gray-50 disabled:cursor-not-allowed"
            placeholder="Platform Name"
          />
        </div>

        {/* Support Email */}
        <div className="bg-white rounded-xl p-6 border shadow-sm">
          <div className="flex items-center space-x-3 mb-4">
            <ServerIcon className="w-6 h-6 text-indigo-600" />
            <div>
              <h3 className="font-bold">Support Email</h3>
              <p className="text-sm text-gray-600">Platform support contact</p>
            </div>
          </div>
          <input
            type="email"
            value={settings.supportEmail}
            onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
            disabled={!isEditing}
            className="w-full px-4 py-2 border rounded-lg disabled:bg-gray-50 disabled:cursor-not-allowed"
            placeholder="support@example.com"
          />
        </div>

        {/* Security Settings */}
        <div className="bg-white rounded-xl p-6 border shadow-sm">
          <div className="flex items-center space-x-3 mb-4">
            <LockClosedIcon className="w-6 h-6 text-indigo-600" />
            <div>
              <h3 className="font-bold">Security Settings</h3>
              <p className="text-sm text-gray-600">Configure security policies</p>
            </div>
          </div>
          <div className="space-y-3">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={settings.require2FA}
                onChange={(e) => setSettings({ ...settings, require2FA: e.target.checked })}
                disabled={!isEditing}
                className="rounded disabled:cursor-not-allowed"
              />
              <span>Require 2FA for all admins</span>
            </label>
            <div>
              <label className="text-sm text-gray-600">Min Password Length</label>
              <input
                type="number"
                value={settings.minPasswordLength}
                onChange={(e) => setSettings({ ...settings, minPasswordLength: parseInt(e.target.value) })}
                disabled={!isEditing}
                min="6"
                max="20"
                className="w-full px-4 py-2 border rounded-lg disabled:bg-gray-50 disabled:cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Session Timeout */}
        <div className="bg-white rounded-xl p-6 border shadow-sm">
          <div className="flex items-center space-x-3 mb-4">
            <ShieldCheckIcon className="w-6 h-6 text-indigo-600" />
            <div>
              <h3 className="font-bold">Session Timeout</h3>
              <p className="text-sm text-gray-600">Auto logout after inactivity (seconds)</p>
            </div>
          </div>
          <input
            type="number"
            value={settings.sessionTimeout}
            onChange={(e) => setSettings({ ...settings, sessionTimeout: parseInt(e.target.value) })}
            disabled={!isEditing}
            className="w-full px-4 py-2 border rounded-lg disabled:bg-gray-50 disabled:cursor-not-allowed"
            placeholder="3600"
          />
        </div>

        {/* Max Upload Size */}
        <div className="bg-white rounded-xl p-6 border shadow-sm">
          <div className="flex items-center space-x-3 mb-4">
            <ServerIcon className="w-6 h-6 text-indigo-600" />
            <div>
              <h3 className="font-bold">Max Upload Size</h3>
              <p className="text-sm text-gray-600">Maximum file upload size (MB)</p>
            </div>
          </div>
          <input
            type="number"
            value={settings.maxUploadSize}
            onChange={(e) => setSettings({ ...settings, maxUploadSize: parseInt(e.target.value) })}
            disabled={!isEditing}
            className="w-full px-4 py-2 border rounded-lg disabled:bg-gray-50 disabled:cursor-not-allowed"
            placeholder="50"
          />
        </div>
      </div>
    </div>
  );
};

// Branding Component with Image Upload and Edit/Save
const BrandingView: React.FC<{ currentUser: User }> = ({ currentUser }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [branding, setBranding] = useState({
    platformName: 'SmartBase',
    logoUrl: '',
    primaryColor: '#6366f1',
    secondaryColor: '#8b5cf6',
    faviconUrl: '',
    tagline: 'Smart Education Management',
    footerText: '© 2025 SmartBase. All rights reserved.',
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [faviconFile, setFaviconFile] = useState<File | null>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setLogoFile(e.target.files[0]);
      // Create preview
      const reader = new FileReader();
      reader.onload = (event) => {
        setBranding({ ...branding, logoUrl: event.target?.result as string });
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleFaviconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFaviconFile(e.target.files[0]);
      const reader = new FileReader();
      reader.onload = (event) => {
        setBranding({ ...branding, faviconUrl: event.target?.result as string });
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Upload files first if they exist
      let logoUrl = branding.logoUrl;
      let faviconUrl = branding.faviconUrl;

      if (logoFile) {
        const formData = new FormData();
        formData.append('file', logoFile);
        formData.append('type', 'logo');
        const uploadResponse = await fetch('http://localhost:5000/api/superadmin/upload/branding', {
          method: 'POST',
          body: formData
        });
        const uploadData = await uploadResponse.json();
        if (uploadData.success) {
          logoUrl = uploadData.data.url;
        }
      }

      if (faviconFile) {
        const formData = new FormData();
        formData.append('file', faviconFile);
        formData.append('type', 'favicon');
        const uploadResponse = await fetch('http://localhost:5000/api/superadmin/upload/branding', {
          method: 'POST',
          body: formData
        });
        const uploadData = await uploadResponse.json();
        if (uploadData.success) {
          faviconUrl = uploadData.data.url;
        }
      }

      // Save branding settings
      const response = await fetch('http://localhost:5000/api/superadmin/branding', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...branding, logoUrl, faviconUrl, updatedBy: currentUser.id })
      });
      const data = await response.json();
      if (data.success) {
        alert('Branding saved successfully!');
        setIsEditing(false);
        setLogoFile(null);
        setFaviconFile(null);
      } else {
        alert('Failed to save branding');
      }
    } catch (error) {
      console.error('Error saving branding:', error);
      alert('Error saving branding');
    }
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Platform Branding</h2>
          <p className="text-gray-600">Customize platform appearance and branding</p>
        </div>
        <div className="flex space-x-3">
          {isEditing ? (
            <>
              <button
                onClick={() => setIsEditing(false)}
                className="px-6 py-2 bg-gray-200 rounded-lg font-semibold hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400"
              >
                {saving ? 'Saving...' : 'Save Branding'}
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center space-x-2 px-6 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700"
            >
              <PencilIcon className="w-5 h-5" />
              <span>Edit Branding</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Logo Upload */}
        <div className="bg-white rounded-xl p-6 border shadow-sm">
          <h3 className="font-bold mb-4">Platform Logo</h3>
          <div className="space-y-4">
            {branding.logoUrl && (
              <div className="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center">
                <img src={branding.logoUrl} alt="Logo" className="max-h-28 max-w-full object-contain" />
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              disabled={!isEditing}
              className="w-full px-4 py-2 border rounded-lg disabled:bg-gray-50 disabled:cursor-not-allowed"
            />
            <p className="text-sm text-gray-500">Recommended: PNG or SVG, max 2MB</p>
          </div>
        </div>

        {/* Favicon Upload */}
        <div className="bg-white rounded-xl p-6 border shadow-sm">
          <h3 className="font-bold mb-4">Favicon</h3>
          <div className="space-y-4">
            {branding.faviconUrl && (
              <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                <img src={branding.faviconUrl} alt="Favicon" className="max-h-14 max-w-full object-contain" />
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleFaviconUpload}
              disabled={!isEditing}
              className="w-full px-4 py-2 border rounded-lg disabled:bg-gray-50 disabled:cursor-not-allowed"
            />
            <p className="text-sm text-gray-500">Recommended: 32x32px or 64x64px PNG/ICO</p>
          </div>
        </div>

        {/* Platform Name */}
        <div className="bg-white rounded-xl p-6 border shadow-sm">
          <h3 className="font-bold mb-4">Platform Name</h3>
          <input
            type="text"
            value={branding.platformName}
            onChange={(e) => setBranding({ ...branding, platformName: e.target.value })}
            disabled={!isEditing}
            className="w-full px-4 py-2 border rounded-lg disabled:bg-gray-50 disabled:cursor-not-allowed"
            placeholder="SmartBase"
          />
        </div>

        {/* Tagline */}
        <div className="bg-white rounded-xl p-6 border shadow-sm">
          <h3 className="font-bold mb-4">Tagline</h3>
          <input
            type="text"
            value={branding.tagline}
            onChange={(e) => setBranding({ ...branding, tagline: e.target.value })}
            disabled={!isEditing}
            className="w-full px-4 py-2 border rounded-lg disabled:bg-gray-50 disabled:cursor-not-allowed"
            placeholder="Smart Education Management"
          />
        </div>

        {/* Primary Color */}
        <div className="bg-white rounded-xl p-6 border shadow-sm">
          <h3 className="font-bold mb-4">Primary Color</h3>
          <div className="flex items-center space-x-4">
            <input
              type="color"
              value={branding.primaryColor}
              onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
              disabled={!isEditing}
              className="w-20 h-12 rounded-lg disabled:cursor-not-allowed"
            />
            <input
              type="text"
              value={branding.primaryColor}
              onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
              disabled={!isEditing}
              className="flex-1 px-4 py-2 border rounded-lg disabled:bg-gray-50 disabled:cursor-not-allowed"
              placeholder="#6366f1"
            />
          </div>
        </div>

        {/* Secondary Color */}
        <div className="bg-white rounded-xl p-6 border shadow-sm">
          <h3 className="font-bold mb-4">Secondary Color</h3>
          <div className="flex items-center space-x-4">
            <input
              type="color"
              value={branding.secondaryColor}
              onChange={(e) => setBranding({ ...branding, secondaryColor: e.target.value })}
              disabled={!isEditing}
              className="w-20 h-12 rounded-lg disabled:cursor-not-allowed"
            />
            <input
              type="text"
              value={branding.secondaryColor}
              onChange={(e) => setBranding({ ...branding, secondaryColor: e.target.value })}
              disabled={!isEditing}
              className="flex-1 px-4 py-2 border rounded-lg disabled:bg-gray-50 disabled:cursor-not-allowed"
              placeholder="#8b5cf6"
            />
          </div>
        </div>

        {/* Footer Text */}
        <div className="bg-white rounded-xl p-6 border shadow-sm lg:col-span-2">
          <h3 className="font-bold mb-4">Footer Text</h3>
          <input
            type="text"
            value={branding.footerText}
            onChange={(e) => setBranding({ ...branding, footerText: e.target.value })}
            disabled={!isEditing}
            className="w-full px-4 py-2 border rounded-lg disabled:bg-gray-50 disabled:cursor-not-allowed"
            placeholder="© 2025 SmartBase. All rights reserved."
          />
        </div>
      </div>

      {/* Preview */}
      <div className="bg-white rounded-xl p-6 border shadow-sm">
        <h3 className="font-bold mb-4">Preview</h3>
        <div className="border-2 border-dashed rounded-lg p-8" style={{ backgroundColor: `${branding.primaryColor}10` }}>
          <div className="flex items-center space-x-4 mb-4">
            {branding.logoUrl && <img src={branding.logoUrl} alt="Logo Preview" className="h-12" />}
            <div>
              <h2 className="text-2xl font-bold" style={{ color: branding.primaryColor }}>{branding.platformName}</h2>
              <p className="text-gray-600">{branding.tagline}</p>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t">
            <p className="text-sm text-gray-500 text-center">{branding.footerText}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Old CreateSchoolModal removed - now using SchoolCreationModal from components/superadmin/SchoolCreationModal.tsx

export default CompleteSuperAdminDashboard;
