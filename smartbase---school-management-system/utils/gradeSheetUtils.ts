import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import CryptoJS from 'crypto-js';
import { PublishedGradeSheet, GradeSheetTemplate, SubjectGrade } from '../types';

/**
 * Generate a unique verification PIN for a grade sheet
 */
export const generateVerificationPin = (studentId: string, gradeSheetId: string): string => {
  const data = `${studentId}-${gradeSheetId}-${Date.now()}`;
  const hash = CryptoJS.SHA256(data).toString();
  return hash.substring(0, 8).toUpperCase();
};

/**
 * Generate a digital signature for tamper detection
 */
export const generateDigitalSignature = (gradeSheet: Partial<PublishedGradeSheet>): string => {
  const data = JSON.stringify({
    studentId: gradeSheet.studentId,
    grades: gradeSheet.gradeData,
    publishedAt: gradeSheet.publishedAt,
  });
  return CryptoJS.SHA256(data).toString();
};

/**
 * Verify digital signature
 */
export const verifyDigitalSignature = (
  gradeSheet: PublishedGradeSheet,
  providedSignature: string
): boolean => {
  const calculatedSignature = generateDigitalSignature(gradeSheet);
  return calculatedSignature === providedSignature;
};

/**
 * Generate QR code URL for verification
 */
export const generateQRCodeURL = (studentId: string, gradeSheetId: string, baseURL: string): string => {
  return `${baseURL}/verify-gradesheet?student=${studentId}&sheet=${gradeSheetId}`;
};

/**
 * Calculate final grade letter from percentage
 */
export const calculateGradeLetter = (percentage: number): string => {
  if (percentage >= 90) return 'A+';
  if (percentage >= 85) return 'A';
  if (percentage >= 80) return 'B+';
  if (percentage >= 75) return 'B';
  if (percentage >= 70) return 'C+';
  if (percentage >= 65) return 'C';
  if (percentage >= 60) return 'D+';
  if (percentage >= 50) return 'D';
  return 'F';
};

/**
 * Generate PDF grade sheet with security features
 */
export const generateGradeSheetPDF = (
  gradeSheet: PublishedGradeSheet,
  template: GradeSheetTemplate,
  schoolName: string,
  logoDataURL?: string,
  qrCodeDataURL?: string
): jsPDF => {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Add watermark (subtle security feature)
  doc.setTextColor(220, 220, 220);
  doc.setFontSize(50);
  doc.text('OFFICIAL', pageWidth / 2, pageHeight / 2, {
    align: 'center',
    angle: 45,
  });

  // Header Section
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');

  if (logoDataURL) {
    doc.addImage(logoDataURL, 'PNG', 15, 10, 25, 25);
  }

  doc.text(schoolName.toUpperCase(), pageWidth / 2, 20, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'italic');
  doc.text(template.motto || 'Excellence in Education', pageWidth / 2, 27, { align: 'center' });

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('GRADE SHEET', pageWidth / 2, 38, { align: 'center' });

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`${gradeSheet.academicTerm} - ${gradeSheet.academicYear}`, pageWidth / 2, 44, { align: 'center' });

  // Student Information
  let yPos = 55;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Student Information', 15, yPos);
  yPos += 7;

  doc.setFont('helvetica', 'normal');
  doc.text(`Name: ${gradeSheet.studentName}`, 15, yPos);
  doc.text(`ID: ${gradeSheet.studentId}`, 120, yPos);
  yPos += 6;
  doc.text(`Published: ${new Date(gradeSheet.publishedAt).toLocaleDateString()}`, 15, yPos);
  yPos += 10;

  // Grade Table
  const tableData = gradeSheet.gradeData.subjects.map((subject: SubjectGrade) => {
    const periodScores = Object.values(subject.periodScores);
    return [
      subject.subjectName,
      ...periodScores.map(score => score.toString()),
      subject.total.toString(),
      subject.average.toFixed(1),
      subject.grade,
    ];
  });

  const periodHeaders = template.structure.periods.map(p => `${p.name}\n(${p.weight}%)`);

  autoTable(doc, {
    startY: yPos,
    head: [['Subject', ...periodHeaders, 'Total', 'Average', 'Grade']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [59, 130, 246],
      fontSize: 9,
      fontStyle: 'bold',
      halign: 'center',
    },
    bodyStyles: {
      fontSize: 9,
    },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 40 },
    },
  });

  yPos = (doc as any).lastAutoTable.finalY + 10;

  // Summary Section
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Summary', 15, yPos);
  yPos += 7;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Total Score: ${gradeSheet.gradeData.totalScore}`, 15, yPos);
  doc.text(`Average: ${gradeSheet.gradeData.averageScore.toFixed(2)}%`, 80, yPos);
  doc.text(`Final Grade: ${gradeSheet.gradeData.finalGrade}`, 140, yPos);
  yPos += 10;

  // Attendance (if available)
  if (gradeSheet.gradeData.attendance) {
    doc.text(
      `Attendance: ${gradeSheet.gradeData.attendance.daysPresent}/${gradeSheet.gradeData.attendance.totalDays} days (${gradeSheet.gradeData.attendance.percentagePresent.toFixed(1)}%)`,
      15,
      yPos
    );
    yPos += 10;
  }

  // Remarks
  if (gradeSheet.gradeData.overallRemarks) {
    doc.setFont('helvetica', 'bold');
    doc.text('Remarks:', 15, yPos);
    yPos += 5;
    doc.setFont('helvetica', 'normal');
    const remarks = doc.splitTextToSize(gradeSheet.gradeData.overallRemarks, pageWidth - 30);
    doc.text(remarks, 15, yPos);
    yPos += remarks.length * 5 + 10;
  }

  // Signatures
  yPos = Math.max(yPos, pageHeight - 50);
  const signatureSpacing = (pageWidth - 30) / template.signaturePlaceholders.length;

  template.signaturePlaceholders.forEach((sig, index) => {
    const xPos = 15 + index * signatureSpacing;
    doc.line(xPos, yPos, xPos + signatureSpacing - 10, yPos);
    doc.setFontSize(8);
    doc.text(sig.title, xPos + (signatureSpacing - 10) / 2, yPos + 5, { align: 'center' });
  });

  // QR Code and Verification
  if (qrCodeDataURL) {
    doc.addImage(qrCodeDataURL, 'PNG', pageWidth - 35, pageHeight - 45, 25, 25);
  }

  doc.setFontSize(7);
  doc.setFont('helvetica', 'italic');
  doc.text('Scan QR to verify authenticity', pageWidth - 35, pageHeight - 17, { align: 'left' });
  doc.setFont('helvetica', 'bold');
  doc.text(`PIN: ${gradeSheet.verificationPin}`, pageWidth - 35, pageHeight - 12, { align: 'left' });

  // Security Notice
  doc.setFontSize(7);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 100, 100);
  doc.text(
    'This document is digitally verified. Any modification voids its authenticity.',
    pageWidth / 2,
    pageHeight - 10,
    { align: 'center' }
  );

  // Metadata (for tamper detection)
  doc.setProperties({
    title: `Grade Sheet - ${gradeSheet.studentName}`,
    subject: `${gradeSheet.academicTerm} ${gradeSheet.academicYear}`,
    author: schoolName,
    keywords: `grade-sheet, ${gradeSheet.studentId}, ${gradeSheet.verificationPin}`,
    creator: 'SMARTBASE School Management System',
  });

  return doc;
};

/**
 * Extract metadata from PDF for verification
 */
export const extractPDFMetadata = (pdfDoc: jsPDF): Record<string, any> => {
  return pdfDoc.getProperties();
};

/**
 * Create a tamper-proof hash of the grade sheet
 */
export const createTamperProofHash = (gradeSheet: PublishedGradeSheet): string => {
  const criticalData = {
    studentId: gradeSheet.studentId,
    studentName: gradeSheet.studentName,
    academicTerm: gradeSheet.academicTerm,
    academicYear: gradeSheet.academicYear,
    totalScore: gradeSheet.gradeData.totalScore,
    averageScore: gradeSheet.gradeData.averageScore,
    finalGrade: gradeSheet.gradeData.finalGrade,
  };

  return CryptoJS.SHA256(JSON.stringify(criticalData)).toString();
};

/**
 * Generate and download grade report PDF (simplified wrapper)
 */
export const generateGradeReportPDF = async (gradeSheet: PublishedGradeSheet): Promise<void> => {
  // Create a default template if one isn't available
  const defaultTemplate: GradeSheetTemplate = {
    id: 'default',
    name: 'Default Grade Sheet',
    schoolId: gradeSheet.schoolId || 'default',
    motto: 'Excellence in Education',
    structure: {
      periods: [
        { name: 'Term 1', weight: 25 },
        { name: 'Term 2', weight: 25 },
        { name: 'Term 3', weight: 25 },
        { name: 'Final', weight: 25 },
      ],
      gradingScale: [
        { min: 90, max: 100, grade: 'A+', points: 4.0 },
        { min: 85, max: 89, grade: 'A', points: 3.7 },
        { min: 80, max: 84, grade: 'B+', points: 3.3 },
        { min: 75, max: 79, grade: 'B', points: 3.0 },
        { min: 70, max: 74, grade: 'C+', points: 2.7 },
        { min: 65, max: 69, grade: 'C', points: 2.3 },
        { min: 60, max: 64, grade: 'D+', points: 2.0 },
        { min: 50, max: 59, grade: 'D', points: 1.0 },
        { min: 0, max: 49, grade: 'F', points: 0.0 },
      ],
    },
    signaturePlaceholders: [
      { title: 'Teacher', required: true },
      { title: 'Principal', required: true },
      { title: 'Parent/Guardian', required: false },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isActive: true,
  };

  const schoolName = 'School Name'; // This should come from school profile
  
  // Generate the PDF
  const doc = generateGradeSheetPDF(
    gradeSheet,
    defaultTemplate,
    schoolName
  );

  // Download the PDF
  const fileName = `Grade_Sheet_${gradeSheet.studentName.replace(/\s+/g, '_')}_${gradeSheet.academicTerm}_${gradeSheet.academicYear}.pdf`;
  doc.save(fileName);
};
