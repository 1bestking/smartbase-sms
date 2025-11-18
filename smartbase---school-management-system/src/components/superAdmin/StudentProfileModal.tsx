import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { showToast } from '../../utils/toast';

interface StudentProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentId: string;
  studentData: {
    firstName: string;
    lastName: string;
    email: string;
    schoolName?: string;
    schoolId: string;
    avatar?: string;
    grade?: number | string;
  };
}

interface GradeSubmission {
  id: string;
  submittedAt: any;
  subject?: string;
  teacherName?: string;
  grades?: any;
}

interface AttendanceRecord {
  id: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  markedByName?: string;
}

interface PaymentRecord {
  id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'refunded';
  feeName: string;
  dueDate: string;
  paidDate?: string;
  method?: string;
}

type TabType = 'profile' | 'grades' | 'attendance' | 'payments';

export const StudentProfileModal: React.FC<StudentProfileModalProps> = ({
  isOpen,
  onClose,
  studentId,
  studentData,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('profile');
  const [loading, setLoading] = useState(true);
  const [grades, setGrades] = useState<GradeSubmission[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [attendanceStats, setAttendanceStats] = useState({
    total: 0,
    present: 0,
    absent: 0,
    late: 0,
    excused: 0,
    rate: 0,
  });
  const [paymentStats, setPaymentStats] = useState({
    total: 0,
    paid: 0,
    pending: 0,
    overdue: 0,
  });
  const [studentAvatar, setStudentAvatar] = useState<string | null>(null);
  const [studentGrade, setStudentGrade] = useState<number | string | null>(null);
  const [studentInfo, setStudentInfo] = useState<any>(null);

  useEffect(() => {
    if (isOpen && studentId) {
      loadStudentAvatar();
      loadStudentData();
    }
  }, [isOpen, studentId, activeTab]);

  const loadStudentAvatar = async () => {
    try {
      // If avatar is provided in studentData, use it
      if (studentData.avatar) {
        setStudentAvatar(studentData.avatar);
      }

      // If grade is provided, use it
      if (studentData.grade) {
        setStudentGrade(studentData.grade);
      }

      // Otherwise, fetch from Firestore
      const usersRef = collection(db, 'users');
      const userDoc = await getDocs(query(usersRef, where('__name__', '==', studentId), limit(1)));
      
      if (!userDoc.empty) {
        const userData = userDoc.docs[0].data();
        if (!studentData.avatar) {
          setStudentAvatar(userData.avatar || null);
        }
        if (!studentData.grade) {
          setStudentGrade(userData.grade || null);
        }
        // Store full user info for profile tab
        setStudentInfo(userData);
      }
    } catch (error) {
      console.error('Error loading student data:', error);
      setStudentAvatar(null);
    }
  };

  const loadStudentData = async () => {
    setLoading(true);
    try {
      switch (activeTab) {
        case 'profile':
          // Profile data is already loaded by loadStudentAvatar
          setLoading(false);
          break;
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
      console.error('Error loading student data:', error);
      showToast.error('Failed to load student data');
    } finally {
      setLoading(false);
    }
  };

  const loadGrades = async () => {
    try {
      const gradesRef = collection(db, 'gradeSubmissions');
      const q = query(
        gradesRef,
        where('schoolId', '==', studentData.schoolId),
        orderBy('submittedAt', 'desc'),
        limit(50)
      );
      const snapshot = await getDocs(q);
      
      const allGrades: GradeSubmission[] = [];
      snapshot.docs.forEach((doc) => {
        const data = doc.data();
        // Check if this submission contains data for the student
        if (data.tableData?.data) {
          const tableData = Array.isArray(data.tableData.data) 
            ? data.tableData.data 
            : reconstructTableData(data.tableData.data);
          
          // Search for student in the table
          const hasStudentData = tableData.some((row: any[]) => 
            row.some((cell: any) => 
              cell?.content?.toLowerCase().includes(studentData.firstName.toLowerCase()) ||
              cell?.content?.toLowerCase().includes(studentData.lastName.toLowerCase())
            )
          );

          if (hasStudentData) {
            allGrades.push({
              id: doc.id,
              submittedAt: data.submittedAt,
              subject: data.subject || 'N/A',
              teacherName: data.teacherName || 'Unknown',
              grades: data.tableData,
            });
          }
        }
      });
      
      setGrades(allGrades);
    } catch (error) {
      console.error('Error loading grades:', error);
      setGrades([]);
    }
  };

  const reconstructTableData = (flatData: any): any[][] => {
    if (!flatData || !Array.isArray(flatData)) return [];
    
    const maxRow = Math.max(...flatData.map((cell: any) => cell._row || 0));
    const maxCol = Math.max(...flatData.map((cell: any) => cell._col || 0));
    const table: any[][] = Array(maxRow + 1).fill(null).map(() => Array(maxCol + 1).fill(null));
    
    flatData.forEach((cell: any) => {
      if (cell._row !== undefined && cell._col !== undefined) {
        table[cell._row][cell._col] = cell;
      }
    });
    
    return table;
  };

  const loadAttendance = async () => {
    try {
      const attendanceRef = collection(db, 'attendance');
      const q = query(
        attendanceRef,
        where('schoolId', '==', studentData.schoolId),
        where('studentId', '==', studentId),
        orderBy('date', 'desc'),
        limit(100)
      );
      const snapshot = await getDocs(q);
      
      const records: AttendanceRecord[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as AttendanceRecord[];
      
      setAttendance(records);
      
      // Calculate statistics
      const stats = {
        total: records.length,
        present: records.filter((r) => r.status === 'present').length,
        absent: records.filter((r) => r.status === 'absent').length,
        late: records.filter((r) => r.status === 'late').length,
        excused: records.filter((r) => r.status === 'excused').length,
        rate: 0,
      };
      
      stats.rate = stats.total > 0 
        ? Math.round(((stats.present + stats.late) / stats.total) * 100) 
        : 0;
      
      setAttendanceStats(stats);
    } catch (error) {
      console.error('Error loading attendance:', error);
      setAttendance([]);
    }
  };

  const loadPayments = async () => {
    try {
      const paymentsRef = collection(db, 'payments');
      const q = query(
        paymentsRef,
        where('schoolId', '==', studentData.schoolId),
        where('studentId', '==', studentId),
        orderBy('dueDate', 'desc'),
        limit(50)
      );
      const snapshot = await getDocs(q);
      
      const records: PaymentRecord[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as PaymentRecord[];
      
      setPayments(records);
      
      // Calculate statistics
      const now = new Date();
      const stats = {
        total: records.reduce((sum, r) => sum + r.amount, 0),
        paid: records.filter((r) => r.status === 'completed').reduce((sum, r) => sum + r.amount, 0),
        pending: records.filter((r) => r.status === 'pending').reduce((sum, r) => sum + r.amount, 0),
        overdue: records.filter((r) => 
          r.status === 'pending' && new Date(r.dueDate) < now
        ).reduce((sum, r) => sum + r.amount, 0),
      };
      
      setPaymentStats(stats);
    } catch (error) {
      console.error('Error loading payments:', error);
      setPayments([]);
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
    switch (status) {
      case 'present':
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'absent':
      case 'overdue':
        return 'bg-red-100 text-red-800';
      case 'late':
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'excused':
        return 'bg-blue-100 text-blue-800';
      case 'refunded':
        return 'bg-gray-100 text-gray-800';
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
                {studentAvatar ? (
                  <img
                    src={studentAvatar}
                    alt={`${studentData.firstName} ${studentData.lastName}`}
                    className="w-20 h-20 rounded-full object-cover border-4 border-white/30 shadow-lg"
                    onError={(e) => {
                      // Fallback to initials if image fails to load
                      e.currentTarget.style.display = 'none';
                      const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div
                  className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white text-2xl font-bold border-4 border-white/30 shadow-lg"
                  style={{ display: studentAvatar ? 'none' : 'flex' }}
                >
                  {studentData.firstName.charAt(0)}{studentData.lastName.charAt(0)}
                </div>
              </div>
              
              {/* Student Info */}
              <div>
                <h2 className="text-2xl font-bold mb-1">
                  {studentData.firstName} {studentData.lastName}
                </h2>
                <div className="flex items-center gap-4 text-purple-100 text-sm">
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  {studentData.email}
                </span>
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                  {studentGrade ? `Grade ${studentGrade}` : 'Class not assigned'}
                </span>
                <span className="flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded-full">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                  </svg>
                  ID: {studentId.substring(0, 8)}...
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
              onClick={() => setActiveTab('grades')}
              className={`px-6 py-4 font-medium text-sm transition-colors relative ${
                activeTab === 'grades'
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Grade Sheet
              </div>
            </button>
            <button
              onClick={() => setActiveTab('attendance')}
              className={`px-6 py-4 font-medium text-sm transition-colors relative ${
                activeTab === 'attendance'
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                Attendance
              </div>
            </button>
            <button
              onClick={() => setActiveTab('payments')}
              className={`px-6 py-4 font-medium text-sm transition-colors relative ${
                activeTab === 'payments'
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Payment Track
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
                    <h3 className="text-lg font-semibold mb-2">Student Information</h3>
                    <p className="text-sm text-gray-600">Personal details and contact information</p>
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
                          <p className="font-medium text-gray-900">{studentData.firstName || 'Not provided'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Last Name</p>
                          <p className="font-medium text-gray-900">{studentData.lastName || 'Not provided'}</p>
                        </div>
                        {/* DATE OF BIRTH - ALWAYS DISPLAYED */}
                        <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 -mx-1">
                          <p className="text-xs text-purple-700 font-semibold flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            Date of Birth
                          </p>
                          <p className="font-bold text-gray-900 mt-1">
                            {studentInfo?.dateOfBirth ? formatDate(studentInfo.dateOfBirth) : (
                              <span className="text-red-600 text-sm">⚠️ Not provided - Please update</span>
                            )}
                          </p>
                        </div>
                        {studentInfo?.age && (
                          <div>
                            <p className="text-xs text-gray-500">Age</p>
                            <p className="font-medium text-gray-900">{studentInfo.age} years</p>
                          </div>
                        )}
                        {studentInfo?.gender && (
                          <div>
                            <p className="text-xs text-gray-500">Gender</p>
                            <p className="font-medium text-gray-900 capitalize">{studentInfo.gender}</p>
                          </div>
                        )}
                        {studentGrade && (
                          <div>
                            <p className="text-xs text-gray-500">Grade/Class</p>
                            <p className="font-medium text-gray-900">Grade {studentGrade}</p>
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
                        {studentData.email && (
                          <div>
                            <p className="text-xs text-gray-500">Email Address</p>
                            <p className="font-medium text-gray-900 break-all">{studentData.email}</p>
                          </div>
                        )}
                        {studentInfo?.phoneNumber && (
                          <div>
                            <p className="text-xs text-gray-500">Phone Number</p>
                            <p className="font-medium text-gray-900">{studentInfo.phoneNumber}</p>
                          </div>
                        )}
                        {studentInfo?.address && (
                          <div>
                            <p className="text-xs text-gray-500">Address</p>
                            <p className="font-medium text-gray-900">{studentInfo.address}</p>
                          </div>
                        )}
                        {studentInfo?.emergencyContact && (
                          <div>
                            <p className="text-xs text-gray-500">Emergency Contact</p>
                            <p className="font-medium text-gray-900">{studentInfo.emergencyContact}</p>
                          </div>
                        )}
                        {studentInfo?.emergencyContactPhone && (
                          <div>
                            <p className="text-xs text-gray-500">Emergency Contact Phone</p>
                            <p className="font-medium text-gray-900">{studentInfo.emergencyContactPhone}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Academic Information */}
                    <div className="bg-white border rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                        Academic Information
                      </h4>
                      <div className="space-y-3">
                        {studentData.schoolName && (
                          <div>
                            <p className="text-xs text-gray-500">School</p>
                            <p className="font-medium text-gray-900">{studentData.schoolName}</p>
                          </div>
                        )}
                        {studentInfo?.previousSchool && (
                          <div>
                            <p className="text-xs text-gray-500">Previous School</p>
                            <p className="font-medium text-gray-900">{studentInfo.previousSchool}</p>
                          </div>
                        )}
                        {studentInfo?.enrollmentDate && (
                          <div>
                            <p className="text-xs text-gray-500">Enrollment Date</p>
                            <p className="font-medium text-gray-900">{formatDate(studentInfo.enrollmentDate)}</p>
                          </div>
                        )}
                        {studentInfo?.status && (
                          <div>
                            <p className="text-xs text-gray-500">Status</p>
                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                              studentInfo.status === 'Active' ? 'bg-green-100 text-green-800' :
                              studentInfo.status === 'Inactive' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {studentInfo.status}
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
                        {studentInfo?.nationality && (
                          <div>
                            <p className="text-xs text-gray-500">Nationality</p>
                            <p className="font-medium text-gray-900">{studentInfo.nationality}</p>
                          </div>
                        )}
                        {studentInfo?.bloodGroup && (
                          <div>
                            <p className="text-xs text-gray-500">Blood Group</p>
                            <p className="font-medium text-gray-900">{studentInfo.bloodGroup}</p>
                          </div>
                        )}
                        {studentInfo?.medicalConditions && (
                          <div>
                            <p className="text-xs text-gray-500">Medical Conditions</p>
                            <p className="font-medium text-gray-900">{studentInfo.medicalConditions}</p>
                          </div>
                        )}
                        {studentInfo?.additionalInfo && (
                          <div>
                            <p className="text-xs text-gray-500">Additional Notes</p>
                            <p className="font-medium text-gray-900 text-sm">{studentInfo.additionalInfo}</p>
                          </div>
                        )}
                        {studentInfo?.createdAt && (
                          <div>
                            <p className="text-xs text-gray-500">Account Created</p>
                            <p className="font-medium text-gray-900">{formatDate(studentInfo.createdAt)}</p>
                          </div>
                        )}
                        {studentInfo?.lastLogin && (
                          <div>
                            <p className="text-xs text-gray-500">Last Login</p>
                            <p className="font-medium text-gray-900">{formatDate(studentInfo.lastLogin)}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Empty state if no additional info */}
                  {!studentInfo && (
                    <div className="text-center py-12 bg-gray-50 rounded-lg mt-6">
                      <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p className="text-gray-600 font-medium">No additional information available</p>
                      <p className="text-gray-500 text-sm mt-1">Additional details will appear here once added</p>
                    </div>
                  )}
                </div>
              )}

              {/* Grades Tab */}
              {activeTab === 'grades' && (
                <div className="p-6">
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-2">Grade Submissions</h3>
                    <p className="text-sm text-gray-600">Recent grade submissions containing this student's data</p>
                  </div>
                  
                  {grades.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-lg">
                      <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <p className="text-gray-600 font-medium">No grade submissions found</p>
                      <p className="text-gray-500 text-sm mt-1">Grade submissions will appear here once teachers submit them</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {grades.map((grade) => (
                        <div key={grade.id} className="bg-white border rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h4 className="font-semibold text-gray-900">{grade.subject}</h4>
                              <p className="text-sm text-gray-600">Teacher: {grade.teacherName}</p>
                            </div>
                            <span className="text-sm text-gray-500">{formatDate(grade.submittedAt)}</span>
                          </div>
                          <div className="mt-3 pt-3 border-t">
                            <p className="text-xs text-gray-500 mb-1">Submission ID: {grade.id.substring(0, 12)}...</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Attendance Tab */}
              {activeTab === 'attendance' && (
                <div className="p-6">
                  {/* Statistics */}
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4">
                      <p className="text-sm text-blue-700 font-medium">Total Days</p>
                      <p className="text-2xl font-bold text-blue-900 mt-1">{attendanceStats.total}</p>
                    </div>
                    <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4">
                      <p className="text-sm text-green-700 font-medium">Present</p>
                      <p className="text-2xl font-bold text-green-900 mt-1">{attendanceStats.present}</p>
                    </div>
                    <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-4">
                      <p className="text-sm text-red-700 font-medium">Absent</p>
                      <p className="text-2xl font-bold text-red-900 mt-1">{attendanceStats.absent}</p>
                    </div>
                    <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-4">
                      <p className="text-sm text-yellow-700 font-medium">Late</p>
                      <p className="text-2xl font-bold text-yellow-900 mt-1">{attendanceStats.late}</p>
                    </div>
                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4">
                      <p className="text-sm text-purple-700 font-medium">Attendance Rate</p>
                      <p className="text-2xl font-bold text-purple-900 mt-1">{attendanceStats.rate}%</p>
                    </div>
                  </div>

                  {/* Records */}
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold mb-2">Attendance Records</h3>
                    <p className="text-sm text-gray-600">Last 100 attendance records</p>
                  </div>

                  {attendance.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-lg">
                      <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                      <p className="text-gray-600 font-medium">No attendance records found</p>
                      <p className="text-gray-500 text-sm mt-1">Attendance records will appear here once marked</p>
                    </div>
                  ) : (
                    <div className="bg-white border rounded-lg overflow-hidden">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Marked By</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {attendance.map((record) => (
                            <tr key={record.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 text-sm text-gray-900">{record.date}</td>
                              <td className="px-6 py-4">
                                <span className={`px-3 py-1 text-xs font-semibold rounded-full capitalize ${getStatusColor(record.status)}`}>
                                  {record.status}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-600">{record.markedByName || 'System'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Payments Tab */}
              {activeTab === 'payments' && (
                <div className="p-6">
                  {/* Statistics */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-lg p-4">
                      <p className="text-sm text-indigo-700 font-medium">Total Amount</p>
                      <p className="text-2xl font-bold text-indigo-900 mt-1">
                        {payments[0]?.currency || '$'}{paymentStats.total.toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4">
                      <p className="text-sm text-green-700 font-medium">Paid</p>
                      <p className="text-2xl font-bold text-green-900 mt-1">
                        {payments[0]?.currency || '$'}{paymentStats.paid.toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-4">
                      <p className="text-sm text-yellow-700 font-medium">Pending</p>
                      <p className="text-2xl font-bold text-yellow-900 mt-1">
                        {payments[0]?.currency || '$'}{paymentStats.pending.toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-4">
                      <p className="text-sm text-red-700 font-medium">Overdue</p>
                      <p className="text-2xl font-bold text-red-900 mt-1">
                        {payments[0]?.currency || '$'}{paymentStats.overdue.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* Records */}
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold mb-2">Payment History</h3>
                    <p className="text-sm text-gray-600">All payment transactions</p>
                  </div>

                  {payments.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-lg">
                      <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      <p className="text-gray-600 font-medium">No payment records found</p>
                      <p className="text-gray-500 text-sm mt-1">Payment records will appear here once created</p>
                    </div>
                  ) : (
                    <div className="bg-white border rounded-lg overflow-hidden">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fee Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Paid Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Method</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {payments.map((payment) => (
                            <tr key={payment.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 text-sm font-medium text-gray-900">{payment.feeName}</td>
                              <td className="px-6 py-4 text-sm text-gray-900">
                                {payment.currency}{payment.amount.toFixed(2)}
                              </td>
                              <td className="px-6 py-4">
                                <span className={`px-3 py-1 text-xs font-semibold rounded-full capitalize ${getStatusColor(payment.status)}`}>
                                  {payment.status}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-600">{payment.dueDate}</td>
                              <td className="px-6 py-4 text-sm text-gray-600">{payment.paidDate || '-'}</td>
                              <td className="px-6 py-4 text-sm text-gray-600 capitalize">{payment.method || '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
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

export default StudentProfileModal;
