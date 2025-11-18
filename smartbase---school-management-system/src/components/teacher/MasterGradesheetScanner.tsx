import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import { Html5Qrcode } from 'html5-qrcode';
import { showToast } from '../../utils/toast';
import { exportGradesToPDF } from '../../utils/pdfExport';

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  grade: number;
}

interface GradeEntry {
  studentId: string;
  studentName: string;
  score: number | '';
  remarks?: string;
}

export const MasterGradesheetScanner: React.FC = () => {
  const { user } = useAuth();
  const [selectedGrade, setSelectedGrade] = useState<number | ''>('');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('');
  const [students, setStudents] = useState<Student[]>([]);
  const [grades, setGrades] = useState<Map<string, GradeEntry>>(new Map());
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [scannerActive, setScannerActive] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannerDivRef = useRef<HTMLDivElement>(null);

  const assignedSubjects = user?.subjects || [];
  const assignedGrades = user?.gradesAssigned || [];
  const periods = ['Quarter 1', 'Quarter 2', 'Quarter 3', 'Quarter 4', 'Midterm', 'Final'];

  useEffect(() => {
    if (selectedGrade && selectedSubject) {
      loadStudents();
    }
  }, [selectedGrade, selectedSubject]);

  const loadStudents = async () => {
    if (!user?.schoolId || !selectedGrade) return;

    try {
      setLoading(true);
      const usersRef = collection(db, 'users');
      const studentsQuery = query(
        usersRef,
        where('schoolId', '==', user.schoolId),
        where('role', '==', 'student'),
        where('grade', '==', selectedGrade)
      );

      const snapshot = await getDocs(studentsQuery);
      const studentsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Student[];

      setStudents(
        studentsData.sort((a, b) =>
          `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`)
        )
      );

      // Initialize empty grades for each student
      const newGrades = new Map<string, GradeEntry>();
      studentsData.forEach((student) => {
        newGrades.set(student.id, {
          studentId: student.id,
          studentName: `${student.firstName} ${student.lastName}`,
          score: '',
          remarks: '',
        });
      });
      setGrades(newGrades);

      // Load existing grades if any
      await loadExistingGrades();
    } catch (error) {
      console.error('Error loading students:', error);
      showToast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const loadExistingGrades = async () => {
    if (!user?.schoolId || !selectedGrade || !selectedSubject || !selectedPeriod) return;

    try {
      const gradesRef = collection(db, 'grades');
      const gradesQuery = query(
        gradesRef,
        where('schoolId', '==', user.schoolId),
        where('grade', '==', selectedGrade),
        where('subject', '==', selectedSubject),
        where('period', '==', selectedPeriod),
        where('teacherId', '==', user.uid)
      );

      const snapshot = await getDocs(gradesQuery);
      const existingGrades = new Map(grades);

      snapshot.docs.forEach((doc) => {
        const data = doc.data();
        existingGrades.set(data.studentId, {
          studentId: data.studentId,
          studentName: data.studentName,
          score: data.score,
          remarks: data.remarks || '',
        });
      });

      setGrades(existingGrades);
    } catch (error) {
      console.error('Error loading existing grades:', error);
    }
  };

  const handleScoreChange = (studentId: string, score: string) => {
    // Validate score
    if (score !== '') {
      const numScore = Number(score);
      if (isNaN(numScore) || numScore < 0 || numScore > 100) {
        showToast.error('Score must be between 0 and 100');
        return;
      }
    }
    
    const newGrades = new Map(grades);
    const entry = newGrades.get(studentId);
    if (entry) {
      entry.score = score === '' ? '' : Number(score);
      newGrades.set(studentId, entry);
      setGrades(newGrades);
    }
  };

  const handleRemarksChange = (studentId: string, remarks: string) => {
    const newGrades = new Map(grades);
    const entry = newGrades.get(studentId);
    if (entry) {
      entry.remarks = remarks;
      newGrades.set(studentId, entry);
      setGrades(newGrades);
    }
  };

  const handleSave = async () => {
    if (!user?.schoolId || !selectedGrade || !selectedSubject || !selectedPeriod) {
      showToast.error('Please select grade, subject, and period');
      return;
    }

    try {
      setSaving(true);
      const gradesRef = collection(db, 'grades');
      const entriesToSave = Array.from(grades.values()).filter((entry) => entry.score !== '');

      if (entriesToSave.length === 0) {
        showToast.error('No grades to save');
        return;
      }

      // Check if grades already exist for this period
      const existingQuery = query(
        gradesRef,
        where('schoolId', '==', user.schoolId),
        where('grade', '==', selectedGrade),
        where('subject', '==', selectedSubject),
        where('period', '==', selectedPeriod),
        where('teacherId', '==', user.uid)
      );
      const existingSnapshot = await getDocs(existingQuery);

      // Create a map of existing grades by studentId
      const existingGradesMap = new Map<string, string>();
      existingSnapshot.docs.forEach((doc) => {
        existingGradesMap.set(doc.data().studentId, doc.id);
      });

      // Save or update each grade
      for (const entry of entriesToSave) {
        const gradeData = {
          schoolId: user.schoolId,
          teacherId: user.uid,
          teacherName: `${user.firstName} ${user.lastName}`,
          studentId: entry.studentId,
          studentName: entry.studentName,
          grade: selectedGrade,
          subject: selectedSubject,
          period: selectedPeriod,
          score: entry.score,
          remarks: entry.remarks || '',
          updatedAt: serverTimestamp(),
        };

        const existingGradeId = existingGradesMap.get(entry.studentId);
        if (existingGradeId) {
          // Update existing grade
          await updateDoc(doc(db, 'grades', existingGradeId), gradeData);
        } else {
          // Create new grade
          await addDoc(gradesRef, {
            ...gradeData,
            createdAt: serverTimestamp(),
          });
        }
      }

      showToast.success(`Grades saved successfully for ${entriesToSave.length} students`);
    } catch (error) {
      console.error('Error saving grades:', error);
      showToast.error('Failed to save grades');
    } finally {
      setSaving(false);
    }
  };

  const startScanner = async () => {
    if (!scannerDivRef.current) return;

    try {
      const scanner = new Html5Qrcode('qr-reader');
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          // Process QR code data
          processQRData(decodedText);
        },
        (errorMessage) => {
          // Ignore scan errors (happens continuously while scanning)
          console.debug('QR scan error:', errorMessage);
        }
      );

      setScannerActive(true);
    } catch (error) {
      console.error('Error accessing camera:', error);
      showToast.error('Failed to access camera. Please grant camera permissions.');
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current = null;
        setScannerActive(false);
      } catch (error) {
        console.error('Error stopping scanner:', error);
      }
    }
  };

  const processQRData = (data: string) => {
    try {
      // Expected format: JSON with studentId and score pairs
      // Example: {"student1": 85, "student2": 92, ...}
      const gradesData = JSON.parse(data);
      
      const newGrades = new Map(grades);
      let updatedCount = 0;

      Object.entries(gradesData).forEach(([studentId, score]) => {
        const entry = newGrades.get(studentId);
        if (entry && typeof score === 'number' && score >= 0 && score <= 100) {
          entry.score = score;
          newGrades.set(studentId, entry);
          updatedCount++;
        }
      });

      setGrades(newGrades);
      stopScanner();
      showToast.success(`Imported grades for ${updatedCount} students from QR code`);
    } catch (error) {
      console.error('Error processing QR data:', error);
      showToast.error('Invalid QR code format. Please scan a valid gradesheet QR code.');
    }
  };

  const calculateStats = () => {
    const entries = Array.from(grades.values()).filter((e) => e.score !== '');
    if (entries.length === 0) return { average: 0, highest: 0, lowest: 0, total: 0 };

    const scores = entries.map((e) => Number(e.score));
    const average = scores.reduce((a, b) => a + b, 0) / scores.length;
    const highest = Math.max(...scores);
    const lowest = Math.min(...scores);

    return { average, highest, lowest, total: entries.length };
  };

  const handleExportPDF = () => {
    if (!selectedGrade || !selectedSubject || !selectedPeriod) {
      showToast.error('Please select grade, subject, and period first');
      return;
    }

    const gradeEntries = Array.from(grades.values());
    if (gradeEntries.length === 0) {
      showToast.error('No grades to export');
      return;
    }

    const exportData = gradeEntries.map(entry => ({
      studentName: entry.studentName,
      score: entry.score,
      remarks: entry.remarks
    }));

    exportGradesToPDF(exportData, {
      schoolName: user?.schoolName || 'School',
      teacherName: `${user?.firstName} ${user?.lastName}`,
      subject: selectedSubject,
      grade: selectedGrade,
      period: selectedPeriod,
      date: new Date().toLocaleDateString()
    });

    showToast.success('Gradesheet exported to PDF successfully');
  };

  const stats = calculateStats();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Master Gradesheet</h2>
          <p className="text-gray-600 mt-1">
            Scan QR code from physical gradesheet or enter grades manually
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={scannerActive ? stopScanner : startScanner}
            className={`px-6 py-2 rounded-lg flex items-center gap-2 ${
              scannerActive
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-purple-600 hover:bg-purple-700 text-white'
            }`}
          >
            {scannerActive ? (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
                Stop Scanner
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
                  />
                </svg>
                Scan QR Code
              </>
            )}
          </button>
          <button
            onClick={handleExportPDF}
            disabled={!selectedGrade || !selectedSubject || !selectedPeriod || students.length === 0}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export PDF
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !selectedGrade || !selectedSubject || !selectedPeriod}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {saving ? 'Saving...' : 'Save Grades'}
          </button>
        </div>
      </div>

      {/* QR Scanner Modal */}
      {scannerActive && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Scan QR Code from Gradesheet</h3>
              <button
                onClick={stopScanner}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div id="qr-reader" ref={scannerDivRef} className="w-full"></div>
            <p className="mt-4 text-sm text-gray-600 text-center">
              Position the QR code from your physical gradesheet within the camera view.
              Scanning happens automatically when a QR code is detected.
            </p>
            <p className="mt-2 text-xs text-gray-500 text-center">
              Expected QR format: JSON with studentId-score pairs
            </p>
          </div>
        </div>
      )}

      {/* Selection Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Grade Entry Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Grade *</label>
            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value ? Number(e.target.value) : '')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Grade</option>
              {assignedGrades.map((grade) => (
                <option key={grade} value={grade}>
                  Grade {grade}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Subject *</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Subject</option>
              {assignedSubjects.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Period *</label>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Period</option>
              {periods.map((period) => (
                <option key={period} value={period}>
                  {period}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {selectedGrade && selectedSubject && selectedPeriod ? (
        <>
          {/* Statistics Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-600">Total Students</div>
              <div className="text-2xl font-bold text-gray-900">{students.length}</div>
            </div>
            <div className="bg-blue-50 rounded-lg shadow p-4">
              <div className="text-sm text-blue-600">Graded</div>
              <div className="text-2xl font-bold text-blue-700">{stats.total}</div>
            </div>
            <div className="bg-green-50 rounded-lg shadow p-4">
              <div className="text-sm text-green-600">Average</div>
              <div className="text-2xl font-bold text-green-700">{stats.average.toFixed(1)}%</div>
            </div>
            <div className="bg-purple-50 rounded-lg shadow p-4">
              <div className="text-sm text-purple-600">Highest</div>
              <div className="text-2xl font-bold text-purple-700">{stats.highest}%</div>
            </div>
          </div>

          {/* Gradesheet Table */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-gray-600">Loading students...</div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        #
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Student Name
                      </th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                        Score (%)
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Remarks
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {students.map((student, index) => {
                      const entry = grades.get(student.id);
                      return (
                        <tr key={student.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm text-gray-500">{index + 1}</td>
                          <td className="px-6 py-4">
                            <div className="font-medium text-gray-900">
                              {student.firstName} {student.lastName}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={entry?.score || ''}
                              onChange={(e) => handleScoreChange(student.id, e.target.value)}
                              className="w-24 px-3 py-2 border border-gray-300 rounded-lg text-center focus:ring-2 focus:ring-blue-500"
                              placeholder="0-100"
                            />
                          </td>
                          <td className="px-6 py-4">
                            <input
                              type="text"
                              value={entry?.remarks || ''}
                              onChange={(e) => handleRemarksChange(student.id, e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                              placeholder="Optional remarks"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-8 text-center">
          <svg
            className="w-16 h-16 text-blue-400 mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <h3 className="text-lg font-semibold text-blue-900 mb-2">
            Configure Gradesheet First
          </h3>
          <p className="text-blue-700">
            Select grade, subject, and period above to begin entering grades.
          </p>
        </div>
      )}
    </div>
  );
};

export default MasterGradesheetScanner;
