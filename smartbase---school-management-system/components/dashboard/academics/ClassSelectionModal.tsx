import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../../src/config/firebase';

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  grade?: number;
  gradeLevel?: number;
  role: string;
  schoolId: string;
}

interface ClassSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportStudents: (students: Array<{ name: string; studentId: string }>) => void;
  schoolId: string;
}

export const ClassSelectionModal: React.FC<ClassSelectionModalProps> = ({
  isOpen,
  onClose,
  onImportStudents,
  schoolId
}) => {
  const [gradeGroups, setGradeGroups] = useState<{ [grade: number]: Student[] }>({});
  const [selectedGrade, setSelectedGrade] = useState<number | null>(null);
  const [selectedStudentIds, setSelectedStudentIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch students when modal opens
  useEffect(() => {
    if (isOpen && schoolId) {
      console.log('ClassSelectionModal: Fetching students for schoolId:', schoolId);
      fetchStudentsByGrade();
    }
  }, [isOpen, schoolId]);

  const fetchStudentsByGrade = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('ClassSelectionModal: Querying users collection...');
      
      // Fetch all students from users collection
      const usersRef = collection(db, 'users');
      const q = query(
        usersRef,
        where('schoolId', '==', schoolId),
        where('role', '==', 'student')
      );

      const snapshot = await getDocs(q);
      console.log('ClassSelectionModal: Found', snapshot.docs.length, 'students');

      const allStudents: Student[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Student));

      // Group students by their assigned grade
      const grouped: { [grade: number]: Student[] } = {};
      
      allStudents.forEach(student => {
        const grade = student.grade || student.gradeLevel;
        if (grade) {
          if (!grouped[grade]) {
            grouped[grade] = [];
          }
          grouped[grade].push(student);
        }
      });

      // Sort students alphabetically within each grade
      Object.keys(grouped).forEach(gradeKey => {
        const grade = parseInt(gradeKey);
        grouped[grade].sort((a, b) => {
          const nameA = `${a.firstName || ''} ${a.lastName || ''}`.trim().toLowerCase();
          const nameB = `${b.firstName || ''} ${b.lastName || ''}`.trim().toLowerCase();
          return nameA.localeCompare(nameB);
        });
      });

      setGradeGroups(grouped);
      console.log('ClassSelectionModal: Grouped into', Object.keys(grouped).length, 'grades:', Object.keys(grouped));
    } catch (err) {
      console.error('ClassSelectionModal: Error fetching students:', err);
      setError('Failed to load students. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGradeSelect = (grade: number) => {
    console.log('ClassSelectionModal: Grade selected:', grade);
    setSelectedGrade(grade);
    const gradeStudents = gradeGroups[grade] || [];
    
    // Select all students in this grade by default
    const allStudentIds = new Set(gradeStudents.map(s => s.id));
    setSelectedStudentIds(allStudentIds);
  };

  const toggleStudentSelection = (studentId: string) => {
    setSelectedStudentIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(studentId)) {
        newSet.delete(studentId);
      } else {
        newSet.add(studentId);
      }
      return newSet;
    });
  };

  const toggleSelectAll = () => {
    if (!selectedGrade) return;
    
    const gradeStudents = gradeGroups[selectedGrade] || [];
    if (selectedStudentIds.size === gradeStudents.length) {
      // Deselect all
      setSelectedStudentIds(new Set());
    } else {
      // Select all
      setSelectedStudentIds(new Set(gradeStudents.map(s => s.id)));
    }
  };

  const handleImport = () => {
    if (selectedStudentIds.size === 0) {
      setError('Please select at least one student to import.');
      return;
    }

    if (!selectedGrade) return;

    const gradeStudents = gradeGroups[selectedGrade] || [];
    const selectedStudents = gradeStudents.filter(s => selectedStudentIds.has(s.id));
    
    const studentData = selectedStudents.map(student => ({
      name: `${student.firstName || ''} ${student.lastName || ''}`.trim(),
      studentId: (student as any).publicId || (student as any).studentId || student.id
    }));

    console.log('ClassSelectionModal: Importing', studentData.length, 'students');
    onImportStudents(studentData);
    handleClose();
  };

  const handleClose = () => {
    setSelectedGrade(null);
    setSelectedStudentIds(new Set());
    setError(null);
    onClose();
  };

  if (!isOpen) {
    return null;
  }

  console.log('ClassSelectionModal: Rendering with', Object.keys(gradeGroups).length, 'grades');

  const currentGradeStudents = selectedGrade ? gradeGroups[selectedGrade] || [] : [];

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]" 
      onClick={handleClose}
    >
      <div 
        className="bg-white rounded-xl shadow-2xl max-w-5xl w-full mx-4 max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-violet-50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                Import Students by Grade
              </h2>
              <p className="text-sm text-gray-600 mt-1">Select a grade to view and import registered students</p>
            </div>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-lg hover:bg-gray-100"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
              <p className="mt-4 text-sm text-gray-600">Loading students...</p>
            </div>
          ) : Object.keys(gradeGroups).length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <svg className="w-16 h-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <p className="text-gray-600 font-medium">No students found</p>
              <p className="text-sm text-gray-500 mt-1">Register students with assigned grades first</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Grade Selection */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Select a Grade
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {Object.keys(gradeGroups)
                    .map(Number)
                    .sort((a, b) => a - b)
                    .map((grade) => (
                      <button
                        key={grade}
                        onClick={() => handleGradeSelect(grade)}
                        className={`p-4 border-2 rounded-lg text-left transition-all ${
                          selectedGrade === grade
                            ? 'border-purple-500 bg-purple-50'
                            : 'border-gray-300 hover:border-purple-400 hover:bg-purple-50'
                        } cursor-pointer`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <div className={`w-2 h-2 rounded-full ${
                            selectedGrade === grade ? 'bg-purple-500' : 'bg-gray-400'
                          }`}></div>
                          <span className="font-bold text-gray-800">Grade {grade}</span>
                        </div>
                        <p className="text-xs text-gray-600">
                          {gradeGroups[grade].length} student{gradeGroups[grade].length !== 1 ? 's' : ''}
                        </p>
                      </button>
                    ))}
                </div>
              </div>

              {/* Student List */}
              {selectedGrade !== null && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-semibold text-gray-700">
                      Students in Grade {selectedGrade} ({selectedStudentIds.size} of {currentGradeStudents.length} selected)
                    </label>
                    {currentGradeStudents.length > 0 && (
                      <button
                        onClick={toggleSelectAll}
                        className="text-sm font-medium text-purple-600 hover:text-purple-700 transition-colors"
                      >
                        {selectedStudentIds.size === currentGradeStudents.length ? 'Deselect All' : 'Select All'}
                      </button>
                    )}
                  </div>

                  {currentGradeStudents.length === 0 ? (
                    <div className="p-6 border-2 border-dashed border-gray-300 rounded-lg text-center">
                      <p className="text-sm text-gray-600">No students found in this grade</p>
                    </div>
                  ) : (
                    <div className="border border-gray-300 rounded-lg overflow-hidden">
                      <div className="max-h-80 overflow-y-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-50 sticky top-0 z-10">
                            <tr>
                              <th className="px-4 py-3 text-center w-12">
                                <input
                                  type="checkbox"
                                  checked={selectedStudentIds.size === currentGradeStudents.length && currentGradeStudents.length > 0}
                                  onChange={toggleSelectAll}
                                  className="w-4 h-4 text-purple-600 rounded border-gray-300 focus:ring-2 focus:ring-purple-500 cursor-pointer"
                                />
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">#</th>
                              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Name</th>
                              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Student ID</th>
                              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Email</th>
                            </tr>
                          </thead>
                          <tbody>
                            {currentGradeStudents.map((student, index) => {
                              const isSelected = selectedStudentIds.has(student.id);
                              return (
                                <tr
                                  key={student.id}
                                  className={`border-t border-gray-200 transition-colors cursor-pointer ${
                                    isSelected ? 'bg-purple-50 hover:bg-purple-100' : 'hover:bg-gray-50'
                                  }`}
                                  onClick={() => toggleStudentSelection(student.id)}
                                >
                                  <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                                    <input
                                      type="checkbox"
                                      checked={isSelected}
                                      onChange={() => toggleStudentSelection(student.id)}
                                      className="w-4 h-4 text-purple-600 rounded border-gray-300 focus:ring-2 focus:ring-purple-500 cursor-pointer"
                                    />
                                  </td>
                                  <td className="px-4 py-3 text-gray-600">{index + 1}</td>
                                  <td className="px-4 py-3 font-medium text-gray-800">
                                    {student.firstName} {student.lastName}
                                  </td>
                                  <td className="px-4 py-3 text-gray-600 font-mono text-xs">
                                    {(student as any).publicId || (student as any).studentId || student.id.substring(0, 8) + '...'}
                                  </td>
                                  <td className="px-4 py-3 text-gray-600 text-xs">
                                    {student.email}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {currentGradeStudents.length > 0 && (
                    <div className="mt-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                      <p className="text-sm text-purple-800 flex items-start gap-2">
                        <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>
                          <strong>Tip:</strong> Check/uncheck students to select who to import. Only selected students will be added to your table.
                        </span>
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            {selectedGrade !== null && selectedStudentIds.size > 0 && (
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Ready to import <strong>{selectedStudentIds.size}</strong> student{selectedStudentIds.size !== 1 ? 's' : ''}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleClose}
              className="px-4 py-2 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleImport}
              disabled={selectedGrade === null || selectedStudentIds.size === 0 || loading}
              className="px-6 py-2 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              Import {selectedStudentIds.size > 0 ? `(${selectedStudentIds.size})` : 'Students'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
