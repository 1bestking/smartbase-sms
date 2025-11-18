import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { collection, query, getDocs, doc, updateDoc, addDoc, deleteDoc, Timestamp } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { School } from '../../types';
import { SchoolCreationModal } from './SchoolCreationModal';
import { UserManagement } from './UserManagement';
import { AnnouncementsManagement } from './AnnouncementsManagement';
import { SystemHealth } from './SystemHealth';
import { FeatureFlags } from './FeatureFlags';
import { SettingsHub } from './SettingsHub';
import { SupportTickets } from './SupportTickets';
import { AnalyticsDashboard } from './AnalyticsDashboard';
import { AdvancedManagement } from './AdvancedManagement';
import { showToast } from '../../utils/toast';

export const SuperAdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'schools' | 'users' | 'announcements' | 'tickets' | 'health' | 'features' | 'settings' | 'advanced' | 'analytics'>('overview');
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null);

  useEffect(() => {
    fetchSchools();
  }, []);

  const fetchSchools = async () => {
    try {
      setLoading(true);
      const schoolsRef = collection(db, 'schools');
      const q = query(schoolsRef);
      const querySnapshot = await getDocs(q);

      const schoolsData: School[] = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as School[];

      setSchools(schoolsData);
    } catch (err: any) {
      console.error('Error fetching schools:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredSchools = schools.filter((school) => {
    const matchesSearch = school.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         school.principal.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || school.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'Active':
        return 'bg-green-100 text-green-800';
      case 'Inactive':
        return 'bg-yellow-100 text-yellow-800';
      case 'Blocked':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleStatusChange = async (schoolId: string, newStatus: 'Active' | 'Inactive' | 'Blocked') => {
    try {
      const schoolRef = doc(db, 'schools', schoolId);
      await updateDoc(schoolRef, { status: newStatus });
      
      // Update local state
      setSchools(schools.map(s => 
        s.id === schoolId ? { ...s, status: newStatus } : s
      ));
    } catch (err: any) {
      console.error('Error updating school status:', err);
      alert('Failed to update school status: ' + err.message);
    }
  };

  const handleDeleteSchool = async (schoolId: string) => {
    if (!window.confirm('Are you sure you want to delete this school? This action cannot be undone.')) {
      return;
    }

    try {
      await deleteDoc(doc(db, 'schools', schoolId));
      setSchools(schools.filter(s => s.id !== schoolId));
    } catch (err: any) {
      console.error('Error deleting school:', err);
      alert('Failed to delete school: ' + err.message);
    }
  };

  const totalStats = {
    totalSchools: schools.length,
    activeSchools: schools.filter(s => s.status === 'Active').length,
    totalStudents: schools.reduce((sum, s) => sum + (s.studentCount || 0), 0),
    totalTeachers: schools.reduce((sum, s) => sum + (s.teacherCount || 0), 0),
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Super Admin Dashboard</h1>
            <p className="text-gray-600 mt-1">Platform-wide school management</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">Logged in as</p>
            <p className="font-semibold">{user?.firstName} {user?.lastName}</p>
            <span className="inline-block mt-1 px-3 py-1 bg-purple-100 text-purple-800 text-xs font-semibold rounded-full">
              SUPER ADMIN
            </span>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Schools</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{totalStats.totalSchools}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Schools</p>
                <p className="text-3xl font-bold text-green-600 mt-2">{totalStats.activeSchools}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Students</p>
                <p className="text-3xl font-bold text-purple-600 mt-2">{totalStats.totalStudents.toLocaleString()}</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-lg">
                <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Teachers</p>
                <p className="text-3xl font-bold text-orange-600 mt-2">{totalStats.totalTeachers.toLocaleString()}</p>
              </div>
              <div className="bg-orange-100 p-3 rounded-lg">
                <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'overview'
                    ? 'border-purple-600 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('schools')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'schools'
                    ? 'border-purple-600 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Manage Schools
              </button>
              <button
                onClick={() => setActiveTab('users')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'users'
                    ? 'border-purple-600 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Manage Users
              </button>
              <button
                onClick={() => setActiveTab('announcements')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'announcements'
                    ? 'border-purple-600 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Announcements
              </button>
              <button
                onClick={() => setActiveTab('tickets')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'tickets'
                    ? 'border-purple-600 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Support Tickets
              </button>
              <button
                onClick={() => setActiveTab('health')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'health'
                    ? 'border-purple-600 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                System Health
              </button>
              <button
                onClick={() => setActiveTab('features')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'features'
                    ? 'border-purple-600 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Feature Flags
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'settings'
                    ? 'border-purple-600 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Settings
              </button>
              <button
                onClick={() => setActiveTab('advanced')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'advanced'
                    ? 'border-purple-600 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Advanced
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'analytics'
                    ? 'border-purple-600 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Analytics
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold">Platform Overview</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border rounded-lg p-4">
                    <h4 className="font-semibold mb-3">School Status Distribution</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Active</span>
                        <span className="text-sm font-semibold text-green-600">
                          {schools.filter(s => s.status === 'Active').length}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Inactive</span>
                        <span className="text-sm font-semibold text-yellow-600">
                          {schools.filter(s => s.status === 'Inactive').length}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Blocked</span>
                        <span className="text-sm font-semibold text-red-600">
                          {schools.filter(s => s.status === 'Blocked').length}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h4 className="font-semibold mb-3">Platform Metrics</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Avg Students/School</span>
                        <span className="text-sm font-semibold">
                          {schools.length > 0 ? Math.round(totalStats.totalStudents / schools.length) : 0}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Avg Teachers/School</span>
                        <span className="text-sm font-semibold">
                          {schools.length > 0 ? Math.round(totalStats.totalTeachers / schools.length) : 0}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Student/Teacher Ratio</span>
                        <span className="text-sm font-semibold">
                          {totalStats.totalTeachers > 0 ? Math.round(totalStats.totalStudents / totalStats.totalTeachers) : 0}:1
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-semibold text-blue-900 mb-2">Super Admin Capabilities</h4>
                  <ul className="space-y-1 text-sm text-blue-800">
                    <li>✓ Create and manage all schools on the platform</li>
                    <li>✓ Activate, deactivate, or block schools</li>
                    <li>✓ View platform-wide analytics and statistics</li>
                    <li>✓ Access to all school data and audit logs</li>
                    <li>✓ Create school admins and assign them to schools</li>
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'schools' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Manage Schools</h3>
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Create New School
                  </button>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Search Schools</label>
                    <input
                      type="text"
                      placeholder="Search by name or principal..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Filter by Status</label>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="all">All Status</option>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Blocked">Blocked</option>
                    </select>
                  </div>
                </div>

                {/* Schools Table */}
                <div className="bg-white border rounded-lg overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">School</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Principal</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Students</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Teachers</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {loading ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                            Loading schools...
                          </td>
                        </tr>
                      ) : filteredSchools.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                            No schools found
                          </td>
                        </tr>
                      ) : (
                        filteredSchools.map((school) => (
                          <tr key={school.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4">
                              <div className="font-medium text-gray-900">{school.name}</div>
                              <div className="text-sm text-gray-500">{school.address}</div>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-500">{school.principal}</td>
                            <td className="px-6 py-4 text-sm text-gray-900">{school.studentCount || 0}</td>
                            <td className="px-6 py-4 text-sm text-gray-900">{school.teacherCount || 0}</td>
                            <td className="px-6 py-4">
                              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeColor(school.status)}`}>
                                {school.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right text-sm font-medium space-x-2">
                              <button
                                onClick={() => {
                                  setSelectedSchool(school);
                                  setShowEditModal(true);
                                }}
                                className="text-purple-600 hover:text-purple-900"
                              >
                                Edit
                              </button>
                              {school.status === 'Active' ? (
                                <button
                                  onClick={() => handleStatusChange(school.id, 'Blocked')}
                                  className="text-red-600 hover:text-red-900"
                                >
                                  Block
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleStatusChange(school.id, 'Active')}
                                  className="text-green-600 hover:text-green-900"
                                >
                                  Activate
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteSchool(school.id)}
                                className="text-red-600 hover:text-red-900"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'users' && <UserManagement />}

            {activeTab === 'announcements' && <AnnouncementsManagement />}

            {activeTab === 'tickets' && <SupportTickets />}

            {activeTab === 'health' && <SystemHealth />}

            {activeTab === 'features' && <FeatureFlags />}

            {activeTab === 'settings' && <SettingsHub />}

            {activeTab === 'advanced' && <AdvancedManagement />}

            {activeTab === 'analytics' && <AnalyticsDashboard />}
          </div>
        </div>
      </div>
      
      {/* School Creation Modal */}
      <SchoolCreationModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={() => {
          fetchSchools();
          showToast.success('School created successfully!');
        }}
      />
    </div>
  );
};

export default SuperAdminDashboard;
