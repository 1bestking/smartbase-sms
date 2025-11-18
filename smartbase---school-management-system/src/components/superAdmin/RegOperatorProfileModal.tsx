import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { showToast } from '../../utils/toast';

interface RegOperatorProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  operatorId: string;
  operatorData: {
    firstName: string;
    lastName: string;
    email: string;
    schoolName?: string;
    schoolId: string;
    avatar?: string;
    role: string;
  };
}

interface ActivityLog {
  id: string;
  action: string;
  timestamp: any;
  details: string;
  targetUser?: string;
}

type TabType = 'profile' | 'permissions' | 'activity';

export const RegOperatorProfileModal: React.FC<RegOperatorProfileModalProps> = ({
  isOpen,
  onClose,
  operatorId,
  operatorData,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('profile');
  const [loading, setLoading] = useState(true);
  const [operatorInfo, setOperatorInfo] = useState<any>(null);
  const [operatorAvatar, setOperatorAvatar] = useState<string | null>(null);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  useEffect(() => {
    if (isOpen && operatorId) {
      loadOperatorData();
    }
  }, [isOpen, operatorId]);

  useEffect(() => {
    if (isOpen && activeTab === 'activity') {
      loadActivityLogs();
    }
  }, [isOpen, activeTab]);

  const loadOperatorData = async () => {
    setLoading(true);
    try {
      if (operatorData.avatar) {
        setOperatorAvatar(operatorData.avatar);
      }

      const usersRef = collection(db, 'users');
      const userDoc = await getDocs(query(usersRef, where('__name__', '==', operatorId), limit(1)));
      
      if (!userDoc.empty) {
        const userData = userDoc.docs[0].data();
        if (!operatorData.avatar) {
          setOperatorAvatar(userData.avatar || null);
        }
        setOperatorInfo(userData);
      }
    } catch (error) {
      console.error('Error loading operator data:', error);
      showToast.error('Failed to load operator data');
    } finally {
      setLoading(false);
    }
  };

  const loadActivityLogs = async () => {
    setLoading(true);
    try {
      const logsRef = collection(db, 'auditLogs');
      const q = query(
        logsRef,
        where('operatorId', '==', operatorId),
        where('schoolId', '==', operatorData.schoolId),
        orderBy('timestamp', 'desc'),
        limit(50)
      );

      const snapshot = await getDocs(q);
      const logs: ActivityLog[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        action: doc.data().action || 'Unknown action',
        timestamp: doc.data().timestamp,
        details: doc.data().details || '',
        targetUser: doc.data().targetUser || '',
      }));

      setActivityLogs(logs);
    } catch (error) {
      console.error('Error loading activity logs:', error);
      setActivityLogs([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: any) => {
    if (!date) return 'N/A';
    try {
      if (date.toDate) {
        return date.toDate().toLocaleString();
      }
      return new Date(date).toLocaleString();
    } catch {
      return 'Invalid Date';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
      case 'suspended':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPermissionIcon = (permission: string) => {
    switch (permission) {
      case 'create_users':
      case 'manage_users':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        );
      case 'view_payments':
      case 'manage_fees':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'manage_documents':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        );
      case 'all':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
          </svg>
        );
      default:
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
    }
  };

  const formatPermissionName = (permission: string) => {
    return permission
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-5xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-600 to-amber-600 px-6 py-5 text-white">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-4">
              {/* Profile Picture */}
              <div className="flex-shrink-0">
                {operatorAvatar ? (
                  <img
                    src={operatorAvatar}
                    alt={`${operatorData.firstName} ${operatorData.lastName}`}
                    className="w-20 h-20 rounded-full object-cover border-4 border-white/30 shadow-lg"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div
                  className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white text-2xl font-bold border-4 border-white/30 shadow-lg"
                  style={{ display: operatorAvatar ? 'none' : 'flex' }}
                >
                  {operatorData.firstName.charAt(0)}{operatorData.lastName.charAt(0)}
                </div>
              </div>
              
              {/* Operator Info */}
              <div>
                <h2 className="text-2xl font-bold mb-1">
                  {operatorData.firstName} {operatorData.lastName}
                </h2>
                <div className="flex items-center gap-4 text-orange-100 text-sm">
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    {operatorData.email}
                  </span>
                  <span className="flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded-full">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                    </svg>
                    Registration Operator
                  </span>
                  <span className="flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded-full">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                    </svg>
                    ID: {operatorId.substring(0, 8)}...
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b bg-gray-50">
          <div className="flex px-6">
            <button
              onClick={() => setActiveTab('profile')}
              className={`px-6 py-4 font-medium text-sm transition-colors relative ${
                activeTab === 'profile'
                  ? 'text-orange-600 border-b-2 border-orange-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Profile
              </div>
            </button>
            <button
              onClick={() => setActiveTab('permissions')}
              className={`px-6 py-4 font-medium text-sm transition-colors relative ${
                activeTab === 'permissions'
                  ? 'text-orange-600 border-b-2 border-orange-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                </svg>
                Permissions
              </div>
            </button>
            <button
              onClick={() => setActiveTab('activity')}
              className={`px-6 py-4 font-medium text-sm transition-colors relative ${
                activeTab === 'activity'
                  ? 'text-orange-600 border-b-2 border-orange-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
                Activity Log
              </div>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto" style={{ maxHeight: 'calc(90vh - 200px)' }}>
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mb-4"></div>
                <p className="text-gray-600">Loading data...</p>
              </div>
            </div>
          ) : (
            <>
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div className="p-6">
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-2">Operator Information</h3>
                    <p className="text-sm text-gray-600">Personal details and employment information</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Personal Information */}
                    <div className="bg-white border rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        Personal Information
                      </h4>
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs text-gray-500">First Name</p>
                          <p className="font-medium text-gray-900">{operatorData.firstName || 'Not provided'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Last Name</p>
                          <p className="font-medium text-gray-900">{operatorData.lastName || 'Not provided'}</p>
                        </div>
                        {operatorInfo?.dateOfBirth && (
                          <div>
                            <p className="text-xs text-gray-500">Date of Birth</p>
                            <p className="font-medium text-gray-900">{formatDate(operatorInfo.dateOfBirth)}</p>
                          </div>
                        )}
                        {operatorInfo?.gender && (
                          <div>
                            <p className="text-xs text-gray-500">Gender</p>
                            <p className="font-medium text-gray-900 capitalize">{operatorInfo.gender}</p>
                          </div>
                        )}
                        {operatorInfo?.nationality && (
                          <div>
                            <p className="text-xs text-gray-500">Nationality</p>
                            <p className="font-medium text-gray-900">{operatorInfo.nationality}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Contact Information */}
                    <div className="bg-white border rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        Contact Information
                      </h4>
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs text-gray-500">Email Address</p>
                          <p className="font-medium text-gray-900 break-all">{operatorData.email}</p>
                        </div>
                        {operatorInfo?.phoneNumber && (
                          <div>
                            <p className="text-xs text-gray-500">Phone Number</p>
                            <p className="font-medium text-gray-900">{operatorInfo.phoneNumber}</p>
                          </div>
                        )}
                        {operatorInfo?.alternatePhone && (
                          <div>
                            <p className="text-xs text-gray-500">Alternate Phone</p>
                            <p className="font-medium text-gray-900">{operatorInfo.alternatePhone}</p>
                          </div>
                        )}
                        {operatorInfo?.address && (
                          <div>
                            <p className="text-xs text-gray-500">Address</p>
                            <p className="font-medium text-gray-900">{operatorInfo.address}</p>
                          </div>
                        )}
                        {operatorInfo?.emergencyContact && (
                          <div>
                            <p className="text-xs text-gray-500">Emergency Contact</p>
                            <p className="font-medium text-gray-900">{operatorInfo.emergencyContact}</p>
                          </div>
                        )}
                        {operatorInfo?.emergencyContactPhone && (
                          <div>
                            <p className="text-xs text-gray-500">Emergency Contact Phone</p>
                            <p className="font-medium text-gray-900">{operatorInfo.emergencyContactPhone}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Employment Information */}
                    <div className="bg-white border rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        Employment Information
                      </h4>
                      <div className="space-y-3">
                        {operatorData.schoolName && (
                          <div>
                            <p className="text-xs text-gray-500">School</p>
                            <p className="font-medium text-gray-900">{operatorData.schoolName}</p>
                          </div>
                        )}
                        {operatorInfo?.employeeId && (
                          <div>
                            <p className="text-xs text-gray-500">Employee ID</p>
                            <p className="font-medium text-gray-900">{operatorInfo.employeeId}</p>
                          </div>
                        )}
                        {operatorInfo?.department && (
                          <div>
                            <p className="text-xs text-gray-500">Department</p>
                            <p className="font-medium text-gray-900">{operatorInfo.department}</p>
                          </div>
                        )}
                        {operatorInfo?.joinedDate && (
                          <div>
                            <p className="text-xs text-gray-500">Joined Date</p>
                            <p className="font-medium text-gray-900">{formatDate(operatorInfo.joinedDate)}</p>
                          </div>
                        )}
                        {operatorInfo?.supervisor && (
                          <div>
                            <p className="text-xs text-gray-500">Supervisor</p>
                            <p className="font-medium text-gray-900">{operatorInfo.supervisor}</p>
                          </div>
                        )}
                        {operatorInfo?.status && (
                          <div>
                            <p className="text-xs text-gray-500">Status</p>
                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(operatorInfo.status)}`}>
                              {operatorInfo.status}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Additional Information */}
                    <div className="bg-white border rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Additional Information
                      </h4>
                      <div className="space-y-3">
                        {operatorInfo?.workSchedule && (
                          <div>
                            <p className="text-xs text-gray-500">Work Schedule</p>
                            <p className="font-medium text-gray-900">{operatorInfo.workSchedule}</p>
                          </div>
                        )}
                        {operatorInfo?.notes && (
                          <div>
                            <p className="text-xs text-gray-500">Notes</p>
                            <p className="font-medium text-gray-900 text-sm">{operatorInfo.notes}</p>
                          </div>
                        )}
                        {operatorInfo?.createdAt && (
                          <div>
                            <p className="text-xs text-gray-500">Account Created</p>
                            <p className="font-medium text-gray-900">{formatDate(operatorInfo.createdAt)}</p>
                          </div>
                        )}
                        {operatorInfo?.lastLogin && (
                          <div>
                            <p className="text-xs text-gray-500">Last Login</p>
                            <p className="font-medium text-gray-900">{formatDate(operatorInfo.lastLogin)}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Permissions Tab */}
              {activeTab === 'permissions' && (
                <div className="p-6">
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-2">Assigned Permissions</h3>
                    <p className="text-sm text-gray-600">System permissions granted to this operator</p>
                  </div>

                  {operatorInfo?.operatorPermissions && Array.isArray(operatorInfo.operatorPermissions) ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {operatorInfo.operatorPermissions.map((permission: string, index: number) => (
                        <div key={index} className="bg-white border-2 border-orange-200 rounded-lg p-4 hover:border-orange-400 transition-all">
                          <div className="flex items-start gap-3">
                            <div className="bg-orange-100 rounded-lg p-2 text-orange-600">
                              {getPermissionIcon(permission)}
                            </div>
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900 mb-1">
                                {formatPermissionName(permission)}
                              </h4>
                              <p className="text-xs text-gray-600">
                                {permission === 'all' && 'Full access to all features'}
                                {permission === 'create_users' && 'Can create new user accounts'}
                                {permission === 'manage_users' && 'Can edit and manage user accounts'}
                                {permission === 'view_payments' && 'Can view payment records'}
                                {permission === 'manage_fees' && 'Can manage fee structures'}
                                {permission === 'manage_documents' && 'Can upload and manage documents'}
                                {!['all', 'create_users', 'manage_users', 'view_payments', 'manage_fees', 'manage_documents'].includes(permission) && 'Custom permission'}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 bg-gray-50 rounded-lg">
                      <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      <p className="text-gray-600 font-medium">No permissions assigned</p>
                      <p className="text-gray-500 text-sm mt-1">This operator has not been granted any permissions yet</p>
                    </div>
                  )}

                  {/* Permission Guide */}
                  <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <svg className="w-6 h-6 text-blue-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div>
                        <h4 className="font-semibold text-blue-900 mb-1">About Operator Permissions</h4>
                        <p className="text-sm text-blue-800">
                          Registration operators have limited access based on their assigned permissions. 
                          They cannot modify administrators or other operators, ensuring system security.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Activity Log Tab */}
              {activeTab === 'activity' && (
                <div className="p-6">
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-2">Activity Log</h3>
                    <p className="text-sm text-gray-600">Recent actions performed by this operator</p>
                  </div>

                  {activityLogs.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-lg">
                      <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                      <p className="text-gray-600 font-medium">No activity logs found</p>
                      <p className="text-gray-500 text-sm mt-1">Activity records will appear here once actions are performed</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {activityLogs.map((log) => (
                        <div key={log.id} className="bg-white border rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900 mb-1">{log.action}</h4>
                              {log.details && (
                                <p className="text-sm text-gray-600 mb-2">{log.details}</p>
                              )}
                              {log.targetUser && (
                                <p className="text-xs text-gray-500">Target: {log.targetUser}</p>
                              )}
                            </div>
                            <span className="text-xs text-gray-500 whitespace-nowrap ml-4">
                              {formatDate(log.timestamp)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="border-t bg-gray-50 px-6 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default RegOperatorProfileModal;
