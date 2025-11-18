import React, { useState, useEffect } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import { PublishedStudentGrade } from '../../utils/gradePublicationService';
import { verifyPublishedGrade, decodeQRCodeData } from '../../utils/gradePublicationService';
import { calculateTotal, calculateAverage, getLetterGrade } from '../../utils/gradeCalculations';
import { gradeAPI } from '../../services/api';
import { generateGradeReportPDF } from '../../utils/gradeSheetUtils';

interface StudentGradeViewProps {
  studentId: string;
  studentName?: string;
  academicYear: string;
  userRole?: 'student' | 'parent';
}

const StudentGradeView: React.FC<StudentGradeViewProps> = ({
  studentId,
  studentName = 'Student',
  academicYear,
  userRole = 'student',
}) => {
  const [publishedGrades, setPublishedGrades] = useState<PublishedStudentGrade[]>([]);
  const [selectedGrade, setSelectedGrade] = useState<PublishedStudentGrade | null>(null);
  const [loading, setLoading] = useState(true);
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);
  const [verificationPin, setVerificationPin] = useState('');
  const [verificationResult, setVerificationResult] = useState<{ isValid: boolean; message: string } | null>(null);
  const [filterTerm, setFilterTerm] = useState<string>('all');
  const [filterSubject, setFilterSubject] = useState<string>('all');

  useEffect(() => {
    loadPublishedGrades();
  }, [studentId, academicYear]);

  const loadPublishedGrades = async () => {
    try {
      setLoading(true);
      
      // Fetch from API service
      const grades = await gradeAPI.getPublishedGrades(studentId, { academicYear });
      setPublishedGrades(grades);
    } catch (error: any) {
      console.error('Error loading published grades:', error);
      // If no grades in API, show empty state
      setPublishedGrades([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReport = async (grade: PublishedStudentGrade) => {
    try {
      // Generate PDF report with same design
      await generateGradeReportPDF(grade);
    } catch (error: any) {
      console.error('Error generating PDF:', error);
      alert(`Failed to generate PDF: ${error.message}`);
    }
  };

  const handleVerifyGrade = (grade: PublishedStudentGrade) => {
    setSelectedGrade(grade);
    setIsVerificationModalOpen(true);
    setVerificationPin('');
    setVerificationResult(null);
  };

  const handleSubmitVerification = () => {
    if (!selectedGrade) return;
    
    const result = verifyPublishedGrade(selectedGrade, verificationPin);
    setVerificationResult(result);
  };

  const handlePrintGrade = (grade: PublishedStudentGrade) => {
    window.print();
  };

  // Filter grades
  const filteredGrades = publishedGrades.filter(grade => {
    const termMatch = filterTerm === 'all' || grade.academicTerm === filterTerm;
    const subjectMatch = filterSubject === 'all' || grade.subjectName === filterSubject;
    return termMatch && subjectMatch;
  });

  // Get unique terms and subjects for filters
  const uniqueTerms = Array.from(new Set(publishedGrades.map(g => g.academicTerm)));
  const uniqueSubjects = Array.from(new Set(publishedGrades.map(g => g.subjectName)));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-neutral-600">Loading grades...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Verification Modal */}
      <Modal
        isOpen={isVerificationModalOpen}
        onClose={() => setIsVerificationModalOpen(false)}
        title="Verify Grade Authenticity"
      >
        <div className="space-y-4">
          <p className="text-sm text-neutral-600">
            Enter the verification PIN to confirm this grade record is authentic.
          </p>
          
          <Input
            label="Verification PIN"
            type="text"
            value={verificationPin}
            onChange={(e) => setVerificationPin(e.target.value)}
            placeholder="Enter 6-digit PIN"
            maxLength={6}
          />
          
          {verificationResult && (
            <div
              className={`p-4 rounded-lg ${
                verificationResult.isValid
                  ? 'bg-emerald-50 border border-emerald-200'
                  : 'bg-red-50 border border-red-200'
              }`}
            >
              <p
                className={`text-sm font-semibold ${
                  verificationResult.isValid ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {verificationResult.message}
              </p>
            </div>
          )}
          
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => setIsVerificationModalOpen(false)}
            >
              Close
            </Button>
            <Button onClick={handleSubmitVerification}>Verify</Button>
          </div>
        </div>
      </Modal>

      <div className="space-y-6">
        {/* Header */}
        <Card className="p-6 bg-gradient-to-r from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-primary-900 dark:text-primary-100">
                {userRole === 'parent' ? `${studentName}'s Grades` : 'My Grades'} - {academicYear}
              </h2>
              <p className="text-sm text-primary-700 dark:text-primary-300 mt-1">
                View {userRole === 'parent' ? 'your child\'s' : 'your'} published grades and performance reports
              </p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-primary-600 dark:text-primary-400">
                {filteredGrades.length}
              </div>
              <div className="text-xs text-primary-700 dark:text-primary-300">
                Published Grades
              </div>
            </div>
          </div>
        </Card>

        {/* Filters */}
        {publishedGrades.length > 0 && (
          <Card className="p-4">
            <div className="flex flex-wrap gap-4 items-center">
              <div>
                <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mr-2">
                  Term:
                </label>
                <select
                  value={filterTerm}
                  onChange={(e) => setFilterTerm(e.target.value)}
                  className="px-3 py-1 border rounded-lg text-sm"
                >
                  <option value="all">All Terms</option>
                  {uniqueTerms.map(term => (
                    <option key={term} value={term}>{term}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mr-2">
                  Subject:
                </label>
                <select
                  value={filterSubject}
                  onChange={(e) => setFilterSubject(e.target.value)}
                  className="px-3 py-1 border rounded-lg text-sm"
                >
                  <option value="all">All Subjects</option>
                  {uniqueSubjects.map(subject => (
                    <option key={subject} value={subject}>{subject}</option>
                  ))}
                </select>
              </div>
            </div>
          </Card>
        )}

        {/* Grade Cards */}
        {filteredGrades.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="text-neutral-400 dark:text-neutral-500 mb-3">
              <svg className="w-16 h-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-lg font-semibold text-neutral-600 dark:text-neutral-400">No grades published yet</p>
            <p className="text-sm text-neutral-500 dark:text-neutral-500 mt-1">
              Check back later for published grade reports
            </p>
          </Card>
        ) : (
          filteredGrades.map(grade => (
            <Card key={grade.id} className="p-6">
              {/* Subject Header */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 pb-4 border-b border-neutral-200 dark:border-neutral-700">
                <div>
                  <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">
                    {grade.subjectName}
                  </h3>
                  <div className="flex items-center gap-3 mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                    <span className="flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                      {grade.className}
                    </span>
                    <span className="flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {grade.academicTerm}
                    </span>
                    <span className="text-xs">
                      Published: {new Date(grade.publishedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2 mt-3 md:mt-0">
                  <Button size="sm" variant="secondary" onClick={() => handleDownloadReport(grade)}>
                    <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Download PDF
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => handlePrintGrade(grade)}>
                    <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                    </svg>
                    Print
                  </Button>
                </div>
              </div>

              {/* Grade Sheet Table - Same Design as Master */}
              <div className="overflow-x-auto mb-6">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr
                      style={{
                        backgroundColor: grade.designSettings.headerBgColor,
                        color: grade.designSettings.headerTextColor,
                      }}
                    >
                      {grade.columns.filter(col => !col.isAutoCalculated).map(col => (
                        <th
                          key={col.id}
                          className="p-3 text-center font-semibold border"
                          style={{
                            borderColor: grade.designSettings.cellBorderColor,
                            padding: grade.designSettings.cellPadding,
                          }}
                        >
                          <div>{col.name}</div>
                          {col.weight && (
                            <div className="text-xs opacity-80 mt-1">
                              {col.weight}%
                            </div>
                          )}
                          {col.maxValue && (
                            <div className="text-xs opacity-70">
                              (Max: {col.maxValue})
                            </div>
                          )}
                        </th>
                      ))}
                      <th
                        className="p-3 text-center font-semibold border"
                        style={{
                          backgroundColor: grade.designSettings.totalColumnBg,
                          color: grade.designSettings.totalColumnText,
                          borderColor: grade.designSettings.cellBorderColor,
                          padding: grade.designSettings.cellPadding,
                        }}
                      >
                        Total
                      </th>
                      <th
                        className="p-3 text-center font-semibold border"
                        style={{
                          backgroundColor: grade.designSettings.averageColumnBg,
                          color: grade.designSettings.averageColumnText,
                          borderColor: grade.designSettings.cellBorderColor,
                          padding: grade.designSettings.cellPadding,
                        }}
                      >
                        Average
                      </th>
                      <th
                        className="p-3 text-center font-semibold border"
                        style={{
                          backgroundColor: grade.designSettings.gradeColumnBg,
                          color: grade.designSettings.gradeColumnText,
                          borderColor: grade.designSettings.cellBorderColor,
                          padding: grade.designSettings.cellPadding,
                        }}
                      >
                        Grade
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      className="border"
                      style={{
                        backgroundColor: grade.designSettings.alternateRowColor,
                      }}
                    >
                      {grade.columns.filter(col => !col.isAutoCalculated).map(col => (
                        <td
                          key={col.id}
                          className="p-3 text-center font-semibold border"
                          style={{
                            borderColor: grade.designSettings.cellBorderColor,
                            padding: grade.designSettings.cellPadding,
                          }}
                        >
                          {grade.grades[col.id] !== undefined ? grade.grades[col.id] : '-'}
                        </td>
                      ))}
                      <td
                        className="p-3 text-center font-bold border"
                        style={{
                          color: grade.designSettings.totalColumnText,
                          borderColor: grade.designSettings.cellBorderColor,
                          padding: grade.designSettings.cellPadding,
                        }}
                      >
                        {grade.total.toFixed(2)}
                      </td>
                      <td
                        className="p-3 text-center font-bold border"
                        style={{
                          color: grade.designSettings.averageColumnText,
                          borderColor: grade.designSettings.cellBorderColor,
                          padding: grade.designSettings.cellPadding,
                        }}
                      >
                        {grade.average.toFixed(2)}%
                      </td>
                      <td
                        className="p-3 text-center font-bold border text-lg"
                        style={{
                          color: grade.designSettings.gradeColumnText,
                          borderColor: grade.designSettings.cellBorderColor,
                          padding: grade.designSettings.cellPadding,
                        }}
                      >
                        {grade.letterGrade}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Additional Info */}
              {(grade.attendance !== undefined || grade.remarks) && (
                <div className="space-y-3 mb-6 p-4 bg-neutral-50 dark:bg-neutral-800/50 rounded-lg">
                  {grade.attendance !== undefined && (
                    <div className="flex items-center">
                      <svg className="w-5 h-5 mr-2 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="font-semibold text-neutral-700 dark:text-neutral-300 mr-2">
                        Attendance:
                      </span>
                      <span className="text-neutral-800 dark:text-neutral-200 font-bold">
                        {grade.attendance}%
                      </span>
                    </div>
                  )}
                  {grade.remarks && (
                    <div>
                      <div className="flex items-start">
                        <svg className="w-5 h-5 mr-2 mt-0.5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                        </svg>
                        <div className="flex-1">
                          <span className="font-semibold text-neutral-700 dark:text-neutral-300">
                            Teacher Remarks:
                          </span>
                          <p className="text-neutral-700 dark:text-neutral-300 mt-1 italic">
                            "{grade.remarks}"
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Verification Section */}
              <div className="flex items-center justify-between pt-4 border-t border-neutral-200 dark:border-neutral-700">
                <div className="flex items-center">
                  <svg className="w-5 h-5 mr-2 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <div>
                    <div className="text-xs text-neutral-500 dark:text-neutral-400">
                      Verification PIN:
                    </div>
                    <div className="font-mono font-bold text-neutral-800 dark:text-neutral-200">
                      {grade.verificationPin}
                    </div>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => handleVerifyGrade(grade)}
                >
                  <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Verify Authenticity
                </Button>
              </div>
            </Card>
          ))
        )}

        {/* Summary Statistics */}
        {filteredGrades.length > 0 && (
          <Card className="p-6">
            <h3 className="text-lg font-bold text-neutral-800 dark:text-neutral-100 mb-4">
              Performance Summary
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                  {filteredGrades.length}
                </div>
                <div className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                  Subjects
                </div>
              </div>
              <div className="text-center p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  {(filteredGrades.reduce((sum, g) => sum + g.average, 0) / filteredGrades.length).toFixed(1)}%
                </div>
                <div className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                  Overall Average
                </div>
              </div>
              <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {Math.max(...filteredGrades.map(g => g.average)).toFixed(1)}%
                </div>
                <div className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                  Highest Score
                </div>
              </div>
              <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                  {filteredGrades.filter(g => g.average >= 60).length}/{filteredGrades.length}
                </div>
                <div className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                  Passing Grades
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </>
  );
};

export default StudentGradeView;
