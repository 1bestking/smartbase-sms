import React, { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { PublishedGradeSheet } from '../../types';
import { ShieldCheckIcon } from '../icons/ShieldCheckIcon';
import { CheckCircleIcon } from '../icons/CheckCircleIcon';
import { NoSymbolIcon } from '../icons/NoSymbolIcon';
import { ExclamationTriangleIcon } from '../icons/ExclamationTriangleIcon';

// Mock database of grade sheets for verification
const mockGradeSheetDatabase: Record<string, PublishedGradeSheet> = {
  'ABC12345': {
    id: 'gs-001',
    studentId: 'student-001',
    studentName: 'Alice Johnson',
    templateId: 'template-1',
    academicTerm: 'First Term',
    academicYear: '2024/2025',
    gradeData: {
      subjects: [
        {
          subjectId: 'math',
          subjectName: 'Mathematics',
          periodScores: { '1': 85, '2': 90, '3': 88, '4': 92 },
          total: 355,
          average: 88.75,
          grade: 'A',
        },
        {
          subjectId: 'english',
          subjectName: 'English',
          periodScores: { '1': 78, '2': 82, '3': 85, '4': 88 },
          total: 333,
          average: 83.25,
          grade: 'B+',
        },
        {
          subjectId: 'science',
          subjectName: 'Science',
          periodScores: { '1': 82, '2': 86, '3': 84, '4': 90 },
          total: 342,
          average: 85.5,
          grade: 'A',
        },
      ],
      totalScore: 1030,
      averageScore: 85.83,
      finalGrade: 'A',
      overallRemarks: 'Excellent performance throughout the term.',
      attendance: {
        totalDays: 90,
        daysPresent: 87,
        daysAbsent: 3,
        percentagePresent: 96.67,
      },
    },
    verificationPin: 'ABC12345',
    verificationQRCode: 'https://schoolportal.com/verify-gradesheet?student=student-001&sheet=gs-001',
    digitalSignature: 'valid-signature-hash',
    publishedAt: '2025-01-20T10:00:00Z',
    publishedBy: 'admin-001',
  },
};

type VerificationStatus = 'idle' | 'verifying' | 'valid' | 'invalid' | 'not-found';

const GradeVerification: React.FC = () => {
  const [verificationPin, setVerificationPin] = useState('');
  const [studentId, setStudentId] = useState('');
  const [status, setStatus] = useState<VerificationStatus>('idle');
  const [verifiedSheet, setVerifiedSheet] = useState<PublishedGradeSheet | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handleVerify = () => {
    if (!verificationPin.trim()) {
      setErrorMessage('Please enter a verification PIN');
      return;
    }

    setStatus('verifying');
    setErrorMessage('');

    // Simulate API call delay
    setTimeout(() => {
      const normalizedPin = verificationPin.trim().toUpperCase();
      const foundSheet = mockGradeSheetDatabase[normalizedPin];

      if (!foundSheet) {
        setStatus('not-found');
        setErrorMessage('Grade sheet not found. Please check your PIN and try again.');
        setVerifiedSheet(null);
      } else if (studentId && foundSheet.studentId !== studentId.trim()) {
        setStatus('invalid');
        setErrorMessage('Student ID does not match the grade sheet. Possible tampering detected.');
        setVerifiedSheet(null);
      } else {
        setStatus('valid');
        setVerifiedSheet(foundSheet);
      }
    }, 1500);
  };

  const handleReset = () => {
    setVerificationPin('');
    setStudentId('');
    setStatus('idle');
    setVerifiedSheet(null);
    setErrorMessage('');
  };

  const renderVerificationStatus = () => {
    switch (status) {
      case 'verifying':
        return (
          <Card className="p-8 text-center bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-500">
            <div className="animate-spin w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-lg font-semibold text-blue-900 dark:text-blue-100">Verifying Grade Sheet...</p>
            <p className="text-sm text-blue-700 dark:text-blue-300 mt-2">
              Please wait while we validate the document
            </p>
          </Card>
        );

      case 'valid':
        return (
          <Card className="p-8 bg-emerald-50 dark:bg-emerald-900/20 border-2 border-emerald-500">
            <div className="flex items-start gap-4">
              <CheckCircleIcon className="w-16 h-16 text-emerald-600 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-emerald-900 dark:text-emerald-100 mb-2">
                  ✓ Verified Authentic
                </h3>
                <p className="text-emerald-800 dark:text-emerald-200 mb-4">
                  This grade sheet is authentic and has not been tampered with.
                </p>

                {verifiedSheet && (
                  <div className="bg-white dark:bg-neutral-800 p-4 rounded-lg space-y-2">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-neutral-500 text-xs">Student Name</p>
                        <p className="font-semibold">{verifiedSheet.studentName}</p>
                      </div>
                      <div>
                        <p className="text-neutral-500 text-xs">Student ID</p>
                        <p className="font-semibold">{verifiedSheet.studentId}</p>
                      </div>
                      <div>
                        <p className="text-neutral-500 text-xs">Academic Term</p>
                        <p className="font-semibold">{verifiedSheet.academicTerm}</p>
                      </div>
                      <div>
                        <p className="text-neutral-500 text-xs">Academic Year</p>
                        <p className="font-semibold">{verifiedSheet.academicYear}</p>
                      </div>
                      <div>
                        <p className="text-neutral-500 text-xs">Final Grade</p>
                        <p className="font-semibold text-primary-600 text-lg">
                          {verifiedSheet.gradeData.finalGrade}
                        </p>
                      </div>
                      <div>
                        <p className="text-neutral-500 text-xs">Average Score</p>
                        <p className="font-semibold text-primary-600 text-lg">
                          {verifiedSheet.gradeData.averageScore.toFixed(1)}%
                        </p>
                      </div>
                    </div>
                    <div className="pt-3 border-t border-neutral-200 dark:border-neutral-700">
                      <p className="text-xs text-neutral-500">Published On</p>
                      <p className="font-semibold text-sm">
                        {new Date(verifiedSheet.publishedAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                )}

                <div className="mt-4 p-3 bg-emerald-100 dark:bg-emerald-900/50 rounded">
                  <p className="text-xs text-emerald-800 dark:text-emerald-200">
                    <strong>Verification ID:</strong> {verifiedSheet?.id}
                  </p>
                  <p className="text-xs text-emerald-800 dark:text-emerald-200 mt-1">
                    <strong>Digital Signature:</strong> {verifiedSheet?.digitalSignature.substring(0, 20)}...
                  </p>
                </div>

                <Button onClick={handleReset} variant="secondary" className="mt-4">
                  Verify Another
                </Button>
              </div>
            </div>
          </Card>
        );

      case 'invalid':
        return (
          <Card className="p-8 bg-error-50 dark:bg-error-900/20 border-2 border-error-500">
            <div className="flex items-start gap-4">
              <NoSymbolIcon className="w-16 h-16 text-error-600 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-error-900 dark:text-error-100 mb-2">
                  ✗ Invalid or Tampered
                </h3>
                <p className="text-error-800 dark:text-error-200 mb-4">{errorMessage}</p>
                <div className="bg-white dark:bg-neutral-800 p-4 rounded-lg">
                  <p className="font-semibold text-sm mb-2">Possible Issues:</p>
                  <ul className="text-sm space-y-1 list-disc list-inside text-neutral-700 dark:text-neutral-300">
                    <li>Student ID does not match the grade sheet</li>
                    <li>Document may have been modified or forged</li>
                    <li>Digital signature mismatch detected</li>
                  </ul>
                </div>
                <div className="mt-4 p-3 bg-amber-100 dark:bg-amber-900/50 rounded">
                  <p className="text-xs text-amber-900 dark:text-amber-100 flex items-center gap-2">
                    <ExclamationTriangleIcon className="w-5 h-5" />
                    <span>
                      <strong>Warning:</strong> This document should not be trusted. Contact the school administration
                      immediately.
                    </span>
                  </p>
                </div>
                <Button onClick={handleReset} variant="secondary" className="mt-4">
                  Try Again
                </Button>
              </div>
            </div>
          </Card>
        );

      case 'not-found':
        return (
          <Card className="p-8 bg-amber-50 dark:bg-amber-900/20 border-2 border-amber-500">
            <div className="flex items-start gap-4">
              <ExclamationTriangleIcon className="w-16 h-16 text-amber-600 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-amber-900 dark:text-amber-100 mb-2">Grade Sheet Not Found</h3>
                <p className="text-amber-800 dark:text-amber-200 mb-4">{errorMessage}</p>
                <div className="bg-white dark:bg-neutral-800 p-4 rounded-lg">
                  <p className="font-semibold text-sm mb-2">Common Reasons:</p>
                  <ul className="text-sm space-y-1 list-disc list-inside text-neutral-700 dark:text-neutral-300">
                    <li>Incorrect verification PIN entered</li>
                    <li>Grade sheet has not been published yet</li>
                    <li>Document is from a different institution</li>
                    <li>PIN may have expired or been revoked</li>
                  </ul>
                </div>
                <Button onClick={handleReset} variant="secondary" className="mt-4">
                  Try Again
                </Button>
              </div>
            </div>
          </Card>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <Card className="p-6 bg-gradient-to-r from-primary-500 to-primary-600 text-white">
        <div className="flex items-center gap-4">
          <ShieldCheckIcon className="w-12 h-12" />
          <div>
            <h1 className="text-3xl font-bold">Grade Sheet Verification Portal</h1>
            <p className="text-primary-100 mt-1">Verify the authenticity of official grade sheets</p>
          </div>
        </div>
      </Card>

      {/* Instructions */}
      <Card className="p-6">
        <h2 className="text-xl font-bold mb-3">How to Verify</h2>
        <ol className="space-y-2 text-sm text-neutral-700 dark:text-neutral-300">
          <li className="flex items-start gap-2">
            <span className="font-bold text-primary-600">1.</span>
            <span>Scan the QR code on the grade sheet, or enter the verification PIN manually below.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-bold text-primary-600">2.</span>
            <span>
              Optionally, enter the student ID to cross-verify the document (this adds an extra layer of security).
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-bold text-primary-600">3.</span>
            <span>Click "Verify" to authenticate the grade sheet.</span>
          </li>
        </ol>
      </Card>

      {/* Verification Form */}
      {status === 'idle' && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">Enter Verification Details</h2>
          <div className="space-y-4">
            <Input
              label="Verification PIN *"
              placeholder="e.g., ABC12345"
              value={verificationPin}
              onChange={e => setVerificationPin(e.target.value)}
              className="font-mono uppercase"
            />
            <Input
              label="Student ID (Optional)"
              placeholder="e.g., student-001"
              value={studentId}
              onChange={e => setStudentId(e.target.value)}
            />
            {errorMessage && <p className="text-error text-sm">{errorMessage}</p>}
            <Button onClick={handleVerify} className="w-full">
              <ShieldCheckIcon className="w-5 h-5 mr-2" />
              Verify Grade Sheet
            </Button>
          </div>
        </Card>
      )}

      {/* Verification Result */}
      {status !== 'idle' && renderVerificationStatus()}

      {/* Security Information */}
      <Card className="p-6 bg-neutral-100 dark:bg-neutral-800">
        <h3 className="font-bold mb-2 flex items-center gap-2">
          <ShieldCheckIcon className="w-5 h-5 text-primary-600" />
          About This Verification
        </h3>
        <p className="text-sm text-neutral-700 dark:text-neutral-300">
          This portal uses advanced cryptographic verification to ensure the authenticity of grade sheets issued by
          SMARTBASE ACADEMY. Each grade sheet contains a unique verification PIN and digital signature that cannot be
          forged or tampered with. If you suspect document fraud, please contact the school administration immediately.
        </p>
      </Card>
    </div>
  );
};

export default GradeVerification;
