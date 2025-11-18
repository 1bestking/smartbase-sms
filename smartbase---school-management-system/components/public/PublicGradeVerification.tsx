import React, { useState, useEffect } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { PublishedGradeSheet, SubjectGrade } from '../../types';
import { ShieldCheckIcon } from '../icons/ShieldCheckIcon';
import { CheckCircleIcon } from '../icons/CheckCircleIcon';
import { NoSymbolIcon } from '../icons/NoSymbolIcon';
import { ExclamationTriangleIcon } from '../icons/ExclamationTriangleIcon';
import { AcademicCapIcon } from '../icons/AcademicCapIcon';
import { ClockIcon } from '../icons/ClockIcon';
import { decodeQRCodeData, isQRCodeExpired } from '../../utils/gradePublicationService';
import { gradeAPI } from '../../services/api';

interface DecodedQRData {
  studentId: string;
  gradeSheetId: string;
  timestamp: number;
  schoolId: string;
  version: string;
}

type VerificationStatus = 'idle' | 'decoding' | 'awaiting_pin' | 'verifying' | 'valid' | 'invalid' | 'expired' | 'revoked' | 'not_found';

interface PublicGradeVerificationProps {
  // QR code from URL parameter (optional for manual entry)
  qrCodeParam?: string;
}

const PublicGradeVerification: React.FC<PublicGradeVerificationProps> = ({ qrCodeParam }) => {
  const [status, setStatus] = useState<VerificationStatus>('idle');
  const [decodedData, setDecodedData] = useState<DecodedQRData | null>(null);
  const [pin, setPin] = useState('');
  const [verifiedGradeSheet, setVerifiedGradeSheet] = useState<PublishedGradeSheet | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [qrExpired, setQrExpired] = useState(false);

  // Auto-decode QR code on mount if provided
  useEffect(() => {
    if (qrCodeParam) {
      handleDecodeQR(qrCodeParam);
    }
  }, [qrCodeParam]);

  const handleDecodeQR = (encodedData: string) => {
    setStatus('decoding');
    setErrorMessage('');

    try {
      const decoded = decodeQRCodeData(encodedData);
      
      if (!decoded) {
        setStatus('invalid');
        setErrorMessage('Invalid QR code. Please check the code and try again.');
        return;
      }

      // Check if QR code is expired
      if (isQRCodeExpired(decoded.timestamp)) {
        setQrExpired(true);
        setStatus('expired');
        setErrorMessage('This QR code has expired. Please request a new grade sheet from your school.');
        return;
      }

      setDecodedData(decoded);
      setStatus('awaiting_pin');
    } catch (error) {
      setStatus('invalid');
      setErrorMessage('Failed to decode QR code. The code may be corrupted or invalid.');
    }
  };

  const handleVerify = async () => {
    if (!decodedData) {
      setErrorMessage('No QR code data found. Please scan a QR code first.');
      return;
    }

    if (!pin.trim()) {
      setErrorMessage('Please enter your verification PIN');
      return;
    }

    setStatus('verifying');
    setErrorMessage('');

    try {
      // Call API to verify grade sheet
      // This is where you'd make the actual API call to your backend
      const gradeSheet = await gradeAPI.verifyPublishedGrade({
        gradeSheetId: decodedData.gradeSheetId,
        studentId: decodedData.studentId,
        pin: pin.trim(),
      });

      // Check if grade sheet is revoked
      if (gradeSheet.isRevoked) {
        setStatus('revoked');
        setErrorMessage(gradeSheet.revokedReason || 'This grade sheet has been revoked by the administration.');
        return;
      }

      // Check if grade sheet has expired
      if (gradeSheet.expiresAt && new Date(gradeSheet.expiresAt) < new Date()) {
        setStatus('expired');
        setErrorMessage('This grade sheet has expired. Please contact your school for an updated copy.');
        return;
      }

      // Success!
      setVerifiedGradeSheet(gradeSheet);
      setStatus('valid');
      
      // Update verification count (API call)
      await gradeAPI.incrementVerificationCount(gradeSheet.id);
      
    } catch (error: any) {
      if (error.response?.status === 404) {
        setStatus('not_found');
        setErrorMessage('Grade sheet not found. Please check your PIN and try again.');
      } else if (error.response?.status === 401) {
        setStatus('invalid');
        setErrorMessage('Incorrect PIN. Please try again.');
      } else {
        setStatus('invalid');
        setErrorMessage('Verification failed. Please try again later.');
      }
    }
  };

  const handleReset = () => {
    setStatus('idle');
    setDecodedData(null);
    setPin('');
    setVerifiedGradeSheet(null);
    setErrorMessage('');
    setQrExpired(false);
  };

  const handleManualEntry = () => {
    setStatus('awaiting_pin');
    setDecodedData({
      studentId: '',
      gradeSheetId: '',
      timestamp: Date.now(),
      schoolId: 'default',
      version: '1.0',
    });
  };

  const getGradeColor = (grade: string) => {
    if (grade.startsWith('A')) return 'text-emerald-600 bg-emerald-100';
    if (grade.startsWith('B')) return 'text-blue-600 bg-blue-100';
    if (grade.startsWith('C')) return 'text-amber-600 bg-amber-100';
    if (grade.startsWith('D')) return 'text-orange-600 bg-orange-100';
    return 'text-error-600 bg-error-100';
  };

  const renderVerificationStatus = () => {
    switch (status) {
      case 'decoding':
        return (
          <Card className="p-8 text-center bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-500">
            <div className="animate-spin w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-lg font-semibold text-blue-900 dark:text-blue-100">Decoding QR Code...</p>
            <p className="text-sm text-blue-700 dark:text-blue-300 mt-2">
              Please wait while we process the code
            </p>
          </Card>
        );

      case 'awaiting_pin':
        return (
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <ShieldCheckIcon className="w-6 h-6 text-primary-600" />
              Enter Verification PIN
            </h2>
            {qrExpired && (
              <div className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="text-sm text-amber-800">
                  <ExclamationTriangleIcon className="w-5 h-5 inline mr-2" />
                  Note: This QR code is older than expected. Please verify with the school if you have any concerns.
                </p>
              </div>
            )}
            <div className="space-y-4">
              <Input
                label="Verification PIN *"
                placeholder="Enter your 6-digit PIN"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="font-mono uppercase text-center text-2xl"
                maxLength={6}
                autoFocus
              />
              {errorMessage && (
                <p className="text-error text-sm">{errorMessage}</p>
              )}
              <div className="flex gap-2">
                <Button onClick={handleVerify} className="flex-1">
                  <ShieldCheckIcon className="w-5 h-5 mr-2" />
                  Verify Grade Sheet
                </Button>
                <Button variant="secondary" onClick={handleReset}>
                  Cancel
                </Button>
              </div>
              <p className="text-xs text-neutral-500 text-center">
                Your PIN was provided by your school. If you don't have it, please contact your school administration.
              </p>
            </div>
          </Card>
        );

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
          <>
            <Card className="p-6 bg-emerald-50 dark:bg-emerald-900/20 border-2 border-emerald-500">
              <div className="flex items-start gap-4">
                <CheckCircleIcon className="w-12 h-12 text-emerald-600 flex-shrink-0" />
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-emerald-900 dark:text-emerald-100 mb-2">
                    ✓ Verified Authentic
                  </h3>
                  <p className="text-emerald-800 dark:text-emerald-200">
                    This grade sheet is authentic and has been verified by our system.
                  </p>
                </div>
              </div>
            </Card>

            {/* Display Grade Sheet */}
            {verifiedGradeSheet && (
              <>
                {/* Overall Summary */}
                <Card className="p-6 bg-gradient-to-br from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                      <AcademicCapIcon className="w-6 h-6 text-primary-600" />
                      {verifiedGradeSheet.studentName}
                    </h3>
                    <span className="text-sm text-neutral-600 dark:text-neutral-400">
                      {verifiedGradeSheet.academicTerm} • {verifiedGradeSheet.academicYear}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-white dark:bg-neutral-800 p-4 rounded-lg">
                      <p className="text-sm text-neutral-500 mb-1">Total Score</p>
                      <p className="text-3xl font-bold text-primary-600">{verifiedGradeSheet.gradeData.totalScore}</p>
                    </div>
                    <div className="bg-white dark:bg-neutral-800 p-4 rounded-lg">
                      <p className="text-sm text-neutral-500 mb-1">Average</p>
                      <p className="text-3xl font-bold text-primary-600">{verifiedGradeSheet.gradeData.averageScore.toFixed(1)}%</p>
                    </div>
                    <div className="bg-white dark:bg-neutral-800 p-4 rounded-lg">
                      <p className="text-sm text-neutral-500 mb-1">Final Grade</p>
                      <p className={`text-3xl font-bold ${getGradeColor(verifiedGradeSheet.gradeData.finalGrade).split(' ')[0]}`}>
                        {verifiedGradeSheet.gradeData.finalGrade}
                      </p>
                    </div>
                    {verifiedGradeSheet.gradeData.attendance && (
                      <div className="bg-white dark:bg-neutral-800 p-4 rounded-lg">
                        <p className="text-sm text-neutral-500 mb-1">Attendance</p>
                        <p className="text-3xl font-bold text-emerald-600">
                          {verifiedGradeSheet.gradeData.attendance.percentagePresent.toFixed(1)}%
                        </p>
                      </div>
                    )}
                  </div>
                </Card>

                {/* Subject Breakdown */}
                <Card className="p-6">
                  <h3 className="text-xl font-bold mb-4">Subject Performance</h3>
                  <div className="space-y-4">
                    {verifiedGradeSheet.gradeData.subjects.map((subject: SubjectGrade) => (
                      <div key={subject.subjectId} className="border-b border-neutral-200 dark:border-neutral-700 last:border-0 pb-4 last:pb-0">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold">{subject.subjectName}</h4>
                          <span className={`px-3 py-1 rounded-full text-sm font-bold ${getGradeColor(subject.grade)}`}>
                            {subject.grade}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-sm">
                          <div>
                            <span className="text-neutral-500">Total:</span>
                            <span className="ml-2 font-semibold">{subject.total}</span>
                          </div>
                          <div>
                            <span className="text-neutral-500">Average:</span>
                            <span className="ml-2 font-semibold">{subject.average.toFixed(1)}%</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Verification Details */}
                <Card className="p-4 bg-neutral-100 dark:bg-neutral-800">
                  <div className="flex items-center gap-2 mb-2">
                    <ClockIcon className="w-5 h-5 text-neutral-600" />
                    <p className="text-sm font-semibold">Verification Details</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-neutral-600 dark:text-neutral-400">
                    <div>Published: {new Date(verifiedGradeSheet.publishedAt).toLocaleDateString()}</div>
                    <div>Verified: {new Date().toLocaleDateString()}</div>
                    <div>Document ID: {verifiedGradeSheet.id.substring(0, 12)}...</div>
                    <div>Times Verified: {verifiedGradeSheet.verificationCount || 1}</div>
                  </div>
                </Card>

                <div className="flex justify-center">
                  <Button variant="secondary" onClick={handleReset}>
                    Verify Another Grade Sheet
                  </Button>
                </div>
              </>
            )}
          </>
        );

      case 'invalid':
      case 'not_found':
        return (
          <Card className="p-8 bg-error-50 dark:bg-error-900/20 border-2 border-error-500">
            <div className="flex items-start gap-4">
              <NoSymbolIcon className="w-16 h-16 text-error-600 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-error-900 dark:text-error-100 mb-2">
                  Verification Failed
                </h3>
                <p className="text-error-800 dark:text-error-200 mb-4">{errorMessage}</p>
                <Button onClick={handleReset} variant="secondary">
                  Try Again
                </Button>
              </div>
            </div>
          </Card>
        );

      case 'expired':
        return (
          <Card className="p-8 bg-amber-50 dark:bg-amber-900/20 border-2 border-amber-500">
            <div className="flex items-start gap-4">
              <ExclamationTriangleIcon className="w-16 h-16 text-amber-600 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-amber-900 dark:text-amber-100 mb-2">
                  Grade Sheet Expired
                </h3>
                <p className="text-amber-800 dark:text-amber-200 mb-4">{errorMessage}</p>
                <Button onClick={handleReset} variant="secondary">
                  Try Another
                </Button>
              </div>
            </div>
          </Card>
        );

      case 'revoked':
        return (
          <Card className="p-8 bg-error-50 dark:bg-error-900/20 border-2 border-error-500">
            <div className="flex items-start gap-4">
              <NoSymbolIcon className="w-16 h-16 text-error-600 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-error-900 dark:text-error-100 mb-2">
                  Grade Sheet Revoked
                </h3>
                <p className="text-error-800 dark:text-error-200 mb-4">{errorMessage}</p>
                <p className="text-sm text-error-700 dark:text-error-300">
                  This grade sheet has been revoked by the school administration. Please contact your school for more information.
                </p>
                <Button onClick={handleReset} variant="secondary" className="mt-4">
                  Go Back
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
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 py-12 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <Card className="p-6 bg-gradient-to-r from-primary-500 to-primary-600 text-white">
          <div className="flex items-center gap-4">
            <ShieldCheckIcon className="w-12 h-12" />
            <div>
              <h1 className="text-3xl font-bold">Grade Sheet Verification</h1>
              <p className="text-primary-100 mt-1">Verify the authenticity of official grade sheets</p>
            </div>
          </div>
        </Card>

        {/* Instructions (only show if idle) */}
        {status === 'idle' && (
          <>
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-3">How to Verify</h2>
              <ol className="space-y-2 text-sm text-neutral-700 dark:text-neutral-300">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-primary-600">1.</span>
                  <span>Scan the QR code on your grade sheet using your phone's camera.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-primary-600">2.</span>
                  <span>Enter your verification PIN when prompted.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-primary-600">3.</span>
                  <span>View your verified grade sheet!</span>
                </li>
              </ol>
            </Card>

            <Card className="p-6 text-center">
              <p className="text-neutral-600 dark:text-neutral-400 mb-4">
                Don't have a QR code? You can enter your PIN manually.
              </p>
              <Button onClick={handleManualEntry}>
                Enter PIN Manually
              </Button>
            </Card>
          </>
        )}

        {/* Verification Status */}
        {status !== 'idle' && renderVerificationStatus()}

        {/* Security Information */}
        <Card className="p-6 bg-neutral-100 dark:bg-neutral-800">
          <h3 className="font-bold mb-2 flex items-center gap-2">
            <ShieldCheckIcon className="w-5 h-5 text-primary-600" />
            About This Verification
          </h3>
          <p className="text-sm text-neutral-700 dark:text-neutral-300">
            This portal uses advanced cryptographic verification to ensure the authenticity of grade sheets. 
            Each grade sheet contains a unique verification PIN and digital signature that cannot be forged or tampered with. 
            If you suspect document fraud, please contact the school administration immediately.
          </p>
        </Card>
      </div>
    </div>
  );
};

export default PublicGradeVerification;
