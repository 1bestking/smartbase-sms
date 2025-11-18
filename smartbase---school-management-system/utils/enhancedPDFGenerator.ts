/**
 * Enhanced PDF Generator with Watermarks
 * 
 * Generates secure, watermarked PDFs for grade sheets with:
 * - Dynamic watermarks
 * - Security metadata
 * - QR codes
 * - Tamper-proof features
 */

import jsPDF from 'jspdf';
import { PublishedGradeSheet } from '../types';
import QRCode from 'qrcode';

export interface WatermarkOptions {
  text: string;
  opacity: number; // 0.1 - 0.3
  rotation: number; // degrees, typically -45
  fontSize: number; // font size in points
  color: string; // RGB color string
  repetitions: number; // how many times to tile
  includeTimestamp: boolean;
  includeDownloadInfo: boolean;
}

export interface PDFSecurityOptions {
  addWatermark: boolean;
  watermarkConfig?: Partial<WatermarkOptions>;
  addQRCode: boolean;
  addSecurityFooter: boolean;
  addMetadata: boolean;
  pdfType: 'official' | 'transcript' | 'preview' | 'archive';
  downloadedBy?: string; // User who downloaded
  downloadedAt?: string; // Timestamp
}

/**
 * Generate secure PDF with watermarks
 */
export async function generateSecurePDF(
  gradeSheet: PublishedGradeSheet,
  schoolName: string,
  schoolLogo?: string,
  options: Partial<PDFSecurityOptions> = {}
): Promise<jsPDF> {
  // Merge with defaults
  const config: PDFSecurityOptions = {
    addWatermark: true,
    addQRCode: true,
    addSecurityFooter: true,
    addMetadata: true,
    pdfType: 'official',
    downloadedBy: gradeSheet.studentName,
    downloadedAt: new Date().toISOString(),
    ...options,
  };

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  // Add watermark if enabled
  if (config.addWatermark) {
    addWatermark(pdf, pageWidth, pageHeight, config);
  }

  // Add header with school info
  addHeader(pdf, schoolName, schoolLogo, pageWidth);

  // Add title
  pdf.setFontSize(18);
  pdf.setFont('helvetica', 'bold');
  pdf.text('OFFICIAL GRADE SHEET', pageWidth / 2, 45, { align: 'center' });

  // Add student info
  addStudentInfo(pdf, gradeSheet, 50);

  // Add grade table
  addGradeTable(pdf, gradeSheet, 80);

  // Add QR code if enabled
  if (config.addQRCode && gradeSheet.verificationQRCode) {
    await addQRCode(pdf, gradeSheet.verificationQRCode, pageWidth - 45, 15);
  }

  // Add security footer
  if (config.addSecurityFooter) {
    addSecurityFooter(pdf, gradeSheet, pageWidth, pageHeight, config);
  }

  // Add metadata
  if (config.addMetadata) {
    addPDFMetadata(pdf, gradeSheet, config);
  }

  return pdf;
}

/**
 * Add watermark to PDF
 */
function addWatermark(
  pdf: jsPDF,
  pageWidth: number,
  pageHeight: number,
  config: PDFSecurityOptions
): void {
  const defaultWatermark: WatermarkOptions = {
    text: config.pdfType === 'preview' ? 'PREVIEW ONLY' : 'OFFICIAL COPY',
    opacity: 0.1,
    rotation: -45,
    fontSize: 50,
    color: '200, 200, 200',
    repetitions: 3,
    includeTimestamp: true,
    includeDownloadInfo: true,
    ...config.watermarkConfig,
  };

  pdf.saveGraphicsState();
  pdf.setGState(new pdf.GState({ opacity: defaultWatermark.opacity }));
  pdf.setTextColor(defaultWatermark.color);
  pdf.setFontSize(defaultWatermark.fontSize);
  pdf.setFont('helvetica', 'bold');

  // Add watermark text diagonally across the page
  for (let i = 0; i < defaultWatermark.repetitions; i++) {
    const yPos = (pageHeight / (defaultWatermark.repetitions + 1)) * (i + 1);
    pdf.text(
      defaultWatermark.text,
      pageWidth / 2,
      yPos,
      {
        align: 'center',
        angle: defaultWatermark.rotation,
      }
    );
  }

  // Add timestamp watermark if enabled
  if (defaultWatermark.includeTimestamp && config.downloadedAt) {
    pdf.setFontSize(8);
    pdf.text(
      `Downloaded: ${new Date(config.downloadedAt).toLocaleString()}`,
      pageWidth / 2,
      pageHeight - 10,
      { align: 'center', angle: defaultWatermark.rotation }
    );
  }

  // Add download info watermark if enabled
  if (defaultWatermark.includeDownloadInfo && config.downloadedBy) {
    pdf.setFontSize(8);
    pdf.text(
      `Issued to: ${config.downloadedBy}`,
      pageWidth / 2,
      pageHeight - 15,
      { align: 'center', angle: defaultWatermark.rotation }
    );
  }

  pdf.restoreGraphicsState();
}

/**
 * Add header with school logo and name
 */
function addHeader(
  pdf: jsPDF,
  schoolName: string,
  schoolLogo: string | undefined,
  pageWidth: number
): void {
  // Add school logo if provided
  if (schoolLogo) {
    try {
      pdf.addImage(schoolLogo, 'PNG', 15, 10, 20, 20);
    } catch (error) {
      console.warn('Failed to add school logo:', error);
    }
  }

  // Add school name
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text(schoolName, pageWidth / 2, 20, { align: 'center' });

  // Add line separator
  pdf.setLineWidth(0.5);
  pdf.line(15, 35, pageWidth - 15, 35);
}

/**
 * Add student information section
 */
function addStudentInfo(pdf: jsPDF, gradeSheet: PublishedGradeSheet, startY: number): void {
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');

  const infoData = [
    ['Student Name:', gradeSheet.studentName],
    ['Student ID:', gradeSheet.studentId],
    ['Academic Term:', gradeSheet.academicTerm],
    ['Academic Year:', gradeSheet.academicYear],
    ['Published:', new Date(gradeSheet.publishedAt).toLocaleDateString()],
  ];

  let yPos = startY;
  infoData.forEach(([label, value]) => {
    pdf.setFont('helvetica', 'bold');
    pdf.text(label, 20, yPos);
    pdf.setFont('helvetica', 'normal');
    pdf.text(value, 65, yPos);
    yPos += 7;
  });
}

/**
 * Add grade table
 */
function addGradeTable(pdf: jsPDF, gradeSheet: PublishedGradeSheet, startY: number): void {
  // Table headers
  pdf.setFillColor(37, 99, 235); // primary blue
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(10);

  const cellHeight = 10;
  const cellWidth = 45;
  let xPos = 20;
  let yPos = startY;

  // Header row
  pdf.rect(xPos, yPos, cellWidth * 4, cellHeight, 'F');
  pdf.text('Subject', xPos + 5, yPos + 7);
  pdf.text('Average', xPos + cellWidth + 10, yPos + 7);
  pdf.text('Grade', xPos + cellWidth * 2 + 10, yPos + 7);
  pdf.text('Total', xPos + cellWidth * 3 + 10, yPos + 7);

  yPos += cellHeight;

  // Data rows
  pdf.setTextColor(0, 0, 0);
  pdf.setFont('helvetica', 'normal');

  gradeSheet.gradeData.subjects.forEach((subject, index) => {
    // Alternate row colors
    if (index % 2 === 0) {
      pdf.setFillColor(249, 250, 251); // light gray
      pdf.rect(xPos, yPos, cellWidth * 4, cellHeight, 'F');
    }

    pdf.text(subject.subjectName, xPos + 5, yPos + 7);
    pdf.text(`${subject.average.toFixed(1)}%`, xPos + cellWidth + 10, yPos + 7);
    pdf.text(subject.grade, xPos + cellWidth * 2 + 10, yPos + 7);
    pdf.text(subject.total.toString(), xPos + cellWidth * 3 + 10, yPos + 7);

    yPos += cellHeight;
  });

  // Summary row
  yPos += 5;
  pdf.setFillColor(16, 185, 129); // emerald
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.rect(xPos, yPos, cellWidth * 4, cellHeight, 'F');
  pdf.text('Overall Performance', xPos + 5, yPos + 7);
  pdf.text(
    `${gradeSheet.gradeData.averageScore.toFixed(1)}%`,
    xPos + cellWidth + 10,
    yPos + 7
  );
  pdf.text(gradeSheet.gradeData.finalGrade, xPos + cellWidth * 2 + 10, yPos + 7);
  pdf.text(gradeSheet.gradeData.totalScore.toString(), xPos + cellWidth * 3 + 10, yPos + 7);

  // Attendance if available
  if (gradeSheet.gradeData.attendance) {
    yPos += cellHeight + 10;
    pdf.setTextColor(0, 0, 0);
    pdf.setFont('helvetica', 'normal');
    pdf.text(
      `Attendance: ${gradeSheet.gradeData.attendance.percentagePresent.toFixed(1)}% (${
        gradeSheet.gradeData.attendance.daysPresent
      }/${gradeSheet.gradeData.attendance.totalDays} days)`,
      xPos,
      yPos
    );
  }

  // Remarks if available
  if (gradeSheet.gradeData.overallRemarks) {
    yPos += 10;
    pdf.setFont('helvetica', 'bold');
    pdf.text('Remarks:', xPos, yPos);
    yPos += 7;
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    const remarks = pdf.splitTextToSize(gradeSheet.gradeData.overallRemarks, 170);
    pdf.text(remarks, xPos, yPos);
  }
}

/**
 * Add QR code to PDF
 */
async function addQRCode(
  pdf: jsPDF,
  qrCodeUrl: string,
  x: number,
  y: number,
  size: number = 30
): Promise<void> {
  try {
    const qrDataURL = await QRCode.toDataURL(qrCodeUrl, {
      width: 300,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    });

    pdf.addImage(qrDataURL, 'PNG', x, y, size, size);

    // Add label below QR code
    pdf.setFontSize(7);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Scan to verify', x + size / 2, y + size + 5, { align: 'center' });
  } catch (error) {
    console.error('Failed to add QR code to PDF:', error);
  }
}

/**
 * Add security footer
 */
function addSecurityFooter(
  pdf: jsPDF,
  gradeSheet: PublishedGradeSheet,
  pageWidth: number,
  pageHeight: number,
  config: PDFSecurityOptions
): void {
  const footerY = pageHeight - 25;

  // Add security notice
  pdf.setFillColor(254, 226, 226); // red-100
  pdf.rect(15, footerY, pageWidth - 30, 15, 'F');

  pdf.setFontSize(7);
  pdf.setFont('helvetica', 'bold');
  pdf.text('SECURITY NOTICE', pageWidth / 2, footerY + 4, { align: 'center' });

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(6);
  const securityText = [
    'This is an official grade sheet with cryptographic verification.',
    `Verification PIN: ${gradeSheet.verificationPin} | Document ID: ${gradeSheet.id.substring(0, 12)}`,
    `Digital Signature: ${gradeSheet.digitalSignature.substring(0, 40)}...`,
    `Generated: ${new Date(config.downloadedAt || Date.now()).toLocaleString()}`,
  ];

  let textY = footerY + 7;
  securityText.forEach((line) => {
    pdf.text(line, pageWidth / 2, textY, { align: 'center' });
    textY += 3;
  });

  // Add page number
  pdf.setFontSize(8);
  pdf.text(
    'Page 1 of 1',
    pageWidth - 20,
    pageHeight - 10,
    { align: 'right' }
  );
}

/**
 * Add PDF metadata
 */
function addPDFMetadata(
  pdf: jsPDF,
  gradeSheet: PublishedGradeSheet,
  config: PDFSecurityOptions
): void {
  pdf.setProperties({
    title: `Grade Sheet - ${gradeSheet.studentName}`,
    subject: `Academic Performance - ${gradeSheet.academicTerm} ${gradeSheet.academicYear}`,
    author: 'SMARTBASE School Management System',
    keywords: `grade sheet, verification, ${gradeSheet.verificationPin}, official, ${config.pdfType}`,
    creator: 'SMARTBASE Enhanced PDF Generator',
    // Custom metadata (not all PDF viewers support this)
    // @ts-ignore - jsPDF doesn't have full typing for custom properties
    verificationPin: gradeSheet.verificationPin,
    documentId: gradeSheet.id,
    digitalSignature: gradeSheet.digitalSignature,
    studentId: gradeSheet.studentId,
    publishedAt: gradeSheet.publishedAt,
    downloadedBy: config.downloadedBy,
    downloadedAt: config.downloadedAt,
    pdfType: config.pdfType,
    isRevoked: gradeSheet.isRevoked ? 'true' : 'false',
  });
}

/**
 * Generate preview PDF (with PREVIEW watermark)
 */
export async function generatePreviewPDF(
  gradeSheet: PublishedGradeSheet,
  schoolName: string,
  schoolLogo?: string
): Promise<jsPDF> {
  return generateSecurePDF(gradeSheet, schoolName, schoolLogo, {
    pdfType: 'preview',
    watermarkConfig: {
      text: 'PREVIEW ONLY - NOT OFFICIAL',
      opacity: 0.3,
      fontSize: 40,
    },
    addSecurityFooter: false,
  });
}

/**
 * Generate transcript PDF (for university applications)
 */
export async function generateTranscriptPDF(
  gradeSheet: PublishedGradeSheet,
  schoolName: string,
  schoolLogo?: string
): Promise<jsPDF> {
  return generateSecurePDF(gradeSheet, schoolName, schoolLogo, {
    pdfType: 'transcript',
    watermarkConfig: {
      text: 'OFFICIAL TRANSCRIPT',
      opacity: 0.08,
    },
  });
}

/**
 * Download PDF to user's device
 */
export function downloadPDF(pdf: jsPDF, filename: string): void {
  pdf.save(filename);
}

/**
 * Get PDF as Blob (for email attachments, etc.)
 */
export function getPDFBlob(pdf: jsPDF): Blob {
  return pdf.output('blob');
}

/**
 * Get PDF as base64 string
 */
export function getPDFBase64(pdf: jsPDF): string {
  return pdf.output('dataurlstring');
}
