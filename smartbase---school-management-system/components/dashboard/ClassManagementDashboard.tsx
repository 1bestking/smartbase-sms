import React, { useState } from 'react';
import { useSchoolClasses, useClassStatistics } from '../../hooks/useClasses';
import { getClassStudents, getClassTeachers } from '../../services/classManagement';
import { 
  AcademicCapIcon, 
  UserGroupIcon, 
  BookOpenIcon,
  ChartBarIcon,
  PlusIcon,
  UsersIcon
} from '@heroicons/react/24/outline';
import { ClassGrade, User, TeacherClassAssignment } from '../../types';

interface ClassManagementDashboardProps {
  schoolId: string;
  currentUserId: string;
}

const ClassManagementDashboard: React.FC<ClassManagementDashboardProps> = ({ 
  schoolId, 
  currentUserId 
}) => {
  const { classes, loading, error } = useSchoolClasses(schoolId);
  const [selectedClass, setSelectedClass] = useState<ClassGrade | null>(null);
  const [classStudents, setClassStudents] = useState<User[]>([]);
  const [classTeachers, setClassTeachers] = useState<TeacherClassAssignment[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const handleClassClick = async (classItem: ClassGrade) => {
    setSelectedClass(classItem);
    setLoadingDetails(true);
    
    try {
      const [students, teachers] = await Promise.all([
        getClassStudents(classItem.id, schoolId),
        getClassTeachers(classItem.id, schoolId)
      ]);
      
      setClassStudents(students);
      setClassTeachers(teachers);
    } catch (err) {
      console.error('Error loading class details:', err);
    } finally {
      setLoadingDetails(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 rounded-lg p-4">
        <p className="text-red-800 dark:text-red-200">Error loading classes: {error.message}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold mb-2">Class Management</h2>
            <p className="text-indigo-100">Manage classes, students, and teacher assignments</p>
          </div>
          <AcademicCapIcon className="w-16 h-16 opacity-50" />
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border-2 border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Classes</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{classes.length}</p>
            </div>
            <BookOpenIcon className="w-12 h-12 text-indigo-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border-2 border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Students</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {classes.reduce((sum, c) => sum + (c.studentIds?.length || 0), 0)}
              </p>
            </div>
            <UsersIcon className="w-12 h-12 text-green-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border-2 border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Grades</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {new Set(classes.map(c => c.gradeLevel)).size}
              </p>
            </div>
            <ChartBarIcon className="w-12 h-12 text-purple-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border-2 border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Avg Class Size</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {classes.length > 0 
                  ? Math.round(classes.reduce((sum, c) => sum + (c.studentIds?.length || 0), 0) / classes.length)
                  : 0}
              </p>
            </div>
            <UserGroupIcon className="w-12 h-12 text-blue-500" />
          </div>
        </div>
      </div>

      {/* Classes Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Classes List */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">All Classes</h3>
          
          {classes.length === 0 ? (
            <div className="bg-amber-50 dark:bg-amber-900/20 border-2 border-amber-200 dark:border-amber-800 rounded-lg p-6 text-center">
              <BookOpenIcon className="w-12 h-12 mx-auto text-amber-500 mb-3" />
              <p className="text-amber-800 dark:text-amber-200 font-medium">No classes yet</p>
              <p className="text-sm text-amber-600 dark:text-amber-300 mt-1">
                Classes will be created automatically when you register students
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {classes.map(classItem => (
                <div
                  key={classItem.id}
                  onClick={() => handleClassClick(classItem)}
                  className={`
                    p-4 rounded-lg border-2 cursor-pointer transition-all
                    ${selectedClass?.id === classItem.id
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30'
                      : 'border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-700 bg-white dark:bg-gray-800'
                    }
                  `}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-gray-900 dark:text-white text-lg">
                        {classItem.name}
                      </h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Academic Year: {classItem.academicYear}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                        {classItem.studentIds?.length || 0}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Students</p>
                    </div>
                  </div>
                  
                  {classItem.capacity && (
                    <div className="mt-2 bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-indigo-600 h-2 rounded-full transition-all"
                        style={{ 
                          width: `${Math.min(((classItem.studentIds?.length || 0) / classItem.capacity) * 100, 100)}%` 
                        }}
                      ></div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Class Details */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Class Details</h3>
          
          {!selectedClass ? (
            <div className="bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg p-12 text-center">
              <BookOpenIcon className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-600 mb-3" />
              <p className="text-gray-500 dark:text-gray-400">Select a class to view details</p>
            </div>
          ) : loadingDetails ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
              {/* Class Header */}
              <div className="bg-gradient-to-r from-indigo-500 to-purple-500 p-6 text-white">
                <h4 className="text-2xl font-bold mb-1">{selectedClass.name}</h4>
                <p className="text-indigo-100">Grade Level {selectedClass.gradeLevel}</p>
              </div>

              {/* Teachers Section */}
              <div className="p-6 border-b-2 border-gray-200 dark:border-gray-700">
                <h5 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center">
                  <UserGroupIcon className="w-5 h-5 mr-2" />
                  Assigned Teachers ({classTeachers.length})
                </h5>
                {classTeachers.length === 0 ? (
                  <p className="text-sm text-gray-500 dark:text-gray-400">No teachers assigned yet</p>
                ) : (
                  <div className="space-y-2">
                    {classTeachers.map(teacher => (
                      <div key={teacher.id} className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
                        <p className="font-medium text-gray-900 dark:text-white">{teacher.teacherName}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Subjects: {teacher.subjects.join(', ')}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Students Section */}
              <div className="p-6">
                <h5 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center">
                  <UsersIcon className="w-5 h-5 mr-2" />
                  Students ({classStudents.length})
                </h5>
                {classStudents.length === 0 ? (
                  <p className="text-sm text-gray-500 dark:text-gray-400">No students enrolled yet</p>
                ) : (
                  <div className="grid grid-cols-1 gap-2 max-h-96 overflow-y-auto">
                    {classStudents.map(student => (
                      <div 
                        key={student.id} 
                        className="flex items-center space-x-3 bg-gray-50 dark:bg-gray-900 rounded-lg p-3"
                      >
                        <img 
                          src={student.avatar} 
                          alt={student.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{student.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{student.email}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClassManagementDashboard;
