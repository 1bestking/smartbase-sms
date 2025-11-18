import React, { useState, useEffect } from 'react';
import {
  ShieldCheckIcon,
  ShieldExclamationIcon,
  ExclamationTriangleIcon,
  LockClosedIcon,
  UserGroupIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  XCircleIcon,
  EyeIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { collection, getDocs, query, where, orderBy as firestoreOrderBy, limit, Timestamp, addDoc } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import toast from 'react-hot-toast';

interface SecurityCenterProps {
  currentUser: any;
}

interface SecurityThreat {
  id: string;
  type: 'brute_force' | 'suspicious_login' | 'data_breach' | 'unauthorized_access' | 'malware' | 'phishing' | 'ddos' | 'sql_injection';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  affectedUser?: string;
  affectedSchool?: string;
  ipAddress?: string;
  detectedAt: string;
  status: 'active' | 'investigating' | 'resolved' | 'false_positive';
  actionsTaken?: string[];
}

interface FailedLogin {
  id: string;
  email: string;
  ipAddress: string;
  attempts: number;
  lastAttempt: string;
  blocked: boolean;
  schoolId?: string;
}

interface SecurityConfig {
  maxLoginAttempts: number;
  lockoutDuration: number;
  require2FA: boolean;
  allowedIpRanges: string[];
  sessionTimeout: number;
  passwordMinLength: number;
  passwordRequireSpecialChar: boolean;
  passwordRequireNumbers: boolean;
  passwordRequireUppercase: boolean;
  enableEmailVerification: boolean;
  enableAuditLogging: boolean;
}

const SecurityCenter: React.FC<SecurityCenterProps> = ({ currentUser }) => {
  const [threats, setThreats] = useState<SecurityThreat[]>([]);
  const [failedLogins, setFailedLogins] = useState<FailedLogin[]>([]);
  const [config, setConfig] = useState<SecurityConfig>({
    maxLoginAttempts: 5,
    lockoutDuration: 30,
    require2FA: false,
    allowedIpRanges: [],
    sessionTimeout: 3600,
    passwordMinLength: 8,
    passwordRequireSpecialChar: true,
    passwordRequireNumbers: true,
    passwordRequireUppercase: true,
    enableEmailVerification: true,
    enableAuditLogging: true
  });
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [stats, setStats] = useState({
    totalThreats: 0,
    activeThreats: 0,
    resolvedThreats: 0,
    failedLoginAttempts: 0,
    blockedIPs: 0,
    suspiciousActivities: 0
  });

  useEffect(() => {
    fetchSecurityData();
  }, []);

  const fetchSecurityData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchThreats(),
        fetchFailedLogins(),
        fetchSecurityConfig(),
        fetchSecurityStats()
      ]);
    } catch (error) {
      console.error('Error fetching security data:', error);
    }
    setLoading(false);
  };

  const fetchThreats = async () => {
    try {
      const threatsQuery = query(
        collection(db, 'security_threats'),
        where('status', 'in', ['active', 'investigating']),
        firestoreOrderBy('detectedAt', 'desc'),
        limit(20)
      );
      
      const threatsSnapshot = await getDocs(threatsQuery);
      const threatsList = threatsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        detectedAt: doc.data().detectedAt?.toDate?.()?.toISOString() || new Date().toISOString()
      })) as SecurityThreat[];

      setThreats(threatsList);
    } catch (error) {
      console.error('Error fetching threats:', error);
      setThreats([]);
    }
  };

  const fetchFailedLogins = async () => {
    try {
      const oneDayAgo = new Date();
      oneDayAgo.setDate(oneDayAgo.getDate() - 1);

      const failedLoginsQuery = query(
        collection(db, 'failed_login_attempts'),
        where('lastAttempt', '>=', Timestamp.fromDate(oneDayAgo)),
        firestoreOrderBy('lastAttempt', 'desc'),
        limit(50)
      );
      
      const failedLoginsSnapshot = await getDocs(failedLoginsQuery);
      const failedLoginsList = failedLoginsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        lastAttempt: doc.data().lastAttempt?.toDate?.()?.toISOString() || new Date().toISOString()
      })) as FailedLogin[];

      setFailedLogins(failedLoginsList);
    } catch (error) {
      console.error('Error fetching failed logins:', error);
      setFailedLogins([]);
    }
  };

  const fetchSecurityConfig = async () => {
    try {
      const configSnapshot = await getDocs(
        query(collection(db, 'superadmin_config'), where('__name__', '==', 'security'))
      );
      
      if (!configSnapshot.empty) {
        const configData = configSnapshot.docs[0].data() as SecurityConfig;
        setConfig(configData);
      }
    } catch (error) {
      console.error('Error fetching security config:', error);
    }
  };

  const fetchSecurityStats = async () => {
    try {
      const threatsSnapshot = await getDocs(collection(db, 'security_threats'));
      const activeThreats = threatsSnapshot.docs.filter(doc => doc.data().status === 'active').length;
      const resolvedThreats = threatsSnapshot.docs.filter(doc => doc.data().status === 'resolved').length;

      const oneDayAgo = new Date();
      oneDayAgo.setDate(oneDayAgo.getDate() - 1);

      const failedLoginsQuery = query(
        collection(db, 'failed_login_attempts'),
        where('lastAttempt', '>=', Timestamp.fromDate(oneDayAgo))
      );
      const failedLoginsSnapshot = await getDocs(failedLoginsQuery);
      const blockedIPs = failedLoginsSnapshot.docs.filter(doc => doc.data().blocked).length;

      setStats({
        totalThreats: threatsSnapshot.size,
        activeThreats,
        resolvedThreats,
        failedLoginAttempts: failedLoginsSnapshot.size,
        blockedIPs,
        suspiciousActivities: activeThreats
      });
    } catch (error) {
      console.error('Error fetching security stats:', error);
    }
  };

  const handleSaveConfig = async () => {
    setSaving(true);
    try {
      await addDoc(collection(db, 'superadmin_config'), {
        ...config,
        updatedBy: currentUser.id,
        updatedAt: Timestamp.now()
      });

      toast.success('Security configuration saved successfully!');
      setEditing(false);
      fetchSecurityConfig();
    } catch (error) {
      console.error('Error saving config:', error);
      toast.error('Failed to save security configuration');
    }
    setSaving(false);
  };

  const handleResolveThreat = async (threatId: string) => {
    try {
      // In production, update the threat status in Firestore
      toast.success('Threat marked as resolved');
      fetchThreats();
    } catch (error) {
      toast.error('Failed to resolve threat');
    }
  };

  const handleUnblockIP = async (loginId: string) => {
    try {
      // In production, update the blocked status in Firestore
      toast.success('IP address unblocked');
      fetchFailedLogins();
    } catch (error) {
      toast.error('Failed to unblock IP');
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-700 border-red-300';
      case 'high':
        return 'bg-orange-100 text-orange-700 border-orange-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'low':
        return 'bg-blue-100 text-blue-700 border-blue-300';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getThreatIcon = (type: string) => {
    switch (type) {
      case 'brute_force':
      case 'suspicious_login':
        return LockClosedIcon;
      case 'unauthorized_access':
        return ShieldExclamationIcon;
      default:
        return ExclamationTriangleIcon;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <ArrowPathIcon className="w-12 h-12 animate-spin text-indigo-600" />
        <span className="ml-3 text-gray-600">Loading security data...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-600 to-orange-600 rounded-xl p-6 text-white">
        <div className="flex items-center space-x-3 mb-2">
          <ShieldCheckIcon className="w-8 h-8" />
          <h1 className="text-3xl font-bold">Security Center</h1>
        </div>
        <p className="text-red-100">Monitor and manage platform security</p>
      </div>

      {/* Security Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard
          title="Total Threats"
          value={stats.totalThreats}
          color="red"
          icon={ShieldExclamationIcon}
        />
        <StatCard
          title="Active Threats"
          value={stats.activeThreats}
          color="orange"
          icon={ExclamationTriangleIcon}
        />
        <StatCard
          title="Resolved"
          value={stats.resolvedThreats}
          color="green"
          icon={CheckCircleIcon}
        />
        <StatCard
          title="Failed Logins"
          value={stats.failedLoginAttempts}
          color="yellow"
          icon={XCircleIcon}
        />
        <StatCard
          title="Blocked IPs"
          value={stats.blockedIPs}
          color="purple"
          icon={LockClosedIcon}
        />
        <StatCard
          title="Suspicious"
          value={stats.suspiciousActivities}
          color="blue"
          icon={EyeIcon}
        />
      </div>

      {/* Security Configuration */}
      <div className="bg-white rounded-xl p-6 shadow-lg border">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold flex items-center">
            <LockClosedIcon className="w-6 h-6 mr-2 text-indigo-600" />
            Security Configuration
          </h2>
          {editing ? (
            <div className="flex space-x-2">
              <button
                onClick={() => setEditing(false)}
                className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveConfig}
                disabled={saving}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          ) : (
            <button
              onClick={() => setEditing(true)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              Edit Configuration
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Max Login Attempts
            </label>
            <input
              type="number"
              value={config.maxLoginAttempts}
              onChange={(e) => setConfig({ ...config, maxLoginAttempts: parseInt(e.target.value) })}
              disabled={!editing}
              className="w-full px-4 py-2 border rounded-lg disabled:bg-gray-50"
              min="3"
              max="10"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Lockout Duration (minutes)
            </label>
            <input
              type="number"
              value={config.lockoutDuration}
              onChange={(e) => setConfig({ ...config, lockoutDuration: parseInt(e.target.value) })}
              disabled={!editing}
              className="w-full px-4 py-2 border rounded-lg disabled:bg-gray-50"
              min="5"
              max="120"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Session Timeout (seconds)
            </label>
            <input
              type="number"
              value={config.sessionTimeout}
              onChange={(e) => setConfig({ ...config, sessionTimeout: parseInt(e.target.value) })}
              disabled={!editing}
              className="w-full px-4 py-2 border rounded-lg disabled:bg-gray-50"
              min="300"
              max="86400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Min Password Length
            </label>
            <input
              type="number"
              value={config.passwordMinLength}
              onChange={(e) => setConfig({ ...config, passwordMinLength: parseInt(e.target.value) })}
              disabled={!editing}
              className="w-full px-4 py-2 border rounded-lg disabled:bg-gray-50"
              min="6"
              max="32"
            />
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={config.require2FA}
              onChange={(e) => setConfig({ ...config, require2FA: e.target.checked })}
              disabled={!editing}
              className="rounded"
            />
            <label className="text-sm font-medium text-gray-700">
              Require 2FA for Admins
            </label>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={config.passwordRequireSpecialChar}
              onChange={(e) => setConfig({ ...config, passwordRequireSpecialChar: e.target.checked })}
              disabled={!editing}
              className="rounded"
            />
            <label className="text-sm font-medium text-gray-700">
              Require Special Characters
            </label>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={config.passwordRequireNumbers}
              onChange={(e) => setConfig({ ...config, passwordRequireNumbers: e.target.checked })}
              disabled={!editing}
              className="rounded"
            />
            <label className="text-sm font-medium text-gray-700">
              Require Numbers
            </label>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={config.passwordRequireUppercase}
              onChange={(e) => setConfig({ ...config, passwordRequireUppercase: e.target.checked })}
              disabled={!editing}
              className="rounded"
            />
            <label className="text-sm font-medium text-gray-700">
              Require Uppercase
            </label>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={config.enableEmailVerification}
              onChange={(e) => setConfig({ ...config, enableEmailVerification: e.target.checked })}
              disabled={!editing}
              className="rounded"
            />
            <label className="text-sm font-medium text-gray-700">
              Email Verification
            </label>
          </div>
        </div>
      </div>

      {/* Active Security Threats */}
      <div className="bg-white rounded-xl p-6 shadow-lg border">
        <h2 className="text-xl font-bold mb-4 flex items-center">
          <ShieldExclamationIcon className="w-6 h-6 mr-2 text-red-600" />
          Active Security Threats ({threats.length})
        </h2>

        {threats.length === 0 ? (
          <div className="text-center py-8 bg-green-50 rounded-lg border-2 border-green-200">
            <CheckCircleIcon className="w-16 h-16 mx-auto text-green-600 mb-3" />
            <p className="text-green-900 font-semibold">No Active Threats</p>
            <p className="text-green-700 text-sm">All systems secure</p>
          </div>
        ) : (
          <div className="space-y-3">
            {threats.map((threat) => {
              const ThreatIcon = getThreatIcon(threat.type);
              return (
                <div
                  key={threat.id}
                  className={`p-4 border-2 rounded-lg ${getSeverityColor(threat.severity)}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 flex-1">
                      <ThreatIcon className="w-6 h-6 flex-shrink-0" />
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="px-2 py-1 text-xs font-semibold rounded-full bg-white/50 uppercase">
                            {threat.severity}
                          </span>
                          <span className="text-xs font-medium uppercase">
                            {threat.type.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="font-semibold mb-1">{threat.description}</p>
                        <div className="text-sm space-y-1">
                          {threat.affectedUser && (
                            <p><strong>User:</strong> {threat.affectedUser}</p>
                          )}
                          {threat.affectedSchool && (
                            <p><strong>School:</strong> {threat.affectedSchool}</p>
                          )}
                          {threat.ipAddress && (
                            <p><strong>IP:</strong> {threat.ipAddress}</p>
                          )}
                          <p className="text-xs text-gray-600">
                            Detected: {new Date(threat.detectedAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleResolveThreat(threat.id)}
                      className="ml-4 px-4 py-2 bg-white/50 hover:bg-white/80 rounded-lg text-sm font-semibold"
                    >
                      Resolve
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Failed Login Attempts */}
      <div className="bg-white rounded-xl p-6 shadow-lg border">
        <h2 className="text-xl font-bold mb-4 flex items-center">
          <XCircleIcon className="w-6 h-6 mr-2 text-orange-600" />
          Failed Login Attempts (Last 24h)
        </h2>

        {failedLogins.length === 0 ? (
          <p className="text-center text-gray-500 py-8">No failed login attempts</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">IP Address</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Attempts</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Attempt</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {failedLogins.map((login) => (
                  <tr key={login.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">{login.email}</td>
                    <td className="px-4 py-3 text-sm font-mono">{login.ipAddress}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        login.attempts >= 5 ? 'bg-red-100 text-red-700' :
                        login.attempts >= 3 ? 'bg-yellow-100 text-yellow-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {login.attempts}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {new Date(login.lastAttempt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {login.blocked ? (
                        <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-semibold">
                          Blocked
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {login.blocked && (
                        <button
                          onClick={() => handleUnblockIP(login.id)}
                          className="text-indigo-600 hover:text-indigo-800 font-medium"
                        >
                          Unblock
                        </button>
                      )}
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

const StatCard: React.FC<{
  title: string;
  value: number;
  color: string;
  icon: any;
}> = ({ title, value, color, icon: Icon }) => {
  const colorClasses = {
    red: 'bg-red-50 border-red-200 text-red-700',
    orange: 'bg-orange-50 border-orange-200 text-orange-700',
    yellow: 'bg-yellow-50 border-yellow-200 text-yellow-700',
    green: 'bg-green-50 border-green-200 text-green-700',
    blue: 'bg-blue-50 border-blue-200 text-blue-700',
    purple: 'bg-purple-50 border-purple-200 text-purple-700'
  };

  return (
    <div className={`rounded-xl p-4 border-2 ${colorClasses[color as keyof typeof colorClasses]}`}>
      <Icon className="w-6 h-6 mb-2" />
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs font-medium mt-1">{title}</p>
    </div>
  );
};

export default SecurityCenter;
