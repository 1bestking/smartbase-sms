import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, orderBy, limit, doc, getDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { showToast } from '../../utils/toast';

interface TeacherProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  teacherId: string;
  teacherData: {
    firstName: string;
    lastName: string;
    email: string;
    schoolName?: string;
    schoolId: string;
    avatar?: string;
    role: string;
  };
}

interface ClassSubject {
  classId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  grade: number | string;
}

interface GradeTemplate {
  id: string;
  templateName: string;
  tableData: any;
  lastUpdated: any;
  status: string;
}

type TabType = 'profile' | 'grades' | 'schedule' | 'performance';

export const TeacherProfileModal: React.FC<TeacherProfileModalProps> = ({
  isOpen,
  onClose,
  teacherId,
  teacherData,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('profile');
  const [loading, setLoading] = useState(true);
  const [teacherInfo, setTeacherInfo] = useState<any>(null);
  const [teacherAvatar, setTeacherAvatar] = useState<string | null>(null);
  
  // Grades tab state
  const [classesSubjects, setClassesSubjects] = useState<ClassSubject[]>([]);
  const [selectedClass, setSelectedClass] = useState<ClassSubject | null>(null);
  const [gradeTemplates, setGradeTemplates] = useState<GradeTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<GradeTemplate | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'template'>('list'); // list of classes or template view

  useEffect(() => {
    if (isOpen && teacherId) {
      loadTeacherData();
    }
  }, [isOpen, teacherId]);

  useEffect(() => {
    if (isOpen && activeTab === 'grades') {
      loadClassesAndSubjects();
    }
  }, [isOpen, activeTab]);

  const loadTeacherData = async () => {
    setLoading(true);
    try {
      // Load teacher avatar and info
      if (teacherData.avatar) {
        setTeacherAvatar(teacherData.avatar);
      }

      const usersRef = collection(db, 'users');
      const userDoc = await getDocs(query(usersRef, where('__name__', '==', teacherId), limit(1)));
      
      if (!userDoc.empty) {
        const userData = userDoc.docs[0].data();
        if (!teacherData.avatar) {
          setTeacherAvatar(userData.avatar || null);
        }
        setTeacherInfo(userData);
      }
    } catch (error) {
      console.error('Error loading teacher data:', error);
      showToast.error('Failed to load teacher data');
    } finally {
      setLoading(false);
    }
  };

  const loadClassesAndSubjects = async () => {
    setLoading(true);
    try {
      // Query teacherClassSubjects collection to get all class-subject assignments for this teacher
      const assignmentsRef = collection(db, 'teacherClassSubjects');
      const q = query(
        assignmentsRef,
        where('teacherId', '==', teacherId),
        where('schoolId', '==', teacherData.schoolId),
        where('isActive', '==', true)
      );
      
      const snapshot = await getDocs(q);
      const assignments: ClassSubject[] = [];

      for (const docSnap of snapshot.docs) {
        const data = docSnap.data();
        
        // Fetch class details
        let className = data.className || `Class ${data.classId}`;
        let grade = data.grade || 'N/A';
        
        if (data.classId) {
          try {
            const classDoc = await getDoc(doc(db, 'classes', data.classId));
            if (classDoc.exists()) {
              const classData = classDoc.data();
              className = classData.name || classData.className || className;
              grade = classData.grade || classData.gradeLevel || grade;
            }
          } catch (error) {
            console.error('Error fetching class details:', error);
          }
        }

        assignments.push({
          classId: data.classId,
          className,
          subjectId: data.subjectId,
          subjectName: data.subjectName || data.subject || 'Unknown Subject',
          grade,
        });
      }

      setClassesSubjects(assignments);
    } catch (error) {
      console.error('Error loading classes and subjects:', error);
      showToast.error('Failed to load classes and subjects');
      setClassesSubjects([]);
    } finally {
      setLoading(false);
    }
  };

  const loadGradeTemplates = async (classSubject: ClassSubject) => {
    setLoading(true);
    setSelectedClass(classSubject);
    setViewMode('template');
    
    try {
      // Load grade submissions for this teacher, class, and subject
      const submissionsRef = collection(db, 'gradeSubmissions');
      const q = query(
        submissionsRef,
        where('schoolId', '==', teacherData.schoolId),
        where('instructorId', '==', teacherId),
        orderBy('submittedAt', 'desc'),
        limit(20)
      );

      const snapshot = await getDocs(q);
      const templates: GradeTemplate[] = [];

      snapshot.docs.forEach((docSnap) => {
        const data = docSnap.data();
        
        // Check if this submission matches the selected class and subject
        // You may need to adjust this logic based on your data structure
        const matchesClass = !data.classId || data.classId === classSubject.classId;
        const matchesSubject = !data.subject || 
          data.subject.toLowerCase() === classSubject.subjectName.toLowerCase();

        if (matchesClass && matchesSubject) {
          templates.push({
            id: docSnap.id,
            templateName: data.templateName || `${classSubject.subjectName} - ${formatDate(data.submittedAt)}`,
            tableData: data.tableData,
            lastUpdated: data.submittedAt || data.updatedAt,
            status: data.status || 'submitted',
          });
        }
      });

      setGradeTemplates(templates);
      
      if (templates.length > 0) {
        setSelectedTemplate(templates[0]);
      } else {
        showToast.info('No grade templates found for this class and subject');
      }
    } catch (error) {
      console.error('Error loading grade templates:', error);
      showToast.error('Failed to load grade templates');
      setGradeTemplates([]);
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

  const renderTemplateTable = (tableData: any) => {
    if (!tableData || !tableData.data) {
      return (
        <div className="text-center py-8 text-gray-500">
          <p>No data available in this template</p>
        </div>
      );
    }

    const data = Array.isArray(tableData.data) 
      ? tableData.data 
      : reconstructTableData(tableData.data);

    if (!data || data.length === 0) {
      return (
        <div className="text-center py-8 text-gray-500">
          <p>Empty template</p>
        </div>
      );
    }

    return (
      <div className="overflow-x-auto border rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <tbody className="bg-white divide-y divide-gray-200">
            {data.map((row: any[], rowIndex: number) => (
              <tr key={rowIndex} className={rowIndex === 0 ? 'bg-gray-50 font-semibold' : ''}>
                {row.map((cell: any, cellIndex: number) => (
                  <td
                    key={cellIndex}
                    className="px-4 py-2 text-sm text-gray-900 border-r last:border-r-0"
                    style={{
                      backgroundColor: cell?.bgColor || 'transparent',
                      color: cell?.color || 'inherit',
                      fontWeight: cell?.bold ? 'bold' : 'normal',
                      fontStyle: cell?.italic ? 'italic' : 'normal',
                      textDecoration: cell?.underline ? 'underline' : 'none',
                    }}
                  >
                    {cell?.content || cell || ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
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

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
      case 'confirmed':
      case 'published':
        return 'bg-green-100 text-green-800';
      case 'inactive':
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'submitted':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-6 py-5 text-white">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-4">
              {/* Profile Picture */}
              <div className="flex-shrink-0">
                {teacherAvatar ? (
                  <img
                    src={teacherAvatar}
                    alt={`${teacherData.firstName} ${teacherData.lastName}`}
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
                  style={{ display: teacherAvatar ? 'none' : 'flex' }}
                >
                  {teacherData.firstName.charAt(0)}{teacherData.lastName.charAt(0)}
                </div>
              </div>
              
              {/* Teacher Info */}
              <div>
                <h2 className="text-2xl font-bold mb-1">
                  {teacherData.firstName} {teacherData.lastName}
                </h2>
                <div className="flex items-center gap-4 text-blue-100 text-sm">
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    {teacherData.email}
                  </span>
                  <span className="flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded-full">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    Teacher
                  </span>
                  <span className="flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded-full">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                    </svg>
                    ID: {teacherId.substring(0, 8)}...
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
              onClick={() => {
                setActiveTab('profile');
                setViewMode('list');
                setSelectedClass(null);
              }}
              className={`px-6 py-4 font-medium text-sm transition-colors relative ${
                activeTab === 'profile'
                  ? 'text-blue-600 border-b-2 border-blue-600'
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
              onClick={() => {
                setActiveTab('grades');
                setViewMode('list');
                setSelectedClass(null);
              }}
              className={`px-6 py-4 font-medium text-sm transition-colors relative ${
                activeTab === 'grades'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Grades & Templates
              </div>
            </button>
            <button
              onClick={() => {
                setActiveTab('schedule');
                setViewMode('list');
                setSelectedClass(null);
              }}
              className={`px-6 py-4 font-medium text-sm transition-colors relative ${
                activeTab === 'schedule'
                  ? 'text-blue-600 border-b-2 border-blue-600'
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
              onClick={() => {
                setActiveTab('performance');
                setViewMode('list');
                setSelectedClass(null);
              }}
              className={`px-6 py-4 font-medium text-sm transition-colors relative ${
                activeTab === 'performance'
                  ? 'text-blue-600 border-b-2 border-blue-600'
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
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-gray-600">Loading data...</p>
              </div>
            </div>
          ) : (
            <>
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div className="p-6">
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-2">Teacher Information</h3>
                    <p className="text-sm text-gray-600">Personal details and professional information</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Personal Information */}
                    <div className="bg-white border rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        Personal Information
                      </h4>
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs text-gray-500">First Name</p>
                          <p className="font-medium text-gray-900">{teacherData.firstName || 'Not provided'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Last Name</p>
                          <p className="font-medium text-gray-900">{teacherData.lastName || 'Not provided'}</p>
                        </div>
                        {teacherInfo?.dateOfBirth && (
                          <div>
                            <p className="text-xs text-gray-500">Date of Birth</p>
                            <p className="font-medium text-gray-900">{formatDate(teacherInfo.dateOfBirth)}</p>
                          </div>
                        )}
                        {teacherInfo?.gender && (
                          <div>
                            <p className="text-xs text-gray-500">Gender</p>
                            <p className="font-medium text-gray-900 capitalize">{teacherInfo.gender}</p>
                          </div>
                        )}
                        {teacherInfo?.nationality && (
                          <div>
                            <p className="text-xs text-gray-500">Nationality</p>
                            <p className="font-medium text-gray-900">{teacherInfo.nationality}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Contact Information */}
                    <div className="bg-white border rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        Contact Information
                      </h4>
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs text-gray-500">Email Address</p>
                          <p className="font-medium text-gray-900 break-all">{teacherData.email}</p>
                        </div>
                        {teacherInfo?.phoneNumber && (
                          <div>
                            <p className="text-xs text-gray-500">Phone Number</p>
                            <p className="font-medium text-gray-900">{teacherInfo.phoneNumber}</p>
                          </div>
                        )}
                        {teacherInfo?.address && (
                          <div>
                            <p className="text-xs text-gray-500">Address</p>
                            <p className="font-medium text-gray-900">{teacherInfo.address}</p>
                          </div>
                        )}
                        {teacherInfo?.emergencyContact && (
                          <div>
                            <p className="text-xs text-gray-500">Emergency Contact</p>
                            <p className="font-medium text-gray-900">{teacherInfo.emergencyContact}</p>
                          </div>
                        )}
                        {teacherInfo?.emergencyContactPhone && (
                          <div>
                            <p className="text-xs text-gray-500">Emergency Contact Phone</p>
                            <p className="font-medium text-gray-900">{teacherInfo.emergencyContactPhone}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Professional Information */}
                    <div className="bg-white border rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        Professional Information
                      </h4>
                      <div className="space-y-3">
                        {teacherData.schoolName && (
                          <div>
                            <p className="text-xs text-gray-500">School</p>
                            <p className="font-medium text-gray-900">{teacherData.schoolName}</p>
                          </div>
                        )}
                        {teacherInfo?.qualification && (
                          <div>
                            <p className="text-xs text-gray-500">Qualification</p>
                            <p className="font-medium text-gray-900">{teacherInfo.qualification}</p>
                          </div>
                        )}
                        {teacherInfo?.specialization && (
                          <div>
                            <p className="text-xs text-gray-500">Specialization</p>
                            <p className="font-medium text-gray-900">{teacherInfo.specialization}</p>
                          </div>
                        )}
                        {teacherInfo?.experience && (
                          <div>
                            <p className="text-xs text-gray-500">Years of Experience</p>
                            <p className="font-medium text-gray-900">{teacherInfo.experience} years</p>
                          </div>
                        )}
                        {teacherInfo?.joinedDate && (
                          <div>
                            <p className="text-xs text-gray-500">Joined Date</p>
                            <p className="font-medium text-gray-900">{formatDate(teacherInfo.joinedDate)}</p>
                          </div>
                        )}
                        {teacherInfo?.employeeId && (
                          <div>
                            <p className="text-xs text-gray-500">Employee ID</p>
                            <p className="font-medium text-gray-900">{teacherInfo.employeeId}</p>
                          </div>
                        )}
                        {teacherInfo?.status && (
                          <div>
                            <p className="text-xs text-gray-500">Status</p>
                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(teacherInfo.status)}`}>
                              {teacherInfo.status}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Additional Information */}
                    <div className="bg-white border rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Additional Information
                      </h4>
                      <div className="space-y-3">
                        {teacherInfo?.subjects && Array.isArray(teacherInfo.subjects) && (
                          <div>
                            <p className="text-xs text-gray-500">Subjects</p>
                            <div className="flex flex-wrap gap-2 mt-1">
                              {teacherInfo.subjects.map((subject: string, index: number) => (
                                <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                                  {subject}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {teacherInfo?.certifications && (
                          <div>
                            <p className="text-xs text-gray-500">Certifications</p>
                            <p className="font-medium text-gray-900 text-sm">{teacherInfo.certifications}</p>
                          </div>
                        )}
                        {teacherInfo?.createdAt && (
                          <div>
                            <p className="text-xs text-gray-500">Account Created</p>
                            <p className="font-medium text-gray-900">{formatDate(teacherInfo.createdAt)}</p>
                          </div>
                        )}
                        {teacherInfo?.lastLogin && (
                          <div>
                            <p className="text-xs text-gray-500">Last Login</p>
                            <p className="font-medium text-gray-900">{formatDate(teacherInfo.lastLogin)}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Grades Tab */}
              {activeTab === 'grades' && (
                <div className="p-6">
                  {viewMode === 'list' ? (
                    <>
                      <div className="mb-6">
                        <h3 className="text-lg font-semibold mb-2">Classes & Subjects Assigned</h3>
                        <p className="text-sm text-gray-600">Select a class and subject to view grade templates</p>
                      </div>

                      {classesSubjects.length === 0 ? (
                        <div className="text-center py-12 bg-gray-50 rounded-lg">
                          <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                          </svg>
                          <p className="text-gray-600 font-medium">No classes or subjects assigned</p>
                          <p className="text-gray-500 text-sm mt-1">This teacher hasn't been assigned to any classes yet</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {classesSubjects.map((item, index) => (
                            <button
                              key={index}
                              onClick={() => loadGradeTemplates(item)}
                              className="bg-white border-2 border-gray-200 rounded-lg p-5 hover:border-blue-500 hover:shadow-lg transition-all text-left group"
                            >
                              <div className="flex items-start justify-between mb-3">
                                <div className="bg-blue-100 rounded-lg p-2 group-hover:bg-blue-200 transition-colors">
                                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                  </svg>
                                </div>
                                <svg className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                              </div>
                              <h4 className="font-bold text-gray-900 text-lg mb-1 group-hover:text-blue-600 transition-colors">
                                {item.className}
                              </h4>
                              <p className="text-sm text-gray-600 mb-2">Grade {item.grade}</p>
                              <div className="flex items-center gap-2 mt-3 pt-3 border-t">
                                <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full">
                                  {item.subjectName}
                                </span>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      {/* Template View */}
                      <div className="mb-4">
                        <button
                          onClick={() => {
                            setViewMode('list');
                            setSelectedClass(null);
                            setSelectedTemplate(null);
                          }}
                          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium mb-4"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                          </svg>
                          Back to Classes
                        </button>

                        {selectedClass && (
                          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-4 mb-4">
                            <h3 className="text-lg font-bold text-gray-900 mb-1">{selectedClass.className}</h3>
                            <p className="text-sm text-gray-600">Grade {selectedClass.grade} • {selectedClass.subjectName}</p>
                          </div>
                        )}
                      </div>

                      {gradeTemplates.length === 0 ? (
                        <div className="text-center py-12 bg-gray-50 rounded-lg">
                          <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          <p className="text-gray-600 font-medium">No grade templates found</p>
                          <p className="text-gray-500 text-sm mt-1">No grades have been submitted for this class and subject</p>
                        </div>
                      ) : (
                        <>
                          {/* Template Selector */}
                          <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Select Template Version
                            </label>
                            <select
                              value={selectedTemplate?.id || ''}
                              onChange={(e) => {
                                const template = gradeTemplates.find(t => t.id === e.target.value);
                                setSelectedTemplate(template || null);
                              }}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                              {gradeTemplates.map((template) => (
                                <option key={template.id} value={template.id}>
                                  {template.templateName} - {formatDate(template.lastUpdated)} ({template.status})
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* Template Display */}
                          {selectedTemplate && (
                            <div className="bg-white border rounded-lg p-4">
                              <div className="flex justify-between items-start mb-4">
                                <div>
                                  <h4 className="font-semibold text-gray-900">{selectedTemplate.templateName}</h4>
                                  <p className="text-sm text-gray-600 mt-1">
                                    Last updated: {formatDate(selectedTemplate.lastUpdated)}
                                  </p>
                                </div>
                                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(selectedTemplate.status)}`}>
                                  {selectedTemplate.status}
                                </span>
                              </div>

                              <div className="mt-4">
                                {renderTemplateTable(selectedTemplate.tableData)}
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* Schedule Tab */}
              {activeTab === 'schedule' && (
                <div className="p-6">
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-2">Teaching Schedule</h3>
                    <p className="text-sm text-gray-600">Weekly class schedule and timings</p>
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
                    <h3 className="text-lg font-semibold mb-2">Performance Metrics</h3>
                    <p className="text-sm text-gray-600">Teaching effectiveness and student outcomes</p>
                  </div>
                  
                  <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 00-2-2m0 0h6m-6 0a2 2 0 00-2-2m8 2a2 2 0 002-2V5a2 2 0 00-2-2h-2a2 2 0 00-2 2v14a2 2 0 002 2h2z" />
                    </svg>
                    <p className="text-gray-600 font-medium">Performance data not available</p>
                    <p className="text-gray-500 text-sm mt-1">Performance metrics will appear here once data is collected</p>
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

export default TeacherProfileModal;
