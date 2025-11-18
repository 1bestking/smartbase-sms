import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import ActivityLog from './ActivityLog';
import UserManagement from './UserManagement';
import FeeManagement from './FeeManagement';
import PaymentManager from './PaymentManager';
import DocumentManagement from './DocumentManagement';
import AttendanceManagement from './AttendanceManagement';
import ReceiptsViewer from './ReceiptsViewer';

export const RegistrationOperatorDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'activity' | 'fees' | 'payments' | 'documents' | 'attendance' | 'receipts'>('overview');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [initialUserFilter, setInitialUserFilter] = useState<string>('all');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStudents: 0,
    totalTeachers: 0,
    totalParents: 0,
    totalStaff: 0,
    pendingDocuments: 0,
    recentPayments: 0,
  });

  if (!user) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading...</div>
      </div>
    );
  }

  const permissions = user.operatorPermissions || [];

  // Check if operator has specific permission
  const hasPermission = (permission: string) => {
    return permissions.includes(permission) || permissions.includes('all');
  };

  // Load dashboard statistics
  useEffect(() => {
    const loadStats = async () => {
      if (!user?.schoolId) return;

      try {
        const { collection, query, where, getDocs } = await import('firebase/firestore');
        const { db } = await import('../../config/firebase');

        // Get all users
        const usersRef = collection(db, 'users');
        const usersQuery = query(usersRef, where('schoolId', '==', user.schoolId));
        const usersSnapshot = await getDocs(usersQuery);
        const usersData = usersSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));

        // Count by role
        const students = usersData.filter((u: any) => u.role === 'student').length;
        const teachers = usersData.filter((u: any) => u.role === 'teacher').length;
        const parents = usersData.filter((u: any) => u.role === 'parent').length;
        const staffMembers = usersData.filter((u: any) => u.role === 'staff').length;

        // Get pending documents
        const docsRef = collection(db, 'documents');
        const docsQuery = query(
          docsRef,
          where('schoolId', '==', user.schoolId),
          where('status', '==', 'pending')
        );
        const docsSnapshot = await getDocs(docsQuery);

        // Get recent payments (last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const paymentsRef = collection(db, 'payments');
        const paymentsQuery = query(
          paymentsRef,
          where('schoolId', '==', user.schoolId)
        );
        const paymentsSnapshot = await getDocs(paymentsQuery);
        const recentPaymentsCount = paymentsSnapshot.docs.filter((doc: any) => {
          const createdAt = doc.data().createdAt?.toDate();
          return createdAt && createdAt >= sevenDaysAgo;
        }).length;

        setStats({
          totalUsers: usersData.length,
          totalStudents: students,
          totalTeachers: teachers,
          totalParents: parents,
          totalStaff: staffMembers,
          pendingDocuments: docsSnapshot.size,
          recentPayments: recentPaymentsCount,
        });
      } catch (error) {
        console.error('Error loading stats:', error);
      }
    };

    loadStats();
  }, [user?.schoolId]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Registration Operator Dashboard</h2>
          <p className="text-gray-600 mt-1">Operator ID: {user.loginId}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-600">Logged in as</p>
          <p className="font-semibold">{user.firstName} {user.lastName}</p>
        </div>
      </div>

      {/* Warning if no permissions */}
      {permissions.length === 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">
            You do not have any permissions assigned. Please contact your administrator.
          </p>
        </div>
      )}

      {/* Operator Profile Card */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Your Profile</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Name</p>
            <p className="font-medium text-lg">{user.firstName} {user.lastName}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Email</p>
            <p className="font-medium">{user.email}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Login ID</p>
            <p className="font-medium font-mono bg-gray-100 px-2 py-1 rounded">{user.loginId}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Role</p>
            <p className="font-medium capitalize">Registration Operator</p>
          </div>
          {user.phoneNumber && (
            <div>
              <p className="text-sm text-gray-600">Phone Number</p>
              <p className="font-medium">{user.phoneNumber}</p>
            </div>
          )}
          <div>
            <p className="text-sm text-gray-600">School ID</p>
            <p className="font-medium font-mono text-sm">{user.schoolId}</p>
          </div>
        </div>
      </div>

      {/* Permissions Card */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Your Permissions</h3>
        {permissions.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {permissions.map((permission) => (
              <div
                key={permission}
                className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg p-3"
              >
                <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="text-sm font-medium text-green-900 capitalize">
                  {permission.replace(/_/g, ' ')}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-600">No permissions assigned</p>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-6 py-3 text-sm font-medium border-b-2 ${
                activeTab === 'overview'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Quick Actions
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`px-6 py-3 text-sm font-medium border-b-2 ${
                activeTab === 'users'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              User Management
            </button>
            <button
              onClick={() => setActiveTab('activity')}
              className={`px-6 py-3 text-sm font-medium border-b-2 ${
                activeTab === 'activity'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              My Activity
            </button>
            {hasPermission('manage_fees') && (
              <button
                onClick={() => setActiveTab('fees')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'fees'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Fee Management
              </button>
            )}
            {hasPermission('view_payments') && (
              <button
                onClick={() => setActiveTab('payments')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'payments'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Payment Manager
              </button>
            )}
            {hasPermission('manage_documents') && (
              <button
                onClick={() => setActiveTab('documents')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'documents'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Documents
              </button>
            )}
            {hasPermission('manage_attendance') && (
              <button
                onClick={() => setActiveTab('attendance')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'attendance'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Attendance
              </button>
            )}
            {hasPermission('view_payments') && (
              <button
                onClick={() => setActiveTab('receipts')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'receipts'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Receipts
              </button>
            )}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Statistics Cards */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Dashboard Overview</h3>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-6 text-white shadow-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-100 text-sm font-medium">Total Users</p>
                        <p className="text-3xl font-bold mt-2">{stats.totalUsers}</p>
                      </div>
                      <svg className="w-12 h-12 text-blue-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                    <div className="mt-4 flex items-center text-sm text-blue-100">
                      <span>{stats.totalStudents} students, {stats.totalTeachers} teachers</span>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-6 text-white shadow-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-green-100 text-sm font-medium">Students</p>
                        <p className="text-3xl font-bold mt-2">{stats.totalStudents}</p>
                      </div>
                      <svg className="w-12 h-12 text-green-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                    </div>
                    <div className="mt-4 text-sm text-green-100">
                      Enrolled this year
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg p-6 text-white shadow-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-purple-100 text-sm font-medium">Pending Documents</p>
                        <p className="text-3xl font-bold mt-2">{stats.pendingDocuments}</p>
                      </div>
                      <svg className="w-12 h-12 text-purple-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="mt-4 text-sm text-purple-100">
                      Awaiting verification
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg p-6 text-white shadow-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-orange-100 text-sm font-medium">Recent Payments</p>
                        <p className="text-3xl font-bold mt-2">{stats.recentPayments}</p>
                      </div>
                      <svg className="w-12 h-12 text-orange-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                    <div className="mt-4 text-sm text-orange-100">
                      Last 7 days
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {hasPermission('create_users') && (
                  <button 
                    onClick={() => setShowCreateModal(true)}
                    className="p-4 border-2 border-blue-200 rounded-lg hover:bg-blue-50 text-left transition-colors"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                      </svg>
                      <div className="text-blue-600 font-semibold">Register New User</div>
                    </div>
                    <div className="text-sm text-gray-600">Create student, teacher, parent, or staff accounts</div>
                  </button>
                )}

                {hasPermission('manage_students') && (
                  <button 
                    onClick={() => {
                      setInitialUserFilter('student');
                      setActiveTab('users');
                    }}
                    className="p-4 border-2 border-green-200 rounded-lg hover:bg-green-50 text-left transition-colors"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                      <div className="text-green-600 font-semibold">Manage Students</div>
                    </div>
                    <div className="text-sm text-gray-600">View, edit, and manage student records</div>
                  </button>
                )}

                {hasPermission('view_payments') && (
                  <button onClick={() => setActiveTab('payments')} className="p-4 border-2 border-purple-200 rounded-lg hover:bg-purple-50 text-left transition-colors">
                    <div className="flex items-center gap-3 mb-2">
                      <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      <div className="text-purple-600 font-semibold">Payment Manager</div>
                    </div>
                    <div className="text-sm text-gray-600">Record and manage student payments</div>
                  </button>
                )}

                {hasPermission('manage_fees') && (
                  <button onClick={() => setActiveTab('fees')} className="p-4 border-2 border-yellow-200 rounded-lg hover:bg-yellow-50 text-left transition-colors">
                    <div className="flex items-center gap-3 mb-2">
                      <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div className="text-yellow-600 font-semibold">Manage Fees</div>
                    </div>
                    <div className="text-sm text-gray-600">Create and manage school fee definitions</div>
                  </button>
                )}

                {hasPermission('manage_attendance') && (
                  <button 
                    onClick={() => setActiveTab('attendance')}
                    className="p-4 border-2 border-orange-200 rounded-lg hover:bg-orange-50 text-left transition-colors"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                      </svg>
                      <div className="text-orange-600 font-semibold">Manage Attendance</div>
                    </div>
                    <div className="text-sm text-gray-600">Record and manage student attendance</div>
                  </button>
                )}

                {hasPermission('generate_reports') && (
                  <button className="p-4 border-2 border-indigo-200 rounded-lg hover:bg-indigo-50 text-left transition-colors">
                    <div className="flex items-center gap-3 mb-2">
                      <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <div className="text-indigo-600 font-semibold">Generate Reports</div>
                    </div>
                    <div className="text-sm text-gray-600">Create and download system reports</div>
                  </button>
                )}

                {hasPermission('manage_documents') && (
                  <button onClick={() => setActiveTab('documents')} className="p-4 border-2 border-teal-200 rounded-lg hover:bg-teal-50 text-left transition-colors">
                    <div className="flex items-center gap-3 mb-2">
                      <svg className="w-6 h-6 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                      </svg>
                      <div className="text-teal-600 font-semibold">Document Management</div>
                    </div>
                    <div className="text-sm text-gray-600">Upload and manage student & staff documents</div>
                  </button>
                )}
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <UserManagement initialFilter={initialUserFilter} onFilterChange={() => setInitialUserFilter('all')} />
          )}

          {activeTab === 'activity' && (
            <ActivityLog />
          )}

          {activeTab === 'fees' && hasPermission('manage_fees') && (
            <FeeManagement />
          )}

          {activeTab === 'payments' && hasPermission('view_payments') && (
            <PaymentManager />
          )}

          {activeTab === 'documents' && hasPermission('manage_documents') && (
            <DocumentManagement />
          )}

          {activeTab === 'attendance' && hasPermission('manage_attendance') && (
            <AttendanceManagement />
          )}

          {activeTab === 'receipts' && hasPermission('view_payments') && (
            <ReceiptsViewer />
          )}
        </div>
      </div>

      {/* Create User Modal */}
      <CreateUserModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={() => {
          setShowCreateModal(false);
          if (activeTab === 'users') {
            // Modal will trigger refresh in UserManagement
          }
        }}
      />

      {/* Information Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex gap-3">
          <svg className="w-6 h-6 text-blue-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <div>
            <h4 className="font-semibold text-blue-900 mb-1">About Your Role</h4>
            <p className="text-sm text-blue-800">
              As a Registration Operator, you have been assigned specific permissions to manage school operations. 
              All your actions are logged for audit purposes using your unique Login ID. 
              If you need additional permissions, please contact your school administrator.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegistrationOperatorDashboard;
