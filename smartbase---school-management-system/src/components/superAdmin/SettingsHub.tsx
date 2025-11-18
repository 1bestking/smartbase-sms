import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../../config/firebase';

interface AuditLog {
  id: string;
  action: string;
  user: string;
  school: string;
  timestamp: any;
  details: string;
}

export const SettingsHub: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'platform' | 'audit' | 'security'>('platform');
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeSubTab === 'audit') {
      fetchAuditLogs();
    }
  }, [activeSubTab]);

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      // In production, this would fetch real audit logs
      // For now, we'll use mock data
      const mockLogs: AuditLog[] = [
        { id: '1', action: 'School Created', user: 'Super Admin', school: 'Demo School', timestamp: new Date(), details: 'Created new school with 500 students' },
        { id: '2', action: 'User Deleted', user: 'Super Admin', school: 'Test Academy', timestamp: new Date(), details: 'Deleted inactive user account' },
        { id: '3', action: 'Settings Updated', user: 'Super Admin', school: 'All Schools', timestamp: new Date(), details: 'Updated platform email settings' },
      ];
      setAuditLogs(mockLogs);
    } catch (err) {
      console.error('Error fetching audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold">Settings & Security Hub</h3>
        <p className="text-sm text-gray-600 mt-1">Platform settings, audit logs, and security controls</p>
      </div>

      {/* Sub Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex -mb-px space-x-8">
          {['platform', 'audit', 'security'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveSubTab(tab as any)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeSubTab === tab
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab === 'platform' && '⚙️ Platform Settings'}
              {tab === 'audit' && '📋 Audit Logs'}
              {tab === 'security' && '🔒 Security Center'}
            </button>
          ))}
        </nav>
      </div>

      {/* Platform Settings */}
      {activeSubTab === 'platform' && (
        <div className="space-y-6">
          <div className="bg-white border rounded-lg p-6">
            <h4 className="font-semibold mb-4">Email Configuration</h4>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">SMTP Server</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="smtp.example.com"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Port</label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 border rounded-lg"
                    placeholder="587"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Encryption</label>
                  <select className="w-full px-3 py-2 border rounded-lg">
                    <option>TLS</option>
                    <option>SSL</option>
                    <option>None</option>
                  </select>
                </div>
              </div>
              <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                Save Email Settings
              </button>
            </div>
          </div>

          <div className="bg-white border rounded-lg p-6">
            <h4 className="font-semibold mb-4">Backup Configuration</h4>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Backup Frequency</label>
                <select className="w-full px-3 py-2 border rounded-lg">
                  <option>Daily</option>
                  <option>Weekly</option>
                  <option>Monthly</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Retention Period (days)</label>
                <input
                  type="number"
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="30"
                />
              </div>
              <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                Save Backup Settings
              </button>
            </div>
          </div>

          <div className="bg-white border rounded-lg p-6">
            <h4 className="font-semibold mb-4">Maintenance Mode</h4>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Enable maintenance mode to prevent user access</p>
                <p className="text-xs text-gray-500 mt-1">Super admins will still have access</p>
              </div>
              <button className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300">
                Enable Maintenance
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Audit Logs */}
      {activeSubTab === 'audit' && (
        <div className="space-y-6">
          <div className="flex gap-4">
            <input
              type="text"
              placeholder="Search logs..."
              className="flex-1 px-3 py-2 border rounded-lg"
            />
            <select className="px-3 py-2 border rounded-lg">
              <option>All Actions</option>
              <option>Create</option>
              <option>Update</option>
              <option>Delete</option>
            </select>
            <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
              Export Logs
            </button>
          </div>

          <div className="bg-white border rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Timestamp</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">School</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Details</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                      Loading audit logs...
                    </td>
                  </tr>
                ) : auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                      No audit logs found
                    </td>
                  </tr>
                ) : (
                  auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">{log.user}</td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                          {log.action}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">{log.school}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{log.details}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Security Center */}
      {activeSubTab === 'security' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border rounded-lg p-4">
              <p className="text-sm text-gray-600">Login Attempts (24h)</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">1,247</p>
            </div>
            <div className="bg-white border rounded-lg p-4">
              <p className="text-sm text-gray-600">Failed Logins</p>
              <p className="text-2xl font-bold text-red-600 mt-1">23</p>
            </div>
            <div className="bg-white border rounded-lg p-4">
              <p className="text-sm text-gray-600">Blocked IPs</p>
              <p className="text-2xl font-bold text-orange-600 mt-1">5</p>
            </div>
          </div>

          <div className="bg-white border rounded-lg p-6">
            <h4 className="font-semibold mb-4">Security Events</h4>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded">
                <span className="text-xl">⚠️</span>
                <div className="flex-1">
                  <p className="font-medium text-yellow-900">Multiple Failed Login Attempts</p>
                  <p className="text-sm text-yellow-800">IP: 192.168.1.100 - 5 failed attempts in 10 minutes</p>
                  <p className="text-xs text-yellow-700 mt-1">2 hours ago</p>
                </div>
                <button className="px-3 py-1 text-sm bg-yellow-600 text-white rounded hover:bg-yellow-700">
                  Block IP
                </button>
              </div>

              <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded">
                <span className="text-xl">🚨</span>
                <div className="flex-1">
                  <p className="font-medium text-red-900">Suspicious Activity Detected</p>
                  <p className="text-sm text-red-800">Unusual data access pattern from user ID: 12345</p>
                  <p className="text-xs text-red-700 mt-1">5 hours ago</p>
                </div>
                <button className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700">
                  Investigate
                </button>
              </div>

              <div className="flex items-start gap-3 p-3 bg-green-50 border border-green-200 rounded">
                <span className="text-xl">✅</span>
                <div className="flex-1">
                  <p className="font-medium text-green-900">Security Scan Completed</p>
                  <p className="text-sm text-green-800">All systems passed security audit</p>
                  <p className="text-xs text-green-700 mt-1">1 day ago</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border rounded-lg p-6">
            <h4 className="font-semibold mb-4">2FA Management</h4>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Enforce 2FA for all admin users</p>
                <p className="text-xs text-gray-500 mt-1">Currently: 45% of admins have 2FA enabled</p>
              </div>
              <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                Enforce 2FA
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
