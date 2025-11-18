import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, orderBy, limit, doc, getDoc } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import { useTheme } from '../../context/ThemeContext';
import { SunIcon, MoonIcon } from '../icons/ThemeIcons';
import toast from 'react-hot-toast';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  userRole: 'student' | 'teacher' | 'parent' | 'staff' | 'regOperator';
}

interface UserData {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  avatar?: string;
  schoolId: string;
  role: string;
  // Student specific
  grade?: number | string;
  // Teacher specific
  subjects?: string[];
  // Staff specific
  position?: string;
  department?: string;
}

type TabType = 'profile' | 'grades' | 'attendance' | 'payments' | 'settings';

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  userId,
  userRole,
}) => {
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<TabType>('profile');
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [grades, setGrades] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);

  useEffect(() => {
    if (isOpen && userId) {
      loadUserData();
    }
  }, [isOpen, userId]);

  useEffect(() => {
    if (isOpen && userId && userData) {
      loadTabData();
    }
  }, [activeTab, isOpen, userId, userData]);

  const loadUserData = async () => {
    setLoading(true);
    try {
      const userDoc = await getDoc(doc(db, 'users', userId));
      
      if (userDoc.exists()) {
        setUserData(userDoc.data() as UserData);
      } else {
        toast.error('User not found');
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      toast.error('Failed to load user data');
    } finally {
      setLoading(false);
    }
  };

  const loadTabData = async () => {
    if (activeTab === 'profile' || activeTab === 'settings') return;
    
    setLoading(true);
    try {
      switch (activeTab) {
        case 'grades':
          await loadGrades();
          break;
        case 'attendance':
          await loadAttendance();
          break;
        case 'payments':
          await loadPayments();
          break;
      }
    } catch (error) {
      console.error('Error loading tab data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const loadGrades = async () => {
    if (userRole !== 'student' && userRole !== 'teacher') {
      setGrades([]);
      return;
    }

    try {
      const gradesRef = collection(db, 'gradeSubmissions');
      const q = query(
        gradesRef,
        where('schoolId', '==', userData?.schoolId),
        orderBy('submittedAt', 'desc'),
        limit(50)
      );
      const snapshot = await getDocs(q);
      
      const gradesList: any[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        gradesList.push({
          id: doc.id,
          ...data,
        });
      });
      
      setGrades(gradesList);
    } catch (error) {
      console.error('Error loading grades:', error);
      setGrades([]);
    }
  };

  const loadAttendance = async () => {
    try {
      const attendanceRef = collection(db, 'attendance');
      const q = query(
        attendanceRef,
        where('schoolId', '==', userData?.schoolId),
        where('userId', '==', userId),
        orderBy('date', 'desc'),
        limit(100)
      );
      const snapshot = await getDocs(q);
      
      const attendanceList: any[] = [];
      snapshot.forEach((doc) => {
        attendanceList.push({
          id: doc.id,
          ...doc.data(),
        });
      });
      
      setAttendance(attendanceList);
    } catch (error) {
      console.error('Error loading attendance:', error);
      setAttendance([]);
    }
  };

  const loadPayments = async () => {
    if (userRole !== 'student' && userRole !== 'parent') {
      setPayments([]);
      return;
    }

    try {
      const paymentsRef = collection(db, 'payments');
      const q = query(
        paymentsRef,
        where('schoolId', '==', userData?.schoolId),
        where('userId', '==', userId),
        orderBy('dueDate', 'desc'),
        limit(50)
      );
      const snapshot = await getDocs(q);
      
      const paymentsList: any[] = [];
      snapshot.forEach((doc) => {
        paymentsList.push({
          id: doc.id,
          ...doc.data(),
        });
      });
      
      setPayments(paymentsList);
    } catch (error) {
      console.error('Error loading payments:', error);
      setPayments([]);
    }
  };

  const getUserInitials = () => {
    if (!userData) return 'U';
    return `${userData.firstName?.charAt(0) || ''}${userData.lastName?.charAt(0) || ''}`.toUpperCase();
  };

  const getRoleLabel = (role: string) => {
    const labels: { [key: string]: string } = {
      student: 'Student',
      teacher: 'Teacher',
      parent: 'Parent',
      staff: 'Staff',
      regOperator: 'Registration Operator',
    };
    return labels[role] || role;
  };

  const getAvailableTabs = () => {
    const tabs: TabType[] = ['profile'];
    
    if (userRole === 'student' || userRole === 'teacher') {
      tabs.push('grades');
    }
    
    if (userRole === 'student' || userRole === 'teacher' || userRole === 'staff') {
      tabs.push('attendance');
    }
    
    if (userRole === 'student' || userRole === 'parent') {
      tabs.push('payments');
    }
    
    // Settings tab available for all users
    tabs.push('settings');
    
    return tabs;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Backdrop */}
        <div 
          className="fixed inset-0 transition-opacity bg-neutral-500 bg-opacity-75"
          onClick={onClose}
        />

        {/* Modal */}
        <div className="inline-block w-full max-w-5xl my-8 overflow-hidden text-left align-middle transition-all transform bg-white dark:bg-neutral-800 rounded-xl shadow-2xl">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-5 text-white">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-4">
                {/* Avatar */}
                <div className="flex-shrink-0">
                  {userData?.avatar ? (
                    <img
                      src={userData.avatar}
                      alt={`${userData.firstName} ${userData.lastName}`}
                      className="w-20 h-20 rounded-full object-cover border-4 border-white/30 shadow-lg"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white text-2xl font-bold border-4 border-white/30 shadow-lg">
                      {getUserInitials()}
                    </div>
                  )}
                </div>

                {/* User Info */}
                <div>
                  <h2 className="text-2xl font-bold mb-1">
                    {userData?.firstName} {userData?.lastName}
                  </h2>
                  <div className="flex items-center gap-4 text-purple-100 text-sm flex-wrap">
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      {userData?.email}
                    </span>
                    
                    {userRole === 'student' && userData?.grade && (
                      <span className="flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                        Grade {userData.grade}
                      </span>
                    )}

                    <span className="flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded-full">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                      </svg>
                      {getRoleLabel(userRole)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Close Button */}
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
          <div className="border-b bg-gray-50 dark:bg-neutral-900">
            <div className="flex px-6">
              {getAvailableTabs().map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-4 font-medium text-sm transition-colors relative ${
                    activeTab === tab
                      ? 'text-purple-600 dark:text-purple-400 border-b-2 border-purple-600'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="overflow-y-auto max-h-[60vh] p-6">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600" />
              </div>
            ) : (
              <>
                {activeTab === 'profile' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          First Name
                        </label>
                        <div className="px-4 py-2 bg-gray-50 dark:bg-neutral-700 rounded-lg">
                          {userData?.firstName}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Last Name
                        </label>
                        <div className="px-4 py-2 bg-gray-50 dark:bg-neutral-700 rounded-lg">
                          {userData?.lastName}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Email
                        </label>
                        <div className="px-4 py-2 bg-gray-50 dark:bg-neutral-700 rounded-lg">
                          {userData?.email}
                        </div>
                      </div>
                      {userData?.phoneNumber && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Phone Number
                          </label>
                          <div className="px-4 py-2 bg-gray-50 dark:bg-neutral-700 rounded-lg">
                            {userData.phoneNumber}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'grades' && (
                  <div>
                    {grades.length === 0 ? (
                      <div className="text-center py-12 bg-gray-50 dark:bg-neutral-700 rounded-lg">
                        <p className="text-gray-600 dark:text-gray-400">No grade submissions found</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {grades.map((grade) => (
                          <div key={grade.id} className="p-4 bg-gray-50 dark:bg-neutral-700 rounded-lg">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-medium">{grade.subject || 'Subject'}</p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                  {grade.teacherName || 'Unknown Teacher'}
                                </p>
                              </div>
                              <span className="text-xs text-gray-500">
                                {grade.submittedAt?.toDate?.()?.toLocaleDateString() || 'N/A'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'attendance' && (
                  <div>
                    {attendance.length === 0 ? (
                      <div className="text-center py-12 bg-gray-50 dark:bg-neutral-700 rounded-lg">
                        <p className="text-gray-600 dark:text-gray-400">No attendance records found</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {attendance.map((record) => (
                          <div key={record.id} className="p-4 bg-gray-50 dark:bg-neutral-700 rounded-lg flex justify-between items-center">
                            <div>
                              <p className="font-medium">{new Date(record.date).toLocaleDateString()}</p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">{record.markedByName || 'Unknown'}</p>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              record.status === 'present' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                              record.status === 'absent' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' :
                              record.status === 'late' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
                              'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                            }`}>
                              {record.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'payments' && (
                  <div>
                    {payments.length === 0 ? (
                      <div className="text-center py-12 bg-gray-50 dark:bg-neutral-700 rounded-lg">
                        <p className="text-gray-600 dark:text-gray-400">No payment records found</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {payments.map((payment) => (
                          <div key={payment.id} className="p-4 bg-gray-50 dark:bg-neutral-700 rounded-lg">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-medium">{payment.feeName}</p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                  Due: {new Date(payment.dueDate).toLocaleDateString()}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="font-bold">{payment.currency} {payment.amount}</p>
                                <span className={`text-xs px-2 py-1 rounded-full ${
                                  payment.status === 'completed' ? 'bg-green-100 text-green-800' :
                                  payment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-red-100 text-red-800'
                                }`}>
                                  {payment.status}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'settings' && (
                  <div className="space-y-6">
                    {/* Appearance Settings */}
                    <div className="bg-white dark:bg-neutral-700 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">
                        Appearance
                      </h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                            Theme
                          </label>
                          <div className="grid grid-cols-2 gap-3">
                            {/* Light Theme */}
                            <button
                              onClick={() => setTheme('light')}
                              className={`
                                p-4 rounded-lg border-2 transition-all
                                ${theme === 'light'
                                  ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                                  : 'border-gray-300 dark:border-gray-600 hover:border-purple-300'
                                }
                              `}
                            >
                              <div className="flex items-center gap-3">
                                <div className="p-2 rounded-full bg-white shadow-sm">
                                  <SunIcon className="w-6 h-6 text-yellow-500" />
                                </div>
                                <div className="text-left">
                                  <p className="font-medium text-gray-800 dark:text-gray-100">
                                    Light
                                  </p>
                                  <p className="text-xs text-gray-600 dark:text-gray-400">
                                    Bright and clear
                                  </p>
                                </div>
                              </div>
                            </button>

                            {/* Dark Theme */}
                            <button
                              onClick={() => setTheme('dark')}
                              className={`
                                p-4 rounded-lg border-2 transition-all
                                ${theme === 'dark'
                                  ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                                  : 'border-gray-300 dark:border-gray-600 hover:border-purple-300'
                                }
                              `}
                            >
                              <div className="flex items-center gap-3">
                                <div className="p-2 rounded-full bg-gray-800 shadow-sm">
                                  <MoonIcon className="w-6 h-6 text-blue-400" />
                                </div>
                                <div className="text-left">
                                  <p className="font-medium text-gray-800 dark:text-gray-100">
                                    Dark
                                  </p>
                                  <p className="text-xs text-gray-600 dark:text-gray-400">
                                    Easy on the eyes
                                  </p>
                                </div>
                              </div>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Notification Preferences - Hide for superAdmin */}
                    {userRole !== 'regOperator' && (
                      <div className="bg-white dark:bg-neutral-700 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">
                          Notification Preferences
                        </h3>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium text-gray-800 dark:text-gray-100">
                                Email Notifications
                              </p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Receive notifications via email
                              </p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input type="checkbox" defaultChecked className="sr-only peer" />
                              <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 dark:peer-focus:ring-purple-800 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-purple-600"></div>
                            </label>
                          </div>

                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium text-gray-800 dark:text-gray-100">
                                Grade Updates
                              </p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Get notified when grades are published
                              </p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input type="checkbox" defaultChecked className="sr-only peer" />
                              <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 dark:peer-focus:ring-purple-800 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-purple-600"></div>
                            </label>
                          </div>

                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium text-gray-800 dark:text-gray-100">
                                Announcements
                              </p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Receive school announcements
                              </p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input type="checkbox" defaultChecked className="sr-only peer" />
                              <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 dark:peer-focus:ring-purple-800 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-purple-600"></div>
                            </label>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Account Security */}
                    <div className="bg-white dark:bg-neutral-700 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">
                        Account Security
                      </h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-800 dark:text-gray-100">
                              Password
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Last changed 30 days ago
                            </p>
                          </div>
                          <button className="px-4 py-2 text-sm font-medium text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg transition-colors">
                            Change Password
                          </button>
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-800 dark:text-gray-100">
                              Two-Factor Authentication
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Add an extra layer of security
                            </p>
                          </div>
                          <button className="px-4 py-2 text-sm font-medium text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg transition-colors">
                            Enable
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer */}
          <div className="border-t bg-gray-50 dark:bg-neutral-900 px-6 py-4 flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-200 dark:bg-neutral-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-neutral-600 font-medium transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfileModal;
