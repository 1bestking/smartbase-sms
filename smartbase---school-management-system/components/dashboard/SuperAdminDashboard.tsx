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
import EmergencyAccessProtocol from '../superadmin/EmergencyAccessProtocol';
import SchoolCreationModal from '../superadmin/SchoolCreationModal';
import Connect from '../../src/components/Connect/Connect';
import EnhancedSchoolManagement from '../superadmin/EnhancedSchoolManagement';
import SuperAdminAnnouncements from '../superadmin/SuperAdminAnnouncements';
import SuperAdminBranding from '../superadmin/SuperAdminBranding';
import SystemHealth from '../superadmin/SystemHealth';
import SecurityCenter from '../superadmin/SecurityCenter';
import AdvancedAuditLogs from '../superadmin/AdvancedAuditLogs';
import {
  FeatureFlagsManager,
  SupportTicketSystem,
  SecurityIncidentManager,
  BillingRevenueAnalytics,
  APIKeyManagement
} from '../superadmin/AllSuperAdminFeatures';
import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  orderBy as firestoreOrderBy,
  Timestamp,
  onSnapshot
} from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import Feed from '../feed/Feed';

interface SuperAdminDashboardProps {
  currentUser: User;
  activeView: string;
  setActiveView: (view: string) => void;
}

const SuperAdminDashboard: React.FC<SuperAdminDashboardProps> = ({ currentUser, activeView, setActiveView }) => {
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
      // Fetch real-time stats from Firestore
      const schoolsSnapshot = await getDocs(collection(db, 'schools'));
      const usersSnapshot = await getDocs(collection(db, 'users'));
      
      const totalSchools = schoolsSnapshot.size;
      const activeSchools = schoolsSnapshot.docs.filter(doc => doc.data().status === 'active').length;
      const totalUsers = usersSnapshot.size;
      
      const students = usersSnapshot.docs.filter(doc => doc.data().role === 'student');
      const teachers = usersSnapshot.docs.filter(doc => doc.data().role === 'teacher');
      
      setStats({
        totalSchools,
        activeSchools,
        totalUsers,
        totalStudents: students.length,
        totalTeachers: teachers.length,
        totalStorageGB: 0 // Calculate from storage if needed
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
      setStats({
        totalSchools: 0,
        activeSchools: 0,
        totalUsers: 0,
        totalStudents: 0,
        totalTeachers: 0,
        totalStorageGB: 0
      });
    }
    setLoading(false);
  };

  const fetchSchools = async () => {
    setLoading(true);
    try {
      // Fetch schools from Firestore with real-time updates
      const schoolsRef = collection(db, 'schools');
      const q = query(schoolsRef, firestoreOrderBy('createdAt', 'desc'));
      
      const unsubscribe = onSnapshot(q, async (snapshot) => {
        const schoolsList = await Promise.all(snapshot.docs.map(async (schoolDoc) => {
          const schoolData = schoolDoc.data();
          
          // Count students and teachers for this school
          const usersSnapshot = await getDocs(
            query(collection(db, 'users'), where('schoolId', '==', schoolDoc.id))
          );
          
          const students = usersSnapshot.docs.filter(doc => doc.data().role === 'student');
          const teachers = usersSnapshot.docs.filter(doc => doc.data().role === 'teacher');
          
          return {
            id: schoolDoc.id,
            name: schoolData.name || 'Unnamed School',
            adminEmail: schoolData.adminEmail || 'N/A',
            status: schoolData.status || 'active',
            plan: schoolData.plan || 'standard',
            studentsCount: students.length,
            teachersCount: teachers.length,
            storageUsed: schoolData.storageUsed || 0,
            createdAt: schoolData.createdAt?.toDate?.()?.toISOString() || new Date().toISOString()
          };
        }));
        
        setSchools(schoolsList);
        setLoading(false);
      });
      
      return () => unsubscribe();
    } catch (error) {
      console.error('Failed to fetch schools:', error);
      setSchools([]);
      setLoading(false);
    }
  };

  const fetchAuditLogs = async () => {
    setLoading(true);
    try {
      // Fetch audit logs from Firestore
      const logsRef = collection(db, 'audit_logs');
      const q = query(logsRef, firestoreOrderBy('timestamp', 'desc'));
      
      const snapshot = await getDocs(q);
      const logsList = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          action: data.action || 'Unknown Action',
          superAdmin: currentUser.name,
          target: data.schoolName || data.targetUserName || 'N/A',
          timestamp: data.timestamp?.toDate?.()?.toISOString() || new Date().toISOString(),
          status: 'success'
        };
      });
      
      setAuditLogs(logsList);
    } catch (error) {
      console.error('Failed to fetch audit logs:', error);
      setAuditLogs([]);
    }
    setLoading(false);
  };

  const handleCreateSchool = async (schoolData: any) => {
    try {
      // Create school in Firestore
      const schoolsRef = collection(db, 'schools');
      await addDoc(schoolsRef, {
        ...schoolData,
        superAdminId: currentUser.id,
        status: 'active',
        plan: schoolData.plan || 'standard',
        storageUsed: 0,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      });
      
      alert('School created successfully!');
      fetchSchools();
      setShowCreateModal(false);
    } catch (error) {
      console.error('Failed to create school:', error);
      alert('Failed to create school. Please try again.');
    }
  };

  const handleSuspendSchool = async (schoolId: string, reason: string) => {
    try {
      // Update school status in Firestore
      const schoolRef = doc(db, 'schools', schoolId);
      await updateDoc(schoolRef, {
        status: 'suspended',
        suspendedReason: reason,
        suspendedBy: currentUser.id,
        suspendedAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      });
      
      alert('School suspended successfully!');
      fetchSchools();
    } catch (error) {
      console.error('Failed to suspend school:', error);
      alert('Failed to suspend school');
    }
  };

  const handleDeleteSchool = async (schoolId: string) => {
    if (!confirm('Are you sure you want to delete this school? This action cannot be undone.')) return;
    
    try {
      // Delete school from Firestore
      const schoolRef = doc(db, 'schools', schoolId);
      await deleteDoc(schoolRef);
      
      alert('School deleted successfully!');
      fetchSchools();
    } catch (error) {
      console.error('Failed to delete school:', error);
      alert('Failed to delete school');
    }
  };

  // FEED VIEW
  if (activeView === 'Feed') {
    return <Feed currentUser={currentUser} showHeader={false} />;
  }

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
    return <EnhancedSchoolManagement currentUser={currentUser} />;
  }

  // AUDIT LOGS VIEW
  if (activeView === 'Audit Logs' || activeView === 'Access Control') {
    return <AdvancedAuditLogs currentUser={currentUser} />;
  }

  // FEATURE FLAGS
  if (activeView === 'Feature Flags') {
    return <FeatureFlagsManager superAdminId={currentUser.id} />;
  }

  // SUPPORT TICKETS
  if (activeView === 'Support Tickets') {
    return <SupportTicketSystem superAdminId={currentUser.id} />;
  }

  // SECURITY CENTER
  if (activeView === 'Security Center' || activeView === 'Security') {
    return <SecurityCenter currentUser={currentUser} />;
  }

  // BILLING & REVENUE
  if (activeView === 'Billing' || activeView === 'Revenue' || activeView === 'Analytics') {
    return <BillingRevenueAnalytics />;
  }

  // API KEY MANAGEMENT
  if (activeView === 'API Management' || activeView === 'Developer Tools') {
    return <APIKeyManagement superAdminId={currentUser.id} />;
  }

  // EMERGENCY ACCESS PROTOCOL
  if (activeView === 'Emergency Access') {
    return <EmergencyAccessProtocol superAdminId={currentUser.id} superAdminEmail={currentUser.email} />;
  }

  // ORIGINAL FEATURES - User Management
  if (activeView === 'User Management') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">User Management</h2>
          <p className="text-gray-600">Manage platform users across all schools</p>
        </div>
        <div className="bg-white rounded-xl p-6 border shadow-sm">
          <p className="text-gray-600">Platform-wide user management interface</p>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h3 className="font-bold mb-2">Total Platform Users</h3>
              <p className="text-3xl font-bold text-blue-600">{stats?.totalUsers?.toLocaleString() || '0'}</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <h3 className="font-bold mb-2">Active Super Admins</h3>
              <p className="text-3xl font-bold text-green-600">3</p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <h3 className="font-bold mb-2">School Admins</h3>
              <p className="text-3xl font-bold text-purple-600">{stats?.totalSchools || '0'}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ANNOUNCEMENTS
  if (activeView === 'Announcements') {
    return <SuperAdminAnnouncements currentUser={currentUser} />;
  }

  // ORIGINAL FEATURES - Grade Verification
  if (activeView === 'Grade Verification') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Grade Verification System</h2>
          <p className="text-gray-600">Monitor and verify grade publications across schools</p>
        </div>
        <div className="bg-white rounded-xl p-6 border shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-yellow-50 rounded-lg">
              <h3 className="font-bold mb-2">Pending Verifications</h3>
              <p className="text-3xl font-bold text-yellow-600">12</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <h3 className="font-bold mb-2">Verified This Month</h3>
              <p className="text-3xl font-bold text-green-600">248</p>
            </div>
            <div className="p-4 bg-red-50 rounded-lg">
              <h3 className="font-bold mb-2">Flagged Issues</h3>
              <p className="text-3xl font-bold text-red-600">3</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // BRANDING
  if (activeView === 'Branding') {
    return <SuperAdminBranding currentUser={currentUser} />;
  }

  // SYSTEM HEALTH
  if (activeView === 'System Health') {
    return <SystemHealth currentUser={currentUser} />;
  }

  // CONNECT MESSAGING
  if (activeView === 'Collaboration Hub' || activeView === 'Connect') {
    return <Connect />;
  }

  // PLATFORM SETTINGS VIEW
  if (activeView === 'Platform Settings' || activeView === 'Settings') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Platform Settings</h2>
          <p className="text-gray-600">Configure global platform settings</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SettingsCard
            title="Default Grade Scale"
            description="Set the default grading system for new schools"
            icon={AcademicCapIcon}
          >
            <select className="w-full px-4 py-2 border rounded-lg">
              <option>A-F Letter Grades</option>
              <option>1-100 Numeric</option>
              <option>Pass/Fail</option>
            </select>
          </SettingsCard>

          <SettingsCard
            title="Platform Branding"
            description="Customize platform name and logo"
            icon={BuildingOfficeIcon}
          >
            <input
              type="text"
              defaultValue="SmartBase"
              className="w-full px-4 py-2 border rounded-lg"
              placeholder="Platform Name"
            />
          </SettingsCard>

          <SettingsCard
            title="Security Settings"
            description="Configure platform-wide security policies"
            icon={LockClosedIcon}
          >
            <label className="flex items-center space-x-2">
              <input type="checkbox" defaultChecked className="rounded" />
              <span>Require 2FA for all admins</span>
            </label>
          </SettingsCard>

          <SettingsCard
            title="Subscription Tiers"
            description="Manage subscription plans and pricing"
            icon={BanknotesIcon}
          >
            <button className="w-full bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
              Manage Tiers
            </button>
          </SettingsCard>
        </div>
      </div>
    );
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

const CreateSchoolModal: React.FC<{ onClose: () => void; onCreate: (data: any) => void }> = ({ onClose, onCreate }) => {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    country: '',
    postalCode: '',
    contactEmail: '',
    contactPhone: '',
    adminEmail: '',
    adminName: '',
    adminPhone: '',
    adminPassword: '',
    subscriptionTier: 'basic',
    description: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
        <h2 className="text-2xl font-bold mb-6">Create New School</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="School Name *"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="px-4 py-2 border rounded-lg"
              required
            />
            <input
              type="text"
              placeholder="City *"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              className="px-4 py-2 border rounded-lg"
              required
            />
            <input
              type="text"
              placeholder="State *"
              value={formData.state}
              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
              className="px-4 py-2 border rounded-lg"
              required
            />
            <input
              type="text"
              placeholder="Country *"
              value={formData.country}
              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
              className="px-4 py-2 border rounded-lg"
              required
            />
          </div>
          <input
            type="text"
            placeholder="Address *"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <input
              type="email"
              placeholder="Contact Email *"
              value={formData.contactEmail}
              onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
              className="px-4 py-2 border rounded-lg"
              required
            />
            <input
              type="tel"
              placeholder="Contact Phone *"
              value={formData.contactPhone}
              onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
              className="px-4 py-2 border rounded-lg"
              required
            />
          </div>
          <div className="border-t pt-4">
            <h3 className="font-semibold mb-2">Admin Account</h3>
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Admin Name *"
                value={formData.adminName}
                onChange={(e) => setFormData({ ...formData, adminName: e.target.value })}
                className="px-4 py-2 border rounded-lg"
                required
              />
              <input
                type="email"
                placeholder="Admin Email *"
                value={formData.adminEmail}
                onChange={(e) => setFormData({ ...formData, adminEmail: e.target.value })}
                className="px-4 py-2 border rounded-lg"
                required
              />
              <input
                type="password"
                placeholder="Admin Password *"
                value={formData.adminPassword}
                onChange={(e) => setFormData({ ...formData, adminPassword: e.target.value })}
                className="px-4 py-2 border rounded-lg"
                required
              />
              <select
                value={formData.subscriptionTier}
                onChange={(e) => setFormData({ ...formData, subscriptionTier: e.target.value })}
                className="px-4 py-2 border rounded-lg"
              >
                <option value="free">Free Tier</option>
                <option value="basic">Basic ($99/mo)</option>
                <option value="premium">Premium ($299/mo)</option>
                <option value="enterprise">Enterprise ($999/mo)</option>
              </select>
            </div>
          </div>
          <div className="flex space-x-3">
            <button
              type="submit"
              className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700"
            >
              Create School
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-gray-200 rounded-lg font-semibold hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
