import React, { useState, useEffect } from 'react';
import {
  BuildingOfficeIcon,
  MagnifyingGlassIcon,
  ArrowPathIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  CheckCircleIcon,
  XCircleIcon,
  ServerIcon,
  UsersIcon,
  AcademicCapIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';
import { collection, getDocs, query, where, doc, updateDoc, Timestamp, onSnapshot } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import SchoolCreationModal from './SchoolCreationModal';
import LoginPageCustomizer from './LoginPageCustomizer';

interface SchoolStats {
  totalStudents: number;
  totalTeachers: number;
  totalParents: number;
  totalStaff: number;
  totalRegOperators: number;
  storageUsedGB: number;
}

interface School {
  id: string;
  name: string;
  city?: string;
  state?: string;
  adminEmail?: string;
  status: string;
  subscriptionTier: string;
  storageUsedGB: number;
  storageQuotaGB: number;
  maxStudents: number;
  maxTeachers: number;
  stats: SchoolStats;
  createdAt: string;
  suspendedReason?: string;
  suspendedBy?: string;
  suspendedAt?: string;
}

interface EnhancedSchoolManagementProps {
  currentUser: any;
}

const EnhancedSchoolManagement: React.FC<EnhancedSchoolManagementProps> = ({ currentUser }) => {
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null);
  
  // Overall platform statistics
  const [platformStats, setPlatformStats] = useState({
    totalSchools: 0,
    totalStudents: 0,
    totalTeachers: 0,
    totalParents: 0,
    totalStaff: 0,
    totalRegOperators: 0,
    totalStorageGB: 0
  });

  useEffect(() => {
    fetchSchools();
  }, []);

  const fetchSchools = async () => {
    setLoading(true);
    try {
      const schoolsRef = collection(db, 'schools');
      const schoolsSnapshot = await getDocs(schoolsRef);
      
      const schoolsList = await Promise.all(
        schoolsSnapshot.docs.map(async (schoolDoc) => {
          const schoolData = schoolDoc.data();
          
          // Fetch users for this school
          const usersQuery = query(
            collection(db, 'users'),
            where('schoolId', '==', schoolDoc.id)
          );
          const usersSnapshot = await getDocs(usersQuery);
          
          // Count by role
          const students = usersSnapshot.docs.filter(doc => doc.data().role === 'student');
          const teachers = usersSnapshot.docs.filter(doc => doc.data().role === 'teacher');
          const parents = usersSnapshot.docs.filter(doc => doc.data().role === 'parent');
          const staff = usersSnapshot.docs.filter(doc => doc.data().role === 'staff');
          const regOperators = usersSnapshot.docs.filter(doc => doc.data().role === 'regOperator');
          
          const stats: SchoolStats = {
            totalStudents: students.length,
            totalTeachers: teachers.length,
            totalParents: parents.length,
            totalStaff: staff.length,
            totalRegOperators: regOperators.length,
            storageUsedGB: schoolData.storageUsedGB || 0
          };
          
          return {
            id: schoolDoc.id,
            name: schoolData.name || 'Unnamed School',
            city: schoolData.city || '',
            state: schoolData.state || '',
            adminEmail: schoolData.adminEmail || 'N/A',
            status: schoolData.status || 'active',
            subscriptionTier: schoolData.subscriptionTier || 'standard',
            storageUsedGB: schoolData.storageUsedGB || 0,
            storageQuotaGB: schoolData.storageQuotaGB || 50,
            maxStudents: schoolData.maxStudents || 500,
            maxTeachers: schoolData.maxTeachers || 50,
            stats,
            createdAt: schoolData.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
            suspendedReason: schoolData.suspendedReason,
            suspendedBy: schoolData.suspendedBy,
            suspendedAt: schoolData.suspendedAt?.toDate?.()?.toISOString()
          } as School;
        })
      );
      
      // Calculate platform-wide statistics
      const totals = schoolsList.reduce((acc, school) => ({
        totalSchools: acc.totalSchools + 1,
        totalStudents: acc.totalStudents + school.stats.totalStudents,
        totalTeachers: acc.totalTeachers + school.stats.totalTeachers,
        totalParents: acc.totalParents + school.stats.totalParents,
        totalStaff: acc.totalStaff + school.stats.totalStaff,
        totalRegOperators: acc.totalRegOperators + school.stats.totalRegOperators,
        totalStorageGB: acc.totalStorageGB + school.storageUsedGB
      }), {
        totalSchools: 0,
        totalStudents: 0,
        totalTeachers: 0,
        totalParents: 0,
        totalStaff: 0,
        totalRegOperators: 0,
        totalStorageGB: 0
      });
      
      setPlatformStats(totals);
      setSchools(schoolsList);
    } catch (error) {
      console.error('Failed to fetch schools:', error);
    }
    setLoading(false);
  };

  const handleUnsuspendSchool = async (schoolId: string) => {
    if (!confirm('Are you sure you want to unsuspend this school?')) return;
    
    try {
      const schoolRef = doc(db, 'schools', schoolId);
      await updateDoc(schoolRef, {
        status: 'active',
        suspendedReason: null,
        suspendedBy: null,
        suspendedAt: null,
        updatedAt: Timestamp.now(),
        updatedBy: currentUser.id
      });
      
      alert('School unsuspended successfully!');
      fetchSchools();
    } catch (error) {
      console.error('Failed to unsuspend school:', error);
      alert('Failed to unsuspend school');
    }
  };

  const handleSuspendSchool = async (schoolId: string) => {
    const reason = prompt('Enter suspension reason:');
    if (!reason) return;
    
    try {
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
      // Note: Implement proper deletion with backend API call
      alert('School deletion should be handled by backend API for data integrity');
    } catch (error) {
      console.error('Failed to delete school:', error);
      alert('Failed to delete school');
    }
  };

  const filteredSchools = schools.filter(school =>
    school.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    school.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    school.state?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Platform Statistics Overview */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-4">Platform Overview</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
            <div className="text-sm opacity-90">Schools</div>
            <div className="text-2xl font-bold">{platformStats.totalSchools}</div>
          </div>
          <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
            <div className="text-sm opacity-90">Students</div>
            <div className="text-2xl font-bold">{platformStats.totalStudents.toLocaleString()}</div>
          </div>
          <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
            <div className="text-sm opacity-90">Teachers</div>
            <div className="text-2xl font-bold">{platformStats.totalTeachers.toLocaleString()}</div>
          </div>
          <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
            <div className="text-sm opacity-90">Parents</div>
            <div className="text-2xl font-bold">{platformStats.totalParents.toLocaleString()}</div>
          </div>
          <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
            <div className="text-sm opacity-90">Staff</div>
            <div className="text-2xl font-bold">{platformStats.totalStaff.toLocaleString()}</div>
          </div>
          <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
            <div className="text-sm opacity-90">Reg. Operators</div>
            <div className="text-2xl font-bold">{platformStats.totalRegOperators}</div>
          </div>
          <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
            <div className="text-sm opacity-90">Storage</div>
            <div className="text-2xl font-bold">{platformStats.totalStorageGB.toFixed(1)} GB</div>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">School Management</h2>
          <p className="text-gray-600">Manage all schools with comprehensive statistics</p>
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

      {/* Schools Grid */}
      {loading ? (
        <div className="text-center py-12">
          <ArrowPathIcon className="w-12 h-12 animate-spin mx-auto text-indigo-600" />
          <p className="mt-4 text-gray-600">Loading schools...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredSchools.map((school) => (
            <div key={school.id} className="bg-white rounded-xl shadow-lg p-6 border">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-indigo-100 rounded-lg flex items-center justify-center">
                    <BuildingOfficeIcon className="w-8 h-8 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{school.name}</h3>
                    <p className="text-sm text-gray-600">{school.city}, {school.state}</p>
                    <p className="text-xs text-gray-500">{school.adminEmail}</p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    school.status === 'active'
                      ? 'bg-green-100 text-green-700'
                      : school.status === 'suspended'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}
                >
                  {school.status}
                </span>
              </div>

              {/* Statistics Grid */}
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <div className="flex items-center space-x-2 mb-1">
                    <AcademicCapIcon className="w-4 h-4 text-blue-600" />
                    <p className="text-xs text-blue-600 font-medium">Students</p>
                  </div>
                  <p className="text-xl font-bold text-blue-900">{school.stats.totalStudents}</p>
                </div>
                <div className="bg-green-50 p-3 rounded-lg">
                  <div className="flex items-center space-x-2 mb-1">
                    <UsersIcon className="w-4 h-4 text-green-600" />
                    <p className="text-xs text-green-600 font-medium">Teachers</p>
                  </div>
                  <p className="text-xl font-bold text-green-900">{school.stats.totalTeachers}</p>
                </div>
                <div className="bg-purple-50 p-3 rounded-lg">
                  <div className="flex items-center space-x-2 mb-1">
                    <UserGroupIcon className="w-4 h-4 text-purple-600" />
                    <p className="text-xs text-purple-600 font-medium">Parents</p>
                  </div>
                  <p className="text-xl font-bold text-purple-900">{school.stats.totalParents}</p>
                </div>
                <div className="bg-orange-50 p-3 rounded-lg">
                  <div className="flex items-center space-x-2 mb-1">
                    <UsersIcon className="w-4 h-4 text-orange-600" />
                    <p className="text-xs text-orange-600 font-medium">Staff</p>
                  </div>
                  <p className="text-xl font-bold text-orange-900">{school.stats.totalStaff}</p>
                </div>
                <div className="bg-pink-50 p-3 rounded-lg">
                  <div className="flex items-center space-x-2 mb-1">
                    <UsersIcon className="w-4 h-4 text-pink-600" />
                    <p className="text-xs text-pink-600 font-medium">Reg Ops</p>
                  </div>
                  <p className="text-xl font-bold text-pink-900">{school.stats.totalRegOperators}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="flex items-center space-x-2 mb-1">
                    <ServerIcon className="w-4 h-4 text-gray-600" />
                    <p className="text-xs text-gray-600 font-medium">Storage</p>
                  </div>
                  <p className="text-xl font-bold text-gray-900">{school.storageUsedGB.toFixed(1)} GB</p>
                </div>
              </div>

              {/* Storage Bar */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">Storage Usage</span>
                  <span className="text-sm text-gray-600">
                    {((school.storageUsedGB / school.storageQuotaGB) * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      (school.storageUsedGB / school.storageQuotaGB) * 100 > 90
                        ? 'bg-red-500'
                        : (school.storageUsedGB / school.storageQuotaGB) * 100 > 75
                        ? 'bg-yellow-500'
                        : 'bg-green-500'
                    }`}
                    style={{
                      width: `${Math.min((school.storageUsedGB / school.storageQuotaGB) * 100, 100)}%`
                    }}
                  />
                </div>
              </div>

              {/* Suspension Info */}
              {school.status === 'suspended' && school.suspendedReason && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm font-semibold text-red-900">Suspended</p>
                  <p className="text-xs text-red-700">{school.suspendedReason}</p>
                  {school.suspendedAt && (
                    <p className="text-xs text-red-600 mt-1">
                      {new Date(school.suspendedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setSelectedSchool(school);
                    setShowCustomizer(true);
                  }}
                  className="flex items-center justify-center space-x-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-100"
                >
                  <PencilIcon className="w-4 h-4" />
                  <span>Customize</span>
                </button>
                
                {school.status === 'suspended' ? (
                  <button
                    onClick={() => handleUnsuspendSchool(school.id)}
                    className="flex items-center justify-center space-x-2 bg-green-50 text-green-600 px-4 py-2 rounded-lg hover:bg-green-100"
                  >
                    <CheckCircleIcon className="w-4 h-4" />
                    <span>Unsuspend</span>
                  </button>
                ) : (
                  <button
                    onClick={() => handleSuspendSchool(school.id)}
                    className="flex items-center justify-center space-x-2 bg-yellow-50 text-yellow-600 px-4 py-2 rounded-lg hover:bg-yellow-100"
                  >
                    <XCircleIcon className="w-4 h-4" />
                    <span>Suspend</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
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

      {showCustomizer && selectedSchool && (
        <LoginPageCustomizer
          schoolId={selectedSchool.id}
          schoolName={selectedSchool.name}
          onSave={async (config) => {
            try {
              // Save directly to Firestore instead of local API
              const { doc, updateDoc } = await import('firebase/firestore');
              const { db } = await import('../../src/config/firebase');
              
              const schoolRef = doc(db, 'schools', selectedSchool.id);
              await updateDoc(schoolRef, {
                loginCustomization: config,
                updatedAt: new Date(),
                updatedBy: currentUser.id
              });
              
              alert('✅ Login page customization saved successfully!');
              setShowCustomizer(false);
              fetchSchools(); // Refresh schools list
            } catch (error) {
              console.error('Error saving login customization:', error);
              alert('❌ Failed to save login page customization. Please try again.');
            }
          }}
          onClose={() => setShowCustomizer(false)}
        />
      )}
    </div>
  );
};

export default EnhancedSchoolManagement;
