import React, { useState, useEffect } from 'react';
import {
  ClipboardDocumentListIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ArrowPathIcon,
  UserIcon,
  ClockIcon,
  DocumentTextIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline';
import { collection, getDocs, query, where, orderBy as firestoreOrderBy, limit, Timestamp, startAfter } from 'firebase/firestore';
import { db } from '../../src/config/firebase';

interface AdvancedAuditLogsProps {
  currentUser: any;
}

interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userRole: 'superAdmin' | 'admin' | 'teacher' | 'student' | 'parent' | 'staff' | 'regOperator';
  schoolId?: string;
  schoolName?: string;
  action: string;
  actionType: 'login' | 'logout' | 'create' | 'update' | 'delete' | 'view' | 'export' | 'security' | 'config' | 'other';
  targetResource?: string;
  targetResourceId?: string;
  details?: string;
  ipAddress?: string;
  userAgent?: string;
  timestamp: string;
  status: 'success' | 'failed' | 'warning';
}

const AdvancedAuditLogs: React.FC<AdvancedAuditLogsProps> = ({ currentUser }) => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    role: 'all',
    actionType: 'all',
    status: 'all',
    dateFrom: '',
    dateTo: '',
    schoolId: 'all'
  });
  const [schools, setSchools] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalLogs: 0,
    todayLogs: 0,
    loginCount: 0,
    logoutCount: 0,
    failedAttempts: 0,
    activeUsers: 0
  });
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const logsPerPage = 50;

  useEffect(() => {
    fetchSchools();
    fetchAuditLogs();
    fetchStats();
  }, []);

  useEffect(() => {
    fetchAuditLogs();
  }, [filters, page]);

  const fetchSchools = async () => {
    try {
      const schoolsSnapshot = await getDocs(collection(db, 'schools'));
      const schoolsList = schoolsSnapshot.docs.map(doc => ({
        id: doc.id,
        name: doc.data().name || 'Unnamed School'
      }));
      setSchools(schoolsList);
    } catch (error) {
      console.error('Error fetching schools:', error);
    }
  };

  const fetchAuditLogs = async () => {
    setLoading(true);
    try {
      let logsQuery = query(
        collection(db, 'audit_logs'),
        firestoreOrderBy('timestamp', 'desc'),
        limit(logsPerPage)
      );

      // Apply filters
      if (filters.role !== 'all') {
        logsQuery = query(logsQuery, where('userRole', '==', filters.role));
      }

      if (filters.actionType !== 'all') {
        logsQuery = query(logsQuery, where('actionType', '==', filters.actionType));
      }

      if (filters.status !== 'all') {
        logsQuery = query(logsQuery, where('status', '==', filters.status));
      }

      if (filters.schoolId !== 'all') {
        logsQuery = query(logsQuery, where('schoolId', '==', filters.schoolId));
      }

      if (filters.dateFrom) {
        const fromDate = new Date(filters.dateFrom);
        logsQuery = query(logsQuery, where('timestamp', '>=', Timestamp.fromDate(fromDate)));
      }

      if (filters.dateTo) {
        const toDate = new Date(filters.dateTo);
        toDate.setHours(23, 59, 59, 999);
        logsQuery = query(logsQuery, where('timestamp', '<=', Timestamp.fromDate(toDate)));
      }

      const logsSnapshot = await getDocs(logsQuery);
      
      let logsList = logsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp?.toDate?.()?.toISOString() || new Date().toISOString()
      })) as AuditLog[];

      // Apply search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        logsList = logsList.filter(log =>
          log.userName?.toLowerCase().includes(query) ||
          log.userEmail?.toLowerCase().includes(query) ||
          log.action?.toLowerCase().includes(query) ||
          log.schoolName?.toLowerCase().includes(query) ||
          log.targetResource?.toLowerCase().includes(query)
        );
      }

      setLogs(logsList);
      setHasMore(logsSnapshot.docs.length === logsPerPage);
    } catch (error) {
      console.error('Error fetching audit logs:', error);
      setLogs([]);
    }
    setLoading(false);
  };

  const fetchStats = async () => {
    try {
      const allLogsSnapshot = await getDocs(collection(db, 'audit_logs'));
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayTimestamp = Timestamp.fromDate(today);

      const todayLogsQuery = query(
        collection(db, 'audit_logs'),
        where('timestamp', '>=', todayTimestamp)
      );
      const todayLogsSnapshot = await getDocs(todayLogsQuery);

      const loginLogs = allLogsSnapshot.docs.filter(doc => doc.data().actionType === 'login');
      const logoutLogs = allLogsSnapshot.docs.filter(doc => doc.data().actionType === 'logout');
      const failedLogs = allLogsSnapshot.docs.filter(doc => doc.data().status === 'failed');

      // Calculate active users (logged in within last 24 hours)
      const oneDayAgo = new Date();
      oneDayAgo.setDate(oneDayAgo.getDate() - 1);
      const recentLoginsQuery = query(
        collection(db, 'audit_logs'),
        where('actionType', '==', 'login'),
        where('timestamp', '>=', Timestamp.fromDate(oneDayAgo))
      );
      const recentLoginsSnapshot = await getDocs(recentLoginsQuery);
      const uniqueUsers = new Set(recentLoginsSnapshot.docs.map(doc => doc.data().userId));

      setStats({
        totalLogs: allLogsSnapshot.size,
        todayLogs: todayLogsSnapshot.size,
        loginCount: loginLogs.length,
        logoutCount: logoutLogs.length,
        failedAttempts: failedLogs.length,
        activeUsers: uniqueUsers.size
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleResetFilters = () => {
    setFilters({
      role: 'all',
      actionType: 'all',
      status: 'all',
      dateFrom: '',
      dateTo: '',
      schoolId: 'all'
    });
    setSearchQuery('');
    setPage(1);
  };

  const getActionTypeColor = (type: string) => {
    switch (type) {
      case 'login':
        return 'bg-green-100 text-green-700';
      case 'logout':
        return 'bg-gray-100 text-gray-700';
      case 'create':
        return 'bg-blue-100 text-blue-700';
      case 'update':
        return 'bg-yellow-100 text-yellow-700';
      case 'delete':
        return 'bg-red-100 text-red-700';
      case 'security':
        return 'bg-purple-100 text-purple-700';
      case 'export':
        return 'bg-indigo-100 text-indigo-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'text-green-600';
      case 'failed':
        return 'text-red-600';
      case 'warning':
        return 'text-yellow-600';
      default:
        return 'text-gray-600';
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'superAdmin':
        return 'bg-purple-100 text-purple-700';
      case 'admin':
        return 'bg-blue-100 text-blue-700';
      case 'teacher':
        return 'bg-green-100 text-green-700';
      case 'student':
        return 'bg-yellow-100 text-yellow-700';
      case 'parent':
        return 'bg-pink-100 text-pink-700';
      case 'staff':
        return 'bg-orange-100 text-orange-700';
      case 'regOperator':
        return 'bg-cyan-100 text-cyan-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const formatRole = (role: string) => {
    const roleMap: Record<string, string> = {
      superAdmin: 'Super Admin',
      admin: 'Admin',
      teacher: 'Teacher',
      student: 'Student',
      parent: 'Parent',
      staff: 'Staff',
      regOperator: 'Registration Operator'
    };
    return roleMap[role] || role;
  };

  const exportLogs = () => {
    const csv = [
      ['Timestamp', 'User', 'Email', 'Role', 'School', 'Action', 'Type', 'Status', 'IP Address'].join(','),
      ...logs.map(log => [
        new Date(log.timestamp).toLocaleString(),
        log.userName,
        log.userEmail,
        formatRole(log.userRole),
        log.schoolName || 'N/A',
        log.action,
        log.actionType,
        log.status,
        log.ipAddress || 'N/A'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-blue-600 rounded-xl p-6 text-white">
        <div className="flex items-center space-x-3 mb-2">
          <ClipboardDocumentListIcon className="w-8 h-8" />
          <h1 className="text-3xl font-bold">Advanced Audit Logs</h1>
        </div>
        <p className="text-indigo-100">Comprehensive tracking of all system activities and user actions</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard title="Total Logs" value={stats.totalLogs} color="blue" />
        <StatCard title="Today's Logs" value={stats.todayLogs} color="green" />
        <StatCard title="Total Logins" value={stats.loginCount} color="purple" />
        <StatCard title="Total Logouts" value={stats.logoutCount} color="gray" />
        <StatCard title="Failed Attempts" value={stats.failedAttempts} color="red" />
        <StatCard title="Active Users" value={stats.activeUsers} color="indigo" />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 shadow-lg border">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold flex items-center">
            <FunnelIcon className="w-5 h-5 mr-2" />
            Filters & Search
          </h2>
          <div className="flex space-x-2">
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 text-sm font-medium"
            >
              Reset Filters
            </button>
            <button
              onClick={exportLogs}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium"
            >
              Export CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Search */}
          <div className="lg:col-span-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <div className="relative">
              <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by user name, email, action, school..."
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Role Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">User Role</label>
            <select
              value={filters.role}
              onChange={(e) => setFilters({ ...filters, role: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Roles</option>
              <option value="superAdmin">Super Admin</option>
              <option value="admin">Admin</option>
              <option value="teacher">Teacher</option>
              <option value="student">Student</option>
              <option value="parent">Parent</option>
              <option value="staff">Staff</option>
              <option value="regOperator">Registration Operator</option>
            </select>
          </div>

          {/* Action Type Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Action Type</label>
            <select
              value={filters.actionType}
              onChange={(e) => setFilters({ ...filters, actionType: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Actions</option>
              <option value="login">Login</option>
              <option value="logout">Logout</option>
              <option value="create">Create</option>
              <option value="update">Update</option>
              <option value="delete">Delete</option>
              <option value="view">View</option>
              <option value="export">Export</option>
              <option value="security">Security</option>
              <option value="config">Configuration</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Statuses</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
              <option value="warning">Warning</option>
            </select>
          </div>

          {/* School Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">School</label>
            <select
              value={filters.schoolId}
              onChange={(e) => setFilters({ ...filters, schoolId: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Schools</option>
              {schools.map(school => (
                <option key={school.id} value={school.id}>{school.name}</option>
              ))}
            </select>
          </div>

          {/* Date From */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date From</label>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Date To */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date To</label>
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Refresh Button */}
          <div className="flex items-end">
            <button
              onClick={fetchAuditLogs}
              disabled={loading}
              className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium flex items-center justify-center space-x-2"
            >
              <ArrowPathIcon className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-xl shadow-lg border overflow-hidden">
        <div className="p-4 bg-gray-50 border-b">
          <h2 className="font-bold">
            Audit Logs ({logs.length} {hasMore && '+'})
          </h2>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <ArrowPathIcon className="w-12 h-12 animate-spin mx-auto text-indigo-600 mb-3" />
            <p className="text-gray-600">Loading audit logs...</p>
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-12">
            <DocumentTextIcon className="w-16 h-16 mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500">No audit logs found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Timestamp</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">School</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">
                      <div className="flex items-center space-x-2">
                        <ClockIcon className="w-4 h-4 text-gray-400" />
                        <div>
                          <div className="font-medium">{new Date(log.timestamp).toLocaleDateString()}</div>
                          <div className="text-xs text-gray-500">{new Date(log.timestamp).toLocaleTimeString()}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex items-center space-x-2">
                        <UserIcon className="w-4 h-4 text-gray-400" />
                        <div>
                          <div className="font-medium">{log.userName}</div>
                          <div className="text-xs text-gray-500">{log.userEmail}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getRoleBadgeColor(log.userRole)}`}>
                        {formatRole(log.userRole)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {log.schoolName || <span className="text-gray-400">N/A</span>}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="font-medium">{log.action}</div>
                      {log.targetResource && (
                        <div className="text-xs text-gray-500">{log.targetResource}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getActionTypeColor(log.actionType)}`}>
                        {log.actionType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`font-semibold ${getStatusColor(log.status)}`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm font-mono text-xs">
                      {log.ipAddress || <span className="text-gray-400">N/A</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: number; color: string }> = ({ title, value, color }) => {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-50 border-blue-200 text-blue-700',
    green: 'bg-green-50 border-green-200 text-green-700',
    purple: 'bg-purple-50 border-purple-200 text-purple-700',
    gray: 'bg-gray-50 border-gray-200 text-gray-700',
    red: 'bg-red-50 border-red-200 text-red-700',
    indigo: 'bg-indigo-50 border-indigo-200 text-indigo-700'
  };

  return (
    <div className={`rounded-xl p-4 border-2 ${colorClasses[color]}`}>
      <p className="text-2xl font-bold">{value.toLocaleString()}</p>
      <p className="text-xs font-medium mt-1">{title}</p>
    </div>
  );
};

export default AdvancedAuditLogs;
