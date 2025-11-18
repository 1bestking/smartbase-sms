import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { showToast } from '../../utils/toast';

interface ParentProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  parentId: string;
  parentData: {
    firstName: string;
    lastName: string;
    email: string;
    schoolName?: string;
    schoolId: string;
    avatar?: string;
    role: string;
  };
}

interface ChildRecord {
  id: string;
  firstName: string;
  lastName: string;
  grade: number | string;
  avatar?: string;
  status: string;
}

interface PaymentSummary {
  total: number;
  paid: number;
  pending: number;
  overdue: number;
  currency: string;
}

type TabType = 'profile' | 'children' | 'communications' | 'payments';

export const ParentProfileModal: React.FC<ParentProfileModalProps> = ({
  isOpen,
  onClose,
  parentId,
  parentData,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('profile');
  const [loading, setLoading] = useState(true);
  const [parentInfo, setParentInfo] = useState<any>(null);
  const [parentAvatar, setParentAvatar] = useState<string | null>(null);
  const [children, setChildren] = useState<ChildRecord[]>([]);
  const [paymentSummary, setPaymentSummary] = useState<PaymentSummary>({
    total: 0,
    paid: 0,
    pending: 0,
    overdue: 0,
    currency: '$',
  });

  useEffect(() => {
    if (isOpen && parentId) {
      loadParentData();
    }
  }, [isOpen, parentId]);

  useEffect(() => {
    if (isOpen && activeTab === 'children') {
      loadChildren();
    } else if (isOpen && activeTab === 'payments') {
      loadPaymentSummary();
    }
  }, [isOpen, activeTab]);

  const loadParentData = async () => {
    setLoading(true);
    try {
      if (parentData.avatar) {
        setParentAvatar(parentData.avatar);
      }

      const usersRef = collection(db, 'users');
      const userDoc = await getDocs(query(usersRef, where('__name__', '==', parentId), limit(1)));
      
      if (!userDoc.empty) {
        const userData = userDoc.docs[0].data();
        if (!parentData.avatar) {
          setParentAvatar(userData.avatar || null);
        }
        setParentInfo(userData);
      }
    } catch (error) {
      console.error('Error loading parent data:', error);
      showToast.error('Failed to load parent data');
    } finally {
      setLoading(false);
    }
  };

  const loadChildren = async () => {
    setLoading(true);
    try {
      // Query users collection for students linked to this parent
      const usersRef = collection(db, 'users');
      const q = query(
        usersRef,
        where('schoolId', '==', parentData.schoolId),
        where('role', '==', 'student'),
        where('parentId', '==', parentId)
      );
      
      const snapshot = await getDocs(q);
      const childrenData: ChildRecord[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        firstName: doc.data().firstName || '',
        lastName: doc.data().lastName || '',
        grade: doc.data().grade || 'N/A',
        avatar: doc.data().avatar || '',
        status: doc.data().status || 'Active',
      }));

      setChildren(childrenData);
    } catch (error) {
      console.error('Error loading children:', error);
      showToast.error('Failed to load children');
      setChildren([]);
    } finally {
      setLoading(false);
    }
  };

  const loadPaymentSummary = async () => {
    setLoading(true);
    try {
      // Get all children IDs
      const usersRef = collection(db, 'users');
      const childrenQuery = query(
        usersRef,
        where('schoolId', '==', parentData.schoolId),
        where('role', '==', 'student'),
        where('parentId', '==', parentId)
      );
      
      const childrenSnapshot = await getDocs(childrenQuery);
      const childrenIds = childrenSnapshot.docs.map(doc => doc.id);

      if (childrenIds.length === 0) {
        setLoading(false);
        return;
      }

      // Query payments for all children
      const paymentsRef = collection(db, 'payments');
      const paymentsQuery = query(
        paymentsRef,
        where('schoolId', '==', parentData.schoolId),
        where('studentId', 'in', childrenIds.slice(0, 10)), // Firestore limit
        limit(100)
      );

      const paymentsSnapshot = await getDocs(paymentsQuery);
      
      let total = 0;
      let paid = 0;
      let pending = 0;
      let overdue = 0;
      let currency = '$';
      const now = new Date();

      paymentsSnapshot.docs.forEach((doc) => {
        const data = doc.data();
        const amount = data.amount || 0;
        total += amount;

        if (data.currency) currency = data.currency;

        if (data.status === 'completed') {
          paid += amount;
        } else if (data.status === 'pending') {
          pending += amount;
          if (data.dueDate && new Date(data.dueDate) < now) {
            overdue += amount;
          }
        }
      });

      setPaymentSummary({ total, paid, pending, overdue, currency });
    } catch (error) {
      console.error('Error loading payment summary:', error);
      showToast.error('Failed to load payment summary');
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

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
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
        <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-5 text-white">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-4">
              {/* Profile Picture */}
              <div className="flex-shrink-0">
                {parentAvatar ? (
                  <img
                    src={parentAvatar}
                    alt={`${parentData.firstName} ${parentData.lastName}`}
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
                  style={{ display: parentAvatar ? 'none' : 'flex' }}
                >
                  {parentData.firstName.charAt(0)}{parentData.lastName.charAt(0)}
                </div>
              </div>
              
              {/* Parent Info */}
              <div>
                <h2 className="text-2xl font-bold mb-1">
                  {parentData.firstName} {parentData.lastName}
                </h2>
                <div className="flex items-center gap-4 text-green-100 text-sm">
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    {parentData.email}
                  </span>
                  <span className="flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded-full">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    Parent/Guardian
                  </span>
                  <span className="flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded-full">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                    </svg>
                    ID: {parentId.substring(0, 8)}...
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
                  ? 'text-green-600 border-b-2 border-green-600'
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
              onClick={() => setActiveTab('children')}
              className={`px-6 py-4 font-medium text-sm transition-colors relative ${
                activeTab === 'children'
                  ? 'text-green-600 border-b-2 border-green-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                Children
              </div>
            </button>
            <button
              onClick={() => setActiveTab('communications')}
              className={`px-6 py-4 font-medium text-sm transition-colors relative ${
                activeTab === 'communications'
                  ? 'text-green-600 border-b-2 border-green-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
                Communications
              </div>
            </button>
            <button
              onClick={() => setActiveTab('payments')}
              className={`px-6 py-4 font-medium text-sm transition-colors relative ${
                activeTab === 'payments'
                  ? 'text-green-600 border-b-2 border-green-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Payment Summary
              </div>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto" style={{ maxHeight: 'calc(90vh - 200px)' }}>
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mb-4"></div>
                <p className="text-gray-600">Loading data...</p>
              </div>
            </div>
          ) : (
            <>
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div className="p-6">
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-2">Parent Information</h3>
                    <p className="text-sm text-gray-600">Personal details and contact information</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Personal Information */}
                    <div className="bg-white border rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        Personal Information
                      </h4>
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs text-gray-500">First Name</p>
                          <p className="font-medium text-gray-900">{parentData.firstName || 'Not provided'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Last Name</p>
                          <p className="font-medium text-gray-900">{parentData.lastName || 'Not provided'}</p>
                        </div>
                        {parentInfo?.dateOfBirth && (
                          <div>
                            <p className="text-xs text-gray-500">Date of Birth</p>
                            <p className="font-medium text-gray-900">{formatDate(parentInfo.dateOfBirth)}</p>
                          </div>
                        )}
                        {parentInfo?.gender && (
                          <div>
                            <p className="text-xs text-gray-500">Gender</p>
                            <p className="font-medium text-gray-900 capitalize">{parentInfo.gender}</p>
                          </div>
                        )}
                        {parentInfo?.occupation && (
                          <div>
                            <p className="text-xs text-gray-500">Occupation</p>
                            <p className="font-medium text-gray-900">{parentInfo.occupation}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Contact Information */}
                    <div className="bg-white border rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        Contact Information
                      </h4>
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs text-gray-500">Email Address</p>
                          <p className="font-medium text-gray-900 break-all">{parentData.email}</p>
                        </div>
                        {parentInfo?.phoneNumber && (
                          <div>
                            <p className="text-xs text-gray-500">Phone Number</p>
                            <p className="font-medium text-gray-900">{parentInfo.phoneNumber}</p>
                          </div>
                        )}
                        {parentInfo?.alternatePhone && (
                          <div>
                            <p className="text-xs text-gray-500">Alternate Phone</p>
                            <p className="font-medium text-gray-900">{parentInfo.alternatePhone}</p>
                          </div>
                        )}
                        {parentInfo?.address && (
                          <div>
                            <p className="text-xs text-gray-500">Address</p>
                            <p className="font-medium text-gray-900">{parentInfo.address}</p>
                          </div>
                        )}
                        {parentInfo?.workAddress && (
                          <div>
                            <p className="text-xs text-gray-500">Work Address</p>
                            <p className="font-medium text-gray-900">{parentInfo.workAddress}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Relationship Information */}
                    <div className="bg-white border rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        Relationship Information
                      </h4>
                      <div className="space-y-3">
                        {parentInfo?.relationship && (
                          <div>
                            <p className="text-xs text-gray-500">Relationship to Student</p>
                            <p className="font-medium text-gray-900 capitalize">{parentInfo.relationship}</p>
                          </div>
                        )}
                        {parentInfo?.maritalStatus && (
                          <div>
                            <p className="text-xs text-gray-500">Marital Status</p>
                            <p className="font-medium text-gray-900 capitalize">{parentInfo.maritalStatus}</p>
                          </div>
                        )}
                        {parentData.schoolName && (
                          <div>
                            <p className="text-xs text-gray-500">School</p>
                            <p className="font-medium text-gray-900">{parentData.schoolName}</p>
                          </div>
                        )}
                        {parentInfo?.numberOfChildren && (
                          <div>
                            <p className="text-xs text-gray-500">Number of Children</p>
                            <p className="font-medium text-gray-900">{parentInfo.numberOfChildren}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Additional Information */}
                    <div className="bg-white border rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Additional Information
                      </h4>
                      <div className="space-y-3">
                        {parentInfo?.preferredLanguage && (
                          <div>
                            <p className="text-xs text-gray-500">Preferred Language</p>
                            <p className="font-medium text-gray-900">{parentInfo.preferredLanguage}</p>
                          </div>
                        )}
                        {parentInfo?.status && (
                          <div>
                            <p className="text-xs text-gray-500">Status</p>
                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(parentInfo.status)}`}>
                              {parentInfo.status}
                            </span>
                          </div>
                        )}
                        {parentInfo?.createdAt && (
                          <div>
                            <p className="text-xs text-gray-500">Account Created</p>
                            <p className="font-medium text-gray-900">{formatDate(parentInfo.createdAt)}</p>
                          </div>
                        )}
                        {parentInfo?.lastLogin && (
                          <div>
                            <p className="text-xs text-gray-500">Last Login</p>
                            <p className="font-medium text-gray-900">{formatDate(parentInfo.lastLogin)}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Children Tab */}
              {activeTab === 'children' && (
                <div className="p-6">
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-2">Linked Children</h3>
                    <p className="text-sm text-gray-600">Students linked to this parent account</p>
                  </div>

                  {children.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-lg">
                      <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                      <p className="text-gray-600 font-medium">No children linked</p>
                      <p className="text-gray-500 text-sm mt-1">No students are currently linked to this parent account</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {children.map((child) => (
                        <div key={child.id} className="bg-white border-2 border-gray-200 rounded-lg p-5 hover:border-green-500 hover:shadow-lg transition-all">
                          <div className="flex items-start gap-3 mb-3">
                            {child.avatar ? (
                              <img src={child.avatar} alt={child.firstName} className="w-12 h-12 rounded-full object-cover" />
                            ) : (
                              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold">
                                {child.firstName.charAt(0)}{child.lastName.charAt(0)}
                              </div>
                            )}
                            <div className="flex-1">
                              <h4 className="font-bold text-gray-900 text-lg">
                                {child.firstName} {child.lastName}
                              </h4>
                              <p className="text-sm text-gray-600">Grade {child.grade}</p>
                            </div>
                          </div>
                          <div className="mt-3 pt-3 border-t">
                            <div className="flex justify-between items-center">
                              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(child.status)}`}>
                                {child.status}
                              </span>
                              <button className="text-green-600 hover:text-green-700 text-sm font-medium">
                                View Profile →
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Communications Tab */}
              {activeTab === 'communications' && (
                <div className="p-6">
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-2">Communications History</h3>
                    <p className="text-sm text-gray-600">Messages and notifications sent to this parent</p>
                  </div>
                  
                  <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                    <p className="text-gray-600 font-medium">No communications history</p>
                    <p className="text-gray-500 text-sm mt-1">Communication records will appear here once available</p>
                  </div>
                </div>
              )}

              {/* Payments Tab */}
              {activeTab === 'payments' && (
                <div className="p-6">
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-2">Payment Summary</h3>
                    <p className="text-sm text-gray-600">Combined payment information for all children</p>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-lg p-4">
                      <p className="text-sm text-indigo-700 font-medium">Total Amount</p>
                      <p className="text-2xl font-bold text-indigo-900 mt-1">
                        {paymentSummary.currency}{paymentSummary.total.toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4">
                      <p className="text-sm text-green-700 font-medium">Paid</p>
                      <p className="text-2xl font-bold text-green-900 mt-1">
                        {paymentSummary.currency}{paymentSummary.paid.toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-4">
                      <p className="text-sm text-yellow-700 font-medium">Pending</p>
                      <p className="text-2xl font-bold text-yellow-900 mt-1">
                        {paymentSummary.currency}{paymentSummary.pending.toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-4">
                      <p className="text-sm text-red-700 font-medium">Overdue</p>
                      <p className="text-2xl font-bold text-red-900 mt-1">
                        {paymentSummary.currency}{paymentSummary.overdue.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <svg className="w-6 h-6 text-blue-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div>
                        <h4 className="font-semibold text-blue-900 mb-1">Payment Information</h4>
                        <p className="text-sm text-blue-800">
                          This summary includes all payment records for children linked to this parent account.
                          For detailed payment history, please view individual student profiles.
                        </p>
                      </div>
                    </div>
                  </div>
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

export default ParentProfileModal;
