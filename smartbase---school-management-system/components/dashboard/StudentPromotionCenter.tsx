import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import {
  getStudentsByGrade,
  applyPromotionCriteria,
  executePromotion,
  StudentPromotionData,
  PromotionCriteria,
  PromotionExecution
} from '../../services/studentPromotionService';
import { 
  getPromotionCriteria, 
  validateStudentEligibility,
  PromotionCriteria as NewPromotionCriteria,
  StudentEligibility 
} from '../../services/promotionCriteriaService';
import { PromotionCriteriaTab } from './academics/PromotionCriteriaTab';
import { CURRENT_ACADEMIC_YEAR } from '../../config/academicYear';

interface StudentPromotionCenterProps {
  currentUser: User;
}

export const StudentPromotionCenter: React.FC<StudentPromotionCenterProps> = ({ currentUser }) => {
  console.log('🎓 StudentPromotionCenter rendered', { currentUser });
  
  const [selectedGrade, setSelectedGrade] = useState<number | null>(null);
  const [students, setStudents] = useState<StudentPromotionData[]>([]);
  const [loading, setLoading] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0, name: '' });
  
  // Promotion criteria (old system - kept for backward compatibility)
  const [criteria, setCriteria] = useState<PromotionCriteria>({
    minGPA: 60,
    minAttendance: 75
  });
  const [useAutoCriteria, setUseAutoCriteria] = useState(false);
  
  // New promotion criteria system
  const [showCriteriaConfig, setShowCriteriaConfig] = useState(false);
  const [promotionCriteria, setPromotionCriteria] = useState<NewPromotionCriteria | null>(null);
  const [studentEligibility, setStudentEligibility] = useState<Map<string, StudentEligibility>>(new Map());
  const [checkingEligibility, setCheckingEligibility] = useState(false);
  
  // Notification messages
  const [promotedMessage, setPromotedMessage] = useState(
    `🎉 Congratulations! You've been promoted from Grade {oldGrade} to Grade {newGrade}!

Your Final Performance:
- GPA: {gpa}%
- Attendance: {attendance}%

📄 Your Grade {oldGrade} report card has been archived and is available in the "Report Cards History" section.

💳 Payment dashboard has been reset for the new academic year.

Welcome to Grade {newGrade}! 🎓`
  );
  
  const [retainedMessage, setRetainedMessage] = useState(
    `📢 Academic Year Update

You will continue in Grade {oldGrade} for the upcoming academic year.

We're here to support your academic success. Please contact your advisor for a personalized improvement plan.`
  );
  
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [result, setResult] = useState({ success: 0, failed: 0, errors: [] as string[] });

  const grades = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  
  const newAcademicYear = (() => {
    const separator = CURRENT_ACADEMIC_YEAR.includes('/') ? '/' : '-';
    const [startYear, endYear] = CURRENT_ACADEMIC_YEAR.split(separator).map(Number);
    return `${endYear}${separator}${endYear + 1}`;
  })();

  // Load students and criteria when grade is selected
  useEffect(() => {
    if (selectedGrade && currentUser.schoolId) {
      loadStudents();
      loadPromotionCriteria();
    }
  }, [selectedGrade]);

  const loadStudents = async () => {
    if (!selectedGrade || !currentUser.schoolId) return;
    
    setLoading(true);
    try {
      const studentData = await getStudentsByGrade(
        currentUser.schoolId,
        selectedGrade,
        CURRENT_ACADEMIC_YEAR
      );
      setStudents(studentData);
    } catch (error) {
      console.error('Error loading students:', error);
      alert('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const loadPromotionCriteria = async () => {
    if (!selectedGrade || !currentUser.schoolId) return;
    
    try {
      const criteria = await getPromotionCriteria(currentUser.schoolId, selectedGrade);
      setPromotionCriteria(criteria);
      
      // Clear previous eligibility data
      setStudentEligibility(new Map());
    } catch (error) {
      console.error('Error loading promotion criteria:', error);
    }
  };

  const checkStudentEligibility = async () => {
    if (!promotionCriteria || students.length === 0 || !currentUser.schoolId) return;
    
    setCheckingEligibility(true);
    try {
      const eligibilityMap = new Map<string, StudentEligibility>();
      
      for (const student of students) {
        // Create a mock report card from student data
        // In production, you'd fetch the actual report card from Firestore
        const reportCard = {
          gpa: student.gpa,
          average: student.gpa,
          'year average': student.gpa,
          attendance: student.attendance,
          studentId: student.studentId,
          studentName: student.studentName
        };
        
        const eligibility = await validateStudentEligibility(
          student.studentId,
          student.studentName,
          selectedGrade!,
          currentUser.schoolId,
          CURRENT_ACADEMIC_YEAR,
          reportCard,
          promotionCriteria
        );
        
        eligibilityMap.set(student.studentId, eligibility);
      }
      
      setStudentEligibility(eligibilityMap);
      
      // Auto-select eligible students if autoPromote is enabled
      if (promotionCriteria.autoPromote) {
        const updated = students.map(s => ({
          ...s,
          shouldPromote: eligibilityMap.get(s.studentId)?.isEligible || false,
          reason: eligibilityMap.get(s.studentId)?.isEligible 
            ? 'Meets promotion criteria' 
            : 'Does not meet promotion criteria'
        }));
        setStudents(updated);
      }
      
      alert('Eligibility check complete!');
    } catch (error) {
      console.error('Error checking eligibility:', error);
      alert('Failed to check student eligibility');
    } finally {
      setCheckingEligibility(false);
    }
  };

  const handleApplyCriteria = () => {
    const updatedStudents = applyPromotionCriteria(students, criteria);
    setStudents(updatedStudents);
  };

  const handleToggleStudent = (index: number) => {
    const updated = [...students];
    updated[index] = {
      ...updated[index],
      shouldPromote: !updated[index].shouldPromote,
      manualOverride: true
    };
    setStudents(updated);
  };

  const handleSelectAll = (promote: boolean) => {
    setStudents(students.map(s => ({ ...s, shouldPromote: promote, manualOverride: true })));
  };

  const handleExecutePromotion = async () => {
    if (!currentUser.schoolId) return;
    
    setExecuting(true);
    setShowConfirmModal(false);
    
    try {
      const execution: PromotionExecution = {
        schoolId: currentUser.schoolId,
        academicYear: CURRENT_ACADEMIC_YEAR,
        newAcademicYear,
        executedBy: currentUser.id,
        students,
        notificationMessage: {
          promoted: promotedMessage,
          retained: retainedMessage
        }
      };
      
      const executionResult = await executePromotion(
        execution,
        (current, total, name) => {
          setProgress({ current, total, name });
        }
      );
      
      setResult(executionResult);
      setShowResultModal(true);
      
      // Reload students
      await loadStudents();
    } catch (error) {
      console.error('Error executing promotion:', error);
      alert('Failed to execute promotion');
    } finally {
      setExecuting(false);
    }
  };

  const promotedCount = students.filter(s => s.shouldPromote).length;
  const retainedCount = students.length - promotedCount;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Student Promotion Center
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Manage student promotions for {CURRENT_ACADEMIC_YEAR} → {newAcademicYear}
          </p>
        </div>
      </div>

      {/* Grade Selection */}
      <Card className="p-6">
        <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
          Select Grade to Promote
        </h2>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-3">
          {grades.map(grade => (
            <button
              key={grade}
              onClick={() => setSelectedGrade(grade)}
              className={`p-4 rounded-lg font-semibold transition-all border-2 ${
                selectedGrade === grade
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-neutral-200 dark:border-neutral-700 hover:border-primary-300'
              }`}
              style={{
                color: selectedGrade === grade ? 'var(--primary-color)' : 'var(--text-primary)'
              }}
            >
              Grade {grade}
            </button>
          ))}
        </div>
      </Card>

      {/* Promotion Criteria */}
      {selectedGrade && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Promotion Criteria for Grade {selectedGrade}
            </h2>
            <Button variant="secondary" size="sm" onClick={() => setShowCriteriaConfig(true)}>
              ⚙️ Configure Criteria
            </Button>
          </div>
          
          {/* Show criteria summary */}
          {promotionCriteria ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Min Average</p>
                  <p className="text-lg font-bold text-blue-600">{promotionCriteria.minimumAverage}%</p>
                </div>
                <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(34, 197, 94, 0.1)' }}>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Min Attendance</p>
                  <p className="text-lg font-bold text-green-600">{promotionCriteria.minimumAttendance}%</p>
                </div>
                <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(168, 85, 247, 0.1)' }}>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Keywords</p>
                  <p className="text-lg font-bold text-purple-600">{promotionCriteria.averageKeywords.length}</p>
                </div>
                <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(249, 115, 22, 0.1)' }}>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Custom Rules</p>
                  <p className="text-lg font-bold text-orange-600">{promotionCriteria.customRules.length}</p>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button 
                  onClick={checkStudentEligibility} 
                  disabled={loading || students.length === 0 || checkingEligibility}
                >
                  {checkingEligibility ? 'Checking...' : '🔍 Check Student Eligibility'}
                </Button>
                {studentEligibility.size > 0 && (
                  <Button 
                    variant="secondary"
                    onClick={() => setStudentEligibility(new Map())}
                  >
                    Clear Results
                  </Button>
                )}
              </div>
              
              {studentEligibility.size > 0 && (
                <div className="p-4 rounded-lg" style={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)' }}>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Eligible Students</p>
                      <p className="text-2xl font-bold text-green-600">
                        {Array.from(studentEligibility.values()).filter(e => e.isEligible).length}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Not Eligible</p>
                      <p className="text-2xl font-bold text-red-600">
                        {Array.from(studentEligibility.values()).filter(e => !e.isEligible).length}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-4xl mb-3">📋</div>
              <p className="mb-4" style={{ color: 'var(--text-secondary)' }}>
                No promotion criteria configured for Grade {selectedGrade}
              </p>
              <Button onClick={() => setShowCriteriaConfig(true)}>
                Create Criteria
              </Button>
            </div>
          )}
          
          {/* Legacy simple criteria (hidden when new criteria exists) */}
          {!promotionCriteria && (
            <div className="mt-6 pt-6 border-t" style={{ borderColor: 'var(--border-color)' }}>
              <label className="flex items-center gap-2 cursor-pointer mb-4">
                <input
                  type="checkbox"
                  checked={useAutoCriteria}
                  onChange={(e) => setUseAutoCriteria(e.target.checked)}
                  className="w-4 h-4"
                />
                <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  Use basic criteria (Legacy)
                </span>
              </label>
              
              {useAutoCriteria && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                        Minimum GPA (%)
                      </label>
                      <input
                        type="number"
                        value={criteria.minGPA || ''}
                        onChange={(e) => setCriteria({ ...criteria, minGPA: Number(e.target.value) })}
                        className="w-full px-4 py-2 rounded-lg border"
                        style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)' }}
                        min="0"
                        max="100"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                        Minimum Attendance (%)
                      </label>
                      <input
                        type="number"
                        value={criteria.minAttendance || ''}
                        onChange={(e) => setCriteria({ ...criteria, minAttendance: Number(e.target.value) })}
                        className="w-full px-4 py-2 rounded-lg border"
                        style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-color)' }}
                        min="0"
                        max="100"
                      />
                    </div>
                  </div>
                  <Button onClick={handleApplyCriteria} disabled={loading}>
                    Apply Criteria
                  </Button>
                </>
              )}
            </div>
          )}
        </Card>
      )}

      {/* Student List */}
      {selectedGrade && students.length > 0 && (
        <Card className="p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 gap-4">
            <div>
              <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                Grade {selectedGrade} Students ({students.length})
              </h2>
              <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                <span className="text-green-600 font-semibold">{promotedCount} to promote</span>
                {' • '}
                <span className="text-orange-600 font-semibold">{retainedCount} to retain</span>
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={() => handleSelectAll(true)}>
                Select All
              </Button>
              <Button variant="secondary" size="sm" onClick={() => handleSelectAll(false)}>
                Deselect All
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b" style={{ borderColor: 'var(--border-color)' }}>
                <tr>
                  <th className="text-left p-3 text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Promote</th>
                  <th className="text-left p-3 text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Student</th>
                  <th className="text-center p-3 text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>GPA</th>
                  <th className="text-center p-3 text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Attendance</th>
                  {studentEligibility.size > 0 && (
                    <th className="text-center p-3 text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Eligibility</th>
                  )}
                  <th className="text-left p-3 text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student, index) => (
                  <tr
                    key={student.studentId}
                    className="border-b hover:bg-neutral-50 dark:hover:bg-neutral-800"
                    style={{ borderColor: 'var(--border-color)' }}
                  >
                    <td className="p-3">
                      <input
                        type="checkbox"
                        checked={student.shouldPromote}
                        onChange={() => handleToggleStudent(index)}
                        className="w-5 h-5 cursor-pointer"
                      />
                    </td>
                    <td className="p-3">
                      <div className="font-medium" style={{ color: 'var(--text-primary)' }}>
                        {student.studentName}
                      </div>
                      <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {student.studentId}
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <span className={`font-semibold ${
                        student.gpa >= 70 ? 'text-green-600' : 'text-orange-600'
                      }`}>
                        {student.gpa.toFixed(1)}%
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span className={`font-semibold ${
                        student.attendance >= 75 ? 'text-green-600' : 'text-orange-600'
                      }`}>
                        {student.attendance.toFixed(0)}%
                      </span>
                    </td>
                    {studentEligibility.size > 0 && (
                      <td className="p-3 text-center">
                        {studentEligibility.has(student.studentId) ? (
                          <div className="flex flex-col items-center gap-1">
                            {studentEligibility.get(student.studentId)!.isEligible ? (
                              <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                                ✓ Eligible
                              </span>
                            ) : (
                              <div className="group relative">
                                <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300 cursor-help">
                                  ✗ Not Eligible
                                </span>
                                {/* Tooltip with reasons */}
                                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block z-10 w-64">
                                  <div className="bg-gray-900 text-white text-xs rounded-lg p-3 shadow-lg">
                                    <p className="font-semibold mb-2">Reasons:</p>
                                    <ul className="space-y-1">
                                      {studentEligibility.get(student.studentId)!.eligibilityReasons
                                        .filter(r => !r.passed)
                                        .map((reason, idx) => (
                                          <li key={idx} className="text-left">• {reason.message}</li>
                                        ))}
                                    </ul>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Not checked</span>
                        )}
                      </td>
                    )}
                    <td className="p-3">
                      {student.shouldPromote ? (
                        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                          Promote to Grade {selectedGrade + 1}
                        </span>
                      ) : (
                        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300">
                          Retain in Grade {selectedGrade}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex justify-end">
            <Button
              onClick={() => setShowConfirmModal(true)}
              disabled={students.length === 0 || executing}
              size="lg"
            >
              Execute Promotion ({promotedCount} students)
            </Button>
          </div>
        </Card>
      )}

      {/* Loading State */}
      {loading && (
        <Card className="p-12 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{ borderColor: 'var(--primary-color)' }}></div>
          <p style={{ color: 'var(--text-secondary)' }}>Loading students...</p>
        </Card>
      )}

      {/* Execution Progress */}
      {executing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="p-8 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4 text-center" style={{ color: 'var(--text-primary)' }}>
              Executing Promotion...
            </h3>
            <div className="mb-4">
              <div className="w-full bg-neutral-200 dark:bg-neutral-700 rounded-full h-4">
                <div
                  className="h-4 rounded-full transition-all"
                  style={{
                    width: `${(progress.current / progress.total) * 100}%`,
                    backgroundColor: 'var(--primary-color)'
                  }}
                />
              </div>
              <p className="text-center mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                {progress.current} of {progress.total} students
              </p>
              {progress.name && (
                <p className="text-center mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Processing: {progress.name}
                </p>
              )}
            </div>
            <p className="text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
              Please wait... This may take a few minutes.
            </p>
          </Card>
        </div>
      )}

      {/* Confirmation Modal */}
      <Modal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        title="Confirm Promotion Execution"
        size="lg"
      >
        <div className="space-y-4">
          <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500 rounded">
            <p className="font-semibold text-yellow-800 dark:text-yellow-300">
              ⚠️ This action will:
            </p>
            <ul className="mt-2 space-y-1 text-sm text-yellow-700 dark:text-yellow-400">
              <li>• Archive all current report cards</li>
              <li>• Archive all payment records</li>
              <li>• Update student grades</li>
              <li>• Reset payment dashboards</li>
              <li>• Send notifications to all students</li>
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-lg" style={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)' }}>
              <p className="text-2xl font-bold text-green-600">{promotedCount}</p>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Students to promote</p>
            </div>
            <div className="p-4 rounded-lg" style={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)' }}>
              <p className="text-2xl font-bold text-orange-600">{retainedCount}</p>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Students to retain</p>
            </div>
          </div>

          <div className="flex gap-3 justify-end mt-6">
            <Button variant="secondary" onClick={() => setShowConfirmModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleExecutePromotion}>
              Confirm & Execute
            </Button>
          </div>
        </div>
      </Modal>

      {/* Criteria Configuration Modal */}
      <Modal
        isOpen={showCriteriaConfig}
        onClose={() => {
          setShowCriteriaConfig(false);
          loadPromotionCriteria(); // Reload criteria after editing
        }}
        title={`Promotion Criteria - Grade ${selectedGrade}`}
        size="xl"
      >
        {selectedGrade && (
          <PromotionCriteriaTab
            schoolId={currentUser.schoolId!}
            userId={currentUser.id}
            grade={selectedGrade}
            academicYear={CURRENT_ACADEMIC_YEAR}
            colors={{}}
          />
        )}
      </Modal>

      {/* Result Modal */}
      <Modal
        isOpen={showResultModal}
        onClose={() => setShowResultModal(false)}
        title="Promotion Complete"
        size="md"
      >
        <div className="space-y-4">
          <div className="text-center py-6">
            <div className="text-6xl mb-4">
              {result.failed === 0 ? '🎉' : '⚠️'}
            </div>
            <h3 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
              {result.failed === 0 ? 'Success!' : 'Completed with Errors'}
            </h3>
            <p style={{ color: 'var(--text-secondary)' }}>
              {result.success} students processed successfully
              {result.failed > 0 && `, ${result.failed} failed`}
            </p>
          </div>

          {result.errors.length > 0 && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg max-h-40 overflow-y-auto">
              <p className="font-semibold text-red-800 dark:text-red-300 mb-2">Errors:</p>
              <ul className="text-sm text-red-700 dark:text-red-400 space-y-1">
                {result.errors.map((error, i) => (
                  <li key={i}>• {error}</li>
                ))}
              </ul>
            </div>
          )}

          <Button onClick={() => setShowResultModal(false)} className="w-full">
            Close
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default StudentPromotionCenter;
