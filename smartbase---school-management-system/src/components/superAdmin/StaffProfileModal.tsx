import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { showToast } from '../../utils/toast';

interface StaffProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  staffId: string;
  staffData: {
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
  description: string;
}

type TabType = 'profile' | 'schedule' | 'performance';

export const StaffProfileModal: React.FC<StaffProfileModalProps> = ({
  isOpen,
  onClose,
  staffId,
  staffData,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('profile');
  const [loading, setLoading] = useState(true);
  const [staffInfo, setStaffInfo] = useState<any>(null);
  const [staffAvatar, setStaffAvatar] = useState<string | null>(null);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  useEffect(() => {
    if (isOpen && staffId) {
      loadStaffData();
    }
  }, [isOpen, staffId]);

  useEffect(() => {
    if (isOpen && activeTab === 'performance') {
      loadActivityLogs();
    }
  }, [isOpen, activeTab]);

  const loadStaffData = async () => {
    setLoading(true);
    try {
      if (staffData.avatar) {
        setStaffAvatar(staffData.avatar);
      }

      const usersRef = collection(db, 'users');
      const userDoc = await getDocs(query(usersRef, where('__name__', '==', staffId), limit(1)));
      
      if (!userDoc.empty) {
        const userData = userDoc.docs[0].data();
        if (!staffData.avatar) {
          setStaffAvatar(userData.avatar || null);
        }
        setStaffInfo(userData);
      }
    } catch (error) {
      console.error('Error loading staff data:', error);
      showToast.error('Failed to load staff data');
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
        where('userId', '==', staffId),
        where('schoolId', '==', staffData.schoolId),
        orderBy('timestamp', 'desc'),
        limit(20)
      );

      const snapshot = await getDocs(q);
      const logs: ActivityLog[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        action: doc.data().action || 'Unknown action',
        timestamp: doc.data().timestamp,
        description: doc.data().description || doc.data().details || '',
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
        return date.toDate().toLocaleDateString();
      }
      return new Date(date).toLocaleDateString();
    } catch {
      return 'Invalid Date';
    }
  };

  const formatDateTime = (date: any) => {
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
      case 'on leave':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-5xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-5 text-white">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-4">
              {/* Profile Picture */}
              <div className="flex-shrink-0">
                {staffAvatar ? (
                  <img
                    src={staffAvatar}
                    alt={`${staffData.firstName} ${staffData.lastName}`}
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
                  style={{ display: staffAvatar ? 'none' : 'flex' }}
                >
                  {staffData.firstName.charAt(0)}{staffData.lastName.charAt(0)}
                </div>
              </div>
              
              {/* Staff Info */}
              <div>
                <h2 className="text-2xl font-bold mb-1">
                  {staffData.firstName} {staffData.lastName}
                </h2>
                <div className="flex items-center gap-4 text-purple-100 text-sm">
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    {staffData.email}
                  </span>
                  <span className="flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded-full">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    Staff
                  </span>
                  <span className="flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded-full">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                    </svg>
                    ID: {staffId.substring(0, 8)}...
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
                  ? 'text-purple-600 border-b-2 border-purple-600'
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
              onClick={() => setActiveTab('schedule')}
              className={`px-6 py-4 font-medium text-sm transition-colors relative ${
                activeTab === 'schedule'
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Schedule
              </div>
            </button>
            <button
              onClick={() => setActiveTab('performance')}
              className={`px-6 py-4 font-medium text-sm transition-colors relative ${
                activeTab === 'performance'
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 00-2-2m0 0h6m-6 0a2 2 0 00-2-2m8 2a2 2 0 002-2V5a2 2 0 00-2-2h-2a2 2 0 00-2 2v14a2 2 0 002 2h2z" />
                </svg>
                Performance
              </div>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto" style={{ maxHeight: 'calc(90vh - 200px)' }}>
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mb-4"></div>
                <p className="text-gray-600">Loading data...</p>
              </div>
            </div>
          ) : (
            <>
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div className="p-6">
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-2">Staff Information</h3>
                    <p className="text-sm text-gray-600">Personal details and employment information</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Personal Information */}
                    <div className="bg-white border rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        Personal Information
                      </h4>
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs text-gray-500">First Name</p>
                          <p className="font-medium text-gray-900">{staffData.firstName || 'Not provided'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Last Name</p>
                          <p className="font-medium text-gray-900">{staffData.lastName || 'Not provided'}</p>
                        </div>
                        {staffInfo?.dateOfBirth && (
                          <div>
                            <p className="text-xs text-gray-500">Date of Birth</p>
                            <p className="font-medium text-gray-900">{formatDate(staffInfo.dateOfBirth)}</p>
                          </div>
                        )}
                        {staffInfo?.gender && (
                          <div>
                            <p className="text-xs text-gray-500">Gender</p>
                            <p className="font-medium text-gray-900 capitalize">{staffInfo.gender}</p>
                          </div>
                        )}
                        {staffInfo?.nationality && (
                          <div>
                            <p className="text-xs text-gray-500">Nationality</p>
                            <p className="font-medium text-gray-900">{staffInfo.nationality}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Contact Information */}
                    <div className="bg-white border rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        Contact Information
                      </h4>
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs text-gray-500">Email Address</p>
                          <p className="font-medium text-gray-900 break-all">{staffData.email}</p>
                        </div>
                        {staffInfo?.phoneNumber && (
                          <div>
                            <p className="text-xs text-gray-500">Phone Number</p>
                            <p className="font-medium text-gray-900">{staffInfo.phoneNumber}</p>
                          </div>
                        )}
                        {staffInfo?.address && (
                          <div>
                            <p className="text-xs text-gray-500">Address</p>
                            <p className="font-medium text-gray-900">{staffInfo.address}</p>
                          </div>
                        )}
                        {staffInfo?.emergencyContact && (
                          <div>
                            <p className="text-xs text-gray-500">Emergency Contact</p>
                            <p className="font-medium text-gray-900">{staffInfo.emergencyContact}</p>
                          </div>
                        )}
                        {staffInfo?.emergencyContactPhone && (
                          <div>
                            <p className="text-xs text-gray-500">Emergency Contact Phone</p>
                            <p className="font-medium text-gray-900">{staffInfo.emergencyContactPhone}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Employment Information */}
                    <div className="bg-white border rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        Employment Information
                      </h4>
                      <div className="space-y-3">
                        {staffData.schoolName && (
                          <div>
                            <p className="text-xs text-gray-500">School</p>
                            <p className="font-medium text-gray-900">{staffData.schoolName}</p>
                          </div>
                        )}
                        {staffInfo?.position && (
                          <div>
                            <p className="text-xs text-gray-500">Position</p>
                            <p className="font-medium text-gray-900">{staffInfo.position}</p>
                          </div>
                        )}
                        {staffInfo?.department && (
                          <div>
                            <p className="text-xs text-gray-500">Department</p>
                            <p className="font-medium text-gray-900">{staffInfo.department}</p>
                          </div>
                        )}
                        {staffInfo?.employeeId && (
                          <div>
                            <p className="text-xs text-gray-500">Employee ID</p>
                            <p className="font-medium text-gray-900">{staffInfo.employeeId}</p>
                          </div>
                        )}
                        {staffInfo?.joinedDate && (
                          <div>
                            <p className="text-xs text-gray-500">Joined Date</p>
                            <p className="font-medium text-gray-900">{formatDate(staffInfo.joinedDate)}</p>
                          </div>
                        )}
                        {staffInfo?.employmentType && (
                          <div>
                            <p className="text-xs text-gray-500">Employment Type</p>
                            <p className="font-medium text-gray-900 capitalize">{staffInfo.employmentType}</p>
                          </div>
                        )}
                        {staffInfo?.status && (
                          <div>
                            <p className="text-xs text-gray-500">Status</p>
                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(staffInfo.status)}`}>
                              {staffInfo.status}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Additional Information */}
                    <div className="bg-white border rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Additional Information
                      </h4>
                      <div className="space-y-3">
                        {staffInfo?.qualification && (
                          <div>
                            <p className="text-xs text-gray-500">Qualification</p>
                            <p className="font-medium text-gray-900">{staffInfo.qualification}</p>
                          </div>
                        )}
                        {staffInfo?.experience && (
                          <div>
                            <p className="text-xs text-gray-500">Years of Experience</p>
                            <p className="font-medium text-gray-900">{staffInfo.experience} years</p>
                          </div>
                        )}
                        {staffInfo?.certifications && (
                          <div>
                            <p className="text-xs text-gray-500">Certifications</p>
                            <p className="font-medium text-gray-900 text-sm">{staffInfo.certifications}</p>
                          </div>
                        )}
                        {staffInfo?.createdAt && (
                          <div>
                            <p className="text-xs text-gray-500">Account Created</p>
                            <p className="font-medium text-gray-900">{formatDate(staffInfo.createdAt)}</p>
                          </div>
                        )}
                        {staffInfo?.lastLogin && (
                          <div>
                            <p className="text-xs text-gray-500">Last Login</p>
                            <p className="font-medium text-gray-900">{formatDate(staffInfo.lastLogin)}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Schedule Tab */}
              {activeTab === 'schedule' && (
                <div className="p-6">
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-2">Work Schedule</h3>
                    <p className="text-sm text-gray-600">Weekly work schedule and timings</p>
                  </div>
                  
                  <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-gray-600 font-medium">Schedule information not available</p>
                    <p className="text-gray-500 text-sm mt-1">Schedule details will appear here once configured</p>
                  </div>
                </div>
              )}

              {/* Performance Tab */}
              {activeTab === 'performance' && (
                <div className="p-6">
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-2">Activity Log</h3>
                    <p className="text-sm text-gray-600">Recent activities and performance records</p>
                  </div>
                  
                  {activityLogs.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-lg">
                      <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 00-2-2m0 0h6m-6 0a2 2 0 00-2-2m8 2a2 2 0 002-2V5a2 2 0 00-2-2h-2a2 2 0 00-2 2v14a2 2 0 002 2h2z" />
                      </svg>
                      <p className="text-gray-600 font-medium">No activity logs available</p>
                      <p className="text-gray-500 text-sm mt-1">Activity records will appear here once data is collected</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {activityLogs.map((log) => (
                        <div key={log.id} className="bg-white border rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900">{log.action}</h4>
                              {log.description && (
                                <p className="text-sm text-gray-600 mt-1">{log.description}</p>
                              )}
                            </div>
                            <span className="text-xs text-gray-500 ml-4">{formatDateTime(log.timestamp)}</span>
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

export default StaffProfileModal;
