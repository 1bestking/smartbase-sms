import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, updateDoc, doc, orderBy, limit, addDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../../../src/config/firebase';
import { useAuth } from '../../../src/context/AuthContext';
import { TemplateAssignmentModal } from './TemplateAssignmentModal';
import { GradeSheetSelectorModal } from './GradeSheetSelectorModal';
import { assignTemplateToClasses, getClassesUsingTemplate } from '../../../services/studentGradeSheetService';
import toast from 'react-hot-toast';

interface Template {
  id: string;
  name: string;
  type: 'master' | 'report' | 'certificate' | 'custom' | 'receipt';
  thumbnail?: string;
  lastModified: Date;
  createdAt: Date;
  createdBy: string;
  elementsCount: number;
  category?: string;
  visibility?: 'visible' | 'blocked';
}

interface TemplateLibraryProps {
  onCreateNew: () => void;
  onOpenTemplate: (templateId: string) => void;
  schoolId: string;
  instructors?: Array<{ id: string; name: string; assignedClasses?: (string | number)[] }>;
  classes?: Array<{ id: string | number; name: string; grade?: number }>;
  selectedClassesForGradeSheet?: Array<{ id: string; name: string; gradeLevel?: number }>;
  currentUserName?: string;
  currentUserId?: string;
  templateSelectionMode?: boolean;
  onTemplateSelected?: (template: { id: string; name: string; elements: any[] }) => void;
  onCancelTemplateSelection?: () => void;
}

// Default receipt templates embedded directly (guaranteed to load)
const professionalReceiptTemplates: any[] = [
  {
    id: 'receipt-classic-professional',
    name: 'Classic Professional Receipt',
    description: 'Traditional formal receipt with clean layout',
    category: 'receipt',
    type: 'receipt',
    visibility: 'visible',
    pageSize: { width: 800, height: 1000 },
    elements: [
      // Header with blue background
      { id: 'header-bg', type: 'rectangle', x: 0, y: 0, width: 800, height: 140, backgroundColor: '#1e40af' },
      { id: 'logo-circle', type: 'rectangle', x: 50, y: 35, width: 70, height: 70, backgroundColor: '#ffffff', borderRadius: 35 },
      { id: 'logo-text', type: 'text', x: 68, y: 60, content: '🎓', fontSize: 40, color: '#1e40af' },
      { id: 'school-name', type: 'text', x: 140, y: 40, content: 'EXCELLENCE ACADEMY', fontSize: 28, fontWeight: 'bold', color: '#ffffff' },
      { id: 'school-address', type: 'text', x: 140, y: 75, content: '123 Education Street, Knowledge City', fontSize: 13, color: '#bfdbfe' },
      { id: 'school-contact', type: 'text', x: 140, y: 95, content: 'Tel: +1 (555) 123-4567 | info@excellence.edu', fontSize: 12, color: '#bfdbfe' },
      
      // Receipt title and number
      { id: 'receipt-title', type: 'text', x: 50, y: 170, content: 'OFFICIAL PAYMENT RECEIPT', fontSize: 26, fontWeight: 'bold', color: '#1e40af' },
      { id: 'receipt-number-label', type: 'text', x: 50, y: 210, content: 'Receipt No:', fontSize: 13, fontWeight: 'bold', color: '#374151' },
      { id: 'receipt-number', type: 'text', x: 140, y: 210, content: 'RCP-2024-001234', fontSize: 13, color: '#1f2937' },
      { id: 'date-label', type: 'text', x: 550, y: 210, content: 'Date:', fontSize: 13, fontWeight: 'bold', color: '#374151' },
      { id: 'receipt-date', type: 'text', x: 600, y: 210, content: 'January 15, 2024', fontSize: 13, color: '#1f2937' },
      
      { id: 'divider-1', type: 'line', x: 50, y: 240, width: 700, height: 2, backgroundColor: '#e5e7eb' },
      
      // Student information section
      { id: 'student-section-bg', type: 'rectangle', x: 50, y: 260, width: 700, height: 140, backgroundColor: '#f9fafb', borderColor: '#e5e7eb', borderWidth: 1 },
      { id: 'student-section-title', type: 'text', x: 70, y: 280, content: 'STUDENT INFORMATION', fontSize: 15, fontWeight: 'bold', color: '#1e40af' },
      { id: 'student-name-label', type: 'text', x: 70, y: 315, content: 'Student Name:', fontSize: 13, fontWeight: 'bold', color: '#374151' },
      { id: 'student-name', type: 'text', x: 200, y: 315, content: 'John Michael Anderson', fontSize: 13, color: '#1f2937' },
      { id: 'student-id-label', type: 'text', x: 70, y: 345, content: 'Student ID:', fontSize: 13, fontWeight: 'bold', color: '#374151' },
      { id: 'student-id', type: 'text', x: 200, y: 345, content: 'STU-2024-5678', fontSize: 13, color: '#1f2937' },
      { id: 'class-label', type: 'text', x: 450, y: 315, content: 'Grade/Class:', fontSize: 13, fontWeight: 'bold', color: '#374151' },
      { id: 'class', type: 'text', x: 560, y: 315, content: 'Grade 10-A', fontSize: 13, color: '#1f2937' },
      { id: 'term-label', type: 'text', x: 450, y: 345, content: 'Term:', fontSize: 13, fontWeight: 'bold', color: '#374151' },
      { id: 'term', type: 'text', x: 560, y: 345, content: 'Spring 2024', fontSize: 13, color: '#1f2937' },
      
      { id: 'divider-2', type: 'line', x: 50, y: 420, width: 700, height: 2, backgroundColor: '#e5e7eb' },
      
      // Payment details section
      { id: 'payment-section-title', type: 'text', x: 50, y: 445, content: 'PAYMENT DETAILS', fontSize: 15, fontWeight: 'bold', color: '#1e40af' },
      
      // Table header
      { id: 'table-header-bg', type: 'rectangle', x: 50, y: 475, width: 700, height: 35, backgroundColor: '#dbeafe' },
      { id: 'table-header-desc', type: 'text', x: 70, y: 490, content: 'Description', fontSize: 13, fontWeight: 'bold', color: '#1e40af' },
      { id: 'table-header-amount', type: 'text', x: 650, y: 490, content: 'Amount', fontSize: 13, fontWeight: 'bold', color: '#1e40af' },
      
      // Payment items
      { id: 'fee-name-1', type: 'text', x: 70, y: 530, content: 'Tuition Fee - Spring Term', fontSize: 13, color: '#1f2937' },
      { id: 'amount-1', type: 'text', x: 650, y: 530, content: '$1,200.00', fontSize: 13, color: '#1f2937' },
      { id: 'fee-name-2', type: 'text', x: 70, y: 560, content: 'Library Fee', fontSize: 13, color: '#1f2937' },
      { id: 'amount-2', type: 'text', x: 650, y: 560, content: '$50.00', fontSize: 13, color: '#1f2937' },
      { id: 'fee-name-3', type: 'text', x: 70, y: 590, content: 'Lab Materials', fontSize: 13, color: '#1f2937' },
      { id: 'amount-3', type: 'text', x: 650, y: 590, content: '$75.00', fontSize: 13, color: '#1f2937' },
      
      { id: 'divider-3', type: 'line', x: 50, y: 620, width: 700, height: 1, backgroundColor: '#e5e7eb' },
      
      // Total section
      { id: 'total-bg', type: 'rectangle', x: 450, y: 640, width: 300, height: 60, backgroundColor: '#dcfce7', borderColor: '#10b981', borderWidth: 2 },
      { id: 'total-label', type: 'text', x: 470, y: 660, content: 'TOTAL PAID:', fontSize: 16, fontWeight: 'bold', color: '#065f46' },
      { id: 'amount', type: 'text', x: 620, y: 658, content: '$1,325.00', fontSize: 22, fontWeight: 'bold', color: '#059669' },
      
      // Payment method
      { id: 'payment-method-label', type: 'text', x: 50, y: 730, content: 'Payment Method:', fontSize: 13, fontWeight: 'bold', color: '#374151' },
      { id: 'payment-method', type: 'text', x: 180, y: 730, content: 'Credit Card (****1234)', fontSize: 13, color: '#1f2937' },
      { id: 'transaction-label', type: 'text', x: 50, y: 760, content: 'Transaction ID:', fontSize: 13, fontWeight: 'bold', color: '#374151' },
      { id: 'transaction-id', type: 'text', x: 180, y: 760, content: 'TXN-98765432101', fontSize: 13, color: '#1f2937' },
      
      // Footer
      { id: 'footer-bg', type: 'rectangle', x: 0, y: 880, width: 800, height: 120, backgroundColor: '#f3f4f6' },
      { id: 'signature-line', type: 'line', x: 550, y: 910, width: 180, height: 2, backgroundColor: '#9ca3af' },
      { id: 'signature-label', type: 'text', x: 580, y: 920, content: 'Authorized Signature', fontSize: 11, color: '#6b7280' },
      { id: 'thank-you', type: 'text', x: 270, y: 945, content: 'Thank you for your payment!', fontSize: 14, fontWeight: 'bold', color: '#1e40af' },
      { id: 'verification-label', type: 'text', x: 50, y: 970, content: 'Verification Code:', fontSize: 10, color: '#6b7280' },
      { id: 'verification-code', type: 'text', x: 150, y: 970, content: 'VRF-8X9Y-2Z4A-5B6C', fontSize: 10, fontWeight: 'bold', color: '#dc2626' }
    ]
  },
  {
    id: 'receipt-modern-minimalist',
    name: 'Modern Minimalist Receipt',
    description: 'Clean contemporary design with purple accents',
    category: 'receipt',
    type: 'receipt',
    visibility: 'visible',
    pageSize: { width: 800, height: 1000 },
    elements: [
      // Top accent bar
      { id: 'top-accent', type: 'rectangle', x: 0, y: 0, width: 800, height: 8, backgroundColor: '#7c3aed' },
      
      // Logo and school name
      { id: 'logo-square', type: 'rectangle', x: 50, y: 50, width: 80, height: 80, backgroundColor: '#7c3aed', borderRadius: 12 },
      { id: 'logo-icon', type: 'text', x: 72, y: 75, content: '🏫', fontSize: 36, color: '#ffffff' },
      { id: 'school-name', type: 'text', x: 150, y: 60, content: 'HORIZON INSTITUTE', fontSize: 32, fontWeight: 'bold', color: '#111827' },
      { id: 'receipt-subtitle', type: 'text', x: 150, y: 100, content: 'Payment Receipt', fontSize: 15, color: '#6b7280' },
      
      // Receipt info bar
      { id: 'info-bar', type: 'rectangle', x: 50, y: 160, width: 700, height: 70, backgroundColor: '#faf5ff', borderColor: '#7c3aed', borderWidth: 2 },
      { id: 'receipt-no-label', type: 'text', x: 70, y: 180, content: 'Receipt #', fontSize: 12, color: '#6b7280' },
      { id: 'receipt-no', type: 'text', x: 70, y: 200, content: '#RCP-2024-789', fontSize: 20, fontWeight: 'bold', color: '#7c3aed' },
      { id: 'date-label', type: 'text', x: 580, y: 180, content: 'Date & Time', fontSize: 12, color: '#6b7280' },
      { id: 'date-time', type: 'text', x: 580, y: 200, content: 'Feb 20, 2024 14:30', fontSize: 13, color: '#1f2937' },
      
      // Student information card
      { id: 'student-card', type: 'rectangle', x: 50, y: 270, width: 350, height: 160, backgroundColor: '#ffffff', borderColor: '#e5e7eb', borderWidth: 2, borderRadius: 8 },
      { id: 'student-icon', type: 'text', x: 70, y: 290, content: '👤', fontSize: 24, color: '#7c3aed' },
      { id: 'student-label', type: 'text', x: 110, y: 295, content: 'STUDENT', fontSize: 11, fontWeight: 'bold', color: '#6b7280' },
      { id: 'student-name-value', type: 'text', x: 70, y: 330, content: 'Sarah Elizabeth Chen', fontSize: 17, fontWeight: 'bold', color: '#111827' },
      { id: 'student-id-text', type: 'text', x: 70, y: 360, content: 'ID: STU-2024-3456', fontSize: 12, color: '#6b7280' },
      { id: 'student-grade', type: 'text', x: 70, y: 385, content: 'Grade 11 - Science Stream', fontSize: 12, color: '#6b7280' },
      
      // Payment card
      { id: 'payment-card', type: 'rectangle', x: 420, y: 270, width: 330, height: 160, backgroundColor: '#ecfdf5', borderColor: '#10b981', borderWidth: 3, borderRadius: 8 },
      { id: 'amount-icon', type: 'text', x: 440, y: 290, content: '💵', fontSize: 24, color: '#059669' },
      { id: 'amount-label', type: 'text', x: 480, y: 295, content: 'AMOUNT PAID', fontSize: 11, fontWeight: 'bold', color: '#065f46' },
      { id: 'amount-paid', type: 'text', x: 440, y: 335, content: '$2,450.00', fontSize: 36, fontWeight: 'bold', color: '#059669' },
      { id: 'fee-info', type: 'text', x: 440, y: 385, content: 'Semester Tuition Fee', fontSize: 13, fontWeight: 'bold', color: '#111827' },
      { id: 'payment-via', type: 'text', x: 440, y: 405, content: 'via Bank Transfer', fontSize: 11, color: '#6b7280' },
      
      // Additional info section
      { id: 'info-section-bg', type: 'rectangle', x: 50, y: 470, width: 700, height: 100, backgroundColor: '#f9fafb' },
      { id: 'received-from-label', type: 'text', x: 70, y: 495, content: 'Received From:', fontSize: 12, fontWeight: 'bold', color: '#374151' },
      { id: 'received-from', type: 'text', x: 190, y: 495, content: 'Mr. Robert Chen (Guardian)', fontSize: 12, color: '#1f2937' },
      { id: 'payment-for-label', type: 'text', x: 70, y: 525, content: 'Payment For:', fontSize: 12, fontWeight: 'bold', color: '#374151' },
      { id: 'payment-for', type: 'text', x: 190, y: 525, content: 'Fall Semester 2024 - Full Tuition', fontSize: 12, color: '#1f2937' },
      
      // Footer
      { id: 'footer-line', type: 'line', x: 50, y: 880, width: 700, height: 1, backgroundColor: '#e5e7eb' },
      { id: 'thank-you-msg', type: 'text', x: 280, y: 910, content: '✓ Payment Confirmed', fontSize: 16, fontWeight: 'bold', color: '#059669' },
      { id: 'verification-label', type: 'text', x: 50, y: 950, content: 'Verification Code:', fontSize: 10, color: '#9ca3af' },
      { id: 'verification', type: 'text', x: 160, y: 950, content: 'VRF-P7Q8-R9S0-T1U2', fontSize: 10, fontWeight: 'bold', color: '#7c3aed' },
      { id: 'web-footer', type: 'text', x: 600, y: 950, content: 'www.horizon.edu', fontSize: 10, color: '#9ca3af' },
      { id: 'bottom-accent', type: 'rectangle', x: 0, y: 992, width: 800, height: 8, backgroundColor: '#7c3aed' }
    ]
  },
  {
    id: 'receipt-detailed-itemized',
    name: 'Detailed Itemized Receipt',
    description: 'Comprehensive receipt with full payment breakdown',
    category: 'receipt',
    type: 'receipt',
    visibility: 'visible',
    pageSize: { width: 800, height: 1000 },
    elements: [
      // Header with border
      { id: 'header-border', type: 'rectangle', x: 30, y: 30, width: 740, height: 110, backgroundColor: '#eff6ff', borderColor: '#3b82f6', borderWidth: 4 },
      { id: 'logo-badge', type: 'text', x: 50, y: 55, content: '📜', fontSize: 32, color: '#3b82f6' },
      { id: 'school-name', type: 'text', x: 100, y: 55, content: 'SUMMIT PREPARATORY SCHOOL', fontSize: 24, fontWeight: 'bold', color: '#1e3a8a' },
      { id: 'school-tagline', type: 'text', x: 100, y: 85, content: 'Excellence in Education Since 1995', fontSize: 11, color: '#6b7280' },
      { id: 'receipt-badge', type: 'rectangle', x: 630, y: 50, width: 120, height: 70, backgroundColor: '#fef2f2', borderColor: '#dc2626', borderWidth: 3, borderRadius: 8 },
      { id: 'receipt-title', type: 'text', x: 652, y: 70, content: 'RECEIPT', fontSize: 18, fontWeight: 'bold', color: '#dc2626' },
      { id: 'receipt-num', type: 'text', x: 645, y: 95, content: '#INV-4567', fontSize: 12, fontWeight: 'bold', color: '#991b1b' },
      
      // Date and info bar
      { id: 'date-bar', type: 'rectangle', x: 30, y: 160, width: 740, height: 40, backgroundColor: '#f3f4f6' },
      { id: 'issue-date-label', type: 'text', x: 50, y: 178, content: 'Issue Date:', fontSize: 12, fontWeight: 'bold', color: '#374151' },
      { id: 'issue-date', type: 'text', x: 130, y: 178, content: 'March 10, 2024', fontSize: 12, color: '#1f2937' },
      { id: 'due-date-label', type: 'text', x: 350, y: 178, content: 'Payment Date:', fontSize: 12, fontWeight: 'bold', color: '#374151' },
      { id: 'due-date', type: 'text', x: 460, y: 178, content: 'March 10, 2024', fontSize: 12, color: '#1f2937' },
      
      // Student information box
      { id: 'student-box', type: 'rectangle', x: 30, y: 220, width: 480, height: 130, backgroundColor: '#f9fafb', borderColor: '#d1d5db', borderWidth: 2 },
      { id: 'bill-to-label', type: 'text', x: 50, y: 240, content: 'BILL TO:', fontSize: 11, fontWeight: 'bold', color: '#6b7280' },
      { id: 'student-name-full', type: 'text', x: 50, y: 265, content: 'Michael James Thompson', fontSize: 16, fontWeight: 'bold', color: '#111827' },
      { id: 'student-id-line', type: 'text', x: 50, y: 290, content: 'Student ID: STU-2024-9012', fontSize: 12, color: '#4b5563' },
      { id: 'student-class-line', type: 'text', x: 50, y: 310, content: 'Class: Grade 12-B (AP Physics)', fontSize: 12, color: '#4b5563' },
      { id: 'guardian-line', type: 'text', x: 50, y: 330, content: 'Guardian: Mrs. Jennifer Thompson', fontSize: 11, color: '#6b7280' },
      
      // Summary box
      { id: 'summary-box', type: 'rectangle', x: 530, y: 220, width: 240, height: 130, backgroundColor: '#fef3c7', borderColor: '#f59e0b', borderWidth: 2 },
      { id: 'summary-label', type: 'text', x: 550, y: 240, content: 'PAYMENT SUMMARY', fontSize: 11, fontWeight: 'bold', color: '#78350f' },
      { id: 'subtotal-label', type: 'text', x: 550, y: 270, content: 'Subtotal:', fontSize: 12, color: '#92400e' },
      { id: 'subtotal-value', type: 'text', x: 690, y: 270, content: '$1,800.00', fontSize: 12, color: '#92400e' },
      { id: 'discount-label', type: 'text', x: 550, y: 295, content: 'Discount (5%):', fontSize: 12, color: '#92400e' },
      { id: 'discount-value', type: 'text', x: 700, y: 295, content: '-$90.00', fontSize: 12, color: '#dc2626' },
      { id: 'tax-label', type: 'text', x: 550, y: 320, content: 'Tax (0%):', fontSize: 12, color: '#92400e' },
      { id: 'tax-value', type: 'text', x: 710, y: 320, content: '$0.00', fontSize: 12, color: '#92400e' },
      
      // Itemized table
      { id: 'table-header-bg', type: 'rectangle', x: 30, y: 380, width: 740, height: 40, backgroundColor: '#3b82f6' },
      { id: 'table-header-item', type: 'text', x: 50, y: 398, content: 'DESCRIPTION', fontSize: 13, fontWeight: 'bold', color: '#ffffff' },
      { id: 'table-header-qty', type: 'text', x: 500, y: 398, content: 'QTY', fontSize: 13, fontWeight: 'bold', color: '#ffffff' },
      { id: 'table-header-price', type: 'text', x: 600, y: 398, content: 'PRICE', fontSize: 13, fontWeight: 'bold', color: '#ffffff' },
      { id: 'table-header-total', type: 'text', x: 700, y: 398, content: 'TOTAL', fontSize: 13, fontWeight: 'bold', color: '#ffffff' },
      
      // Line items
      { id: 'item-1-bg', type: 'rectangle', x: 30, y: 420, width: 740, height: 35, backgroundColor: '#ffffff' },
      { id: 'item-1-desc', type: 'text', x: 50, y: 435, content: 'Tuition Fee - Spring Semester 2024', fontSize: 12, color: '#111827' },
      { id: 'item-1-qty', type: 'text', x: 510, y: 435, content: '1', fontSize: 12, color: '#111827' },
      { id: 'item-1-price', type: 'text', x: 590, y: 435, content: '$1,500.00', fontSize: 12, color: '#111827' },
      { id: 'item-1-total', type: 'text', x: 680, y: 435, content: '$1,500.00', fontSize: 12, fontWeight: 'bold', color: '#111827' },
      
      { id: 'item-2-bg', type: 'rectangle', x: 30, y: 455, width: 740, height: 35, backgroundColor: '#f9fafb' },
      { id: 'item-2-desc', type: 'text', x: 50, y: 470, content: 'Laboratory Equipment Fee', fontSize: 12, color: '#111827' },
      { id: 'item-2-qty', type: 'text', x: 510, y: 470, content: '1', fontSize: 12, color: '#111827' },
      { id: 'item-2-price', type: 'text', x: 600, y: 470, content: '$150.00', fontSize: 12, color: '#111827' },
      { id: 'item-2-total', type: 'text', x: 690, y: 470, content: '$150.00', fontSize: 12, fontWeight: 'bold', color: '#111827' },
      
      { id: 'item-3-bg', type: 'rectangle', x: 30, y: 490, width: 740, height: 35, backgroundColor: '#ffffff' },
      { id: 'item-3-desc', type: 'text', x: 50, y: 505, content: 'Sports Activities Fee', fontSize: 12, color: '#111827' },
      { id: 'item-3-qty', type: 'text', x: 510, y: 505, content: '1', fontSize: 12, color: '#111827' },
      { id: 'item-3-price', type: 'text', x: 600, y: 505, content: '$100.00', fontSize: 12, color: '#111827' },
      { id: 'item-3-total', type: 'text', x: 690, y: 505, content: '$100.00', fontSize: 12, fontWeight: 'bold', color: '#111827' },
      
      { id: 'item-4-bg', type: 'rectangle', x: 30, y: 525, width: 740, height: 35, backgroundColor: '#f9fafb' },
      { id: 'item-4-desc', type: 'text', x: 50, y: 540, content: 'Library Access Fee', fontSize: 12, color: '#111827' },
      { id: 'item-4-qty', type: 'text', x: 510, y: 540, content: '1', fontSize: 12, color: '#111827' },
      { id: 'item-4-price', type: 'text', x: 610, y: 540, content: '$50.00', fontSize: 12, color: '#111827' },
      { id: 'item-4-total', type: 'text', x: 700, y: 540, content: '$50.00', fontSize: 12, fontWeight: 'bold', color: '#111827' },
      
      // Total section
      { id: 'total-box', type: 'rectangle', x: 500, y: 590, width: 270, height: 70, backgroundColor: '#dcfce7', borderColor: '#10b981', borderWidth: 3 },
      { id: 'total-label', type: 'text', x: 520, y: 612, content: 'TOTAL AMOUNT PAID', fontSize: 13, fontWeight: 'bold', color: '#065f46' },
      { id: 'total-amount', type: 'text', x: 570, y: 638, content: '$1,710.00', fontSize: 26, fontWeight: 'bold', color: '#059669' },
      
      // Payment method section
      { id: 'payment-info-bg', type: 'rectangle', x: 30, y: 690, width: 740, height: 80, backgroundColor: '#f3f4f6' },
      { id: 'payment-method-label', type: 'text', x: 50, y: 710, content: 'Payment Method:', fontSize: 12, fontWeight: 'bold', color: '#374151' },
      { id: 'payment-method-value', type: 'text', x: 170, y: 710, content: 'Online Banking - Chase Bank', fontSize: 12, color: '#1f2937' },
      { id: 'transaction-id-label', type: 'text', x: 50, y: 735, content: 'Transaction ID:', fontSize: 12, fontWeight: 'bold', color: '#374151' },
      { id: 'transaction-id-value', type: 'text', x: 170, y: 735, content: 'TXN-20240310-987654', fontSize: 12, color: '#1f2937' },
      { id: 'status-paid', type: 'text', x: 620, y: 722, content: '✓ PAID', fontSize: 18, fontWeight: 'bold', color: '#059669' },
      
      // Notes
      { id: 'notes-label', type: 'text', x: 30, y: 800, content: 'NOTES:', fontSize: 11, fontWeight: 'bold', color: '#6b7280' },
      { id: 'notes-text', type: 'text', x: 30, y: 820, content: 'Thank you for your prompt payment. This receipt is computer-generated and valid without signature.', fontSize: 10, color: '#9ca3af' },
      
      // Footer
      { id: 'footer-line', type: 'line', x: 30, y: 870, width: 740, height: 2, backgroundColor: '#e5e7eb' },
      { id: 'contact-info', type: 'text', x: 30, y: 900, content: 'Summit Preparatory School | 456 Academic Ave, Learning City | Tel: (555) 987-6543', fontSize: 9, color: '#9ca3af' },
      { id: 'verification-label', type: 'text', x: 30, y: 920, content: 'Verification Code:', fontSize: 10, fontWeight: 'bold', color: '#6b7280' },
      { id: 'verification-value', type: 'text', x: 140, y: 920, content: 'VRF-M3N4-P5Q6-R7S8-T9', fontSize: 10, fontWeight: 'bold', color: '#dc2626' },
      { id: 'website', type: 'text', x: 650, y: 920, content: 'www.summit.edu', fontSize: 9, color: '#9ca3af' }
    ]
  },
  {
    id: 'receipt-compact-simple',
    name: 'Compact Simple Receipt',
    description: 'Space-efficient design with green theme',
    category: 'receipt',
    type: 'receipt',
    visibility: 'visible',
    pageSize: { width: 800, height: 1000 },
    elements: [
      // Top accent bar
      { id: 'top-bar', type: 'rectangle', x: 0, y: 0, width: 800, height: 10, backgroundColor: '#10b981' },
      
      // Header section
      { id: 'header-bg', type: 'rectangle', x: 60, y: 50, width: 680, height: 100, backgroundColor: '#f0fdf4', borderColor: '#10b981', borderWidth: 3, borderRadius: 10 },
      { id: 'logo-circle', type: 'rectangle', x: 80, y: 70, width: 60, height: 60, backgroundColor: '#10b981', borderRadius: 30 },
      { id: 'logo-emoji', type: 'text', x: 96, y: 89, content: '✓', fontSize: 32, fontWeight: 'bold', color: '#ffffff' },
      { id: 'school-name-compact', type: 'text', x: 160, y: 75, content: 'BRIGHT FUTURE ACADEMY', fontSize: 24, fontWeight: 'bold', color: '#065f46' },
      { id: 'school-location', type: 'text', x: 160, y: 105, content: '789 Learning Lane | contact@brightfuture.edu', fontSize: 11, color: '#6b7280' },
      
      // Receipt badge
      { id: 'receipt-badge-bg', type: 'rectangle', x: 560, y: 65, width: 160, height: 70, backgroundColor: '#fef3c7', borderColor: '#f59e0b', borderWidth: 3, borderRadius: 8 },
      { id: 'receipt-label', type: 'text', x: 595, y: 80, content: 'RECEIPT', fontSize: 14, fontWeight: 'bold', color: '#78350f' },
      { id: 'receipt-num-compact', type: 'text', x: 575, y: 105, content: '#RCP-5432', fontSize: 13, fontWeight: 'bold', color: '#92400e' },
      
      // Date section
      { id: 'date-strip', type: 'rectangle', x: 60, y: 170, width: 680, height: 35, backgroundColor: '#e5e7eb' },
      { id: 'date-icon', type: 'text', x: 80, y: 183, content: '📅', fontSize: 16, color: '#374151' },
      { id: 'date-value', type: 'text', x: 115, y: 185, content: 'April 5, 2024 at 3:45 PM', fontSize: 13, fontWeight: 'bold', color: '#1f2937' },
      
      // Main content box
      { id: 'content-box', type: 'rectangle', x: 60, y: 225, width: 680, height: 340, backgroundColor: '#ffffff', borderColor: '#d1d5db', borderWidth: 2, borderRadius: 8 },
      
      // Student section
      { id: 'student-icon', type: 'text', x: 80, y: 250, content: '👨‍🎓', fontSize: 20, color: '#10b981' },
      { id: 'student-heading', type: 'text', x: 115, y: 255, content: 'STUDENT DETAILS', fontSize: 12, fontWeight: 'bold', color: '#6b7280' },
      { id: 'student-name-compact', type: 'text', x: 80, y: 285, content: 'Emma Grace Wilson', fontSize: 17, fontWeight: 'bold', color: '#111827' },
      { id: 'student-id-compact', type: 'text', x: 80, y: 310, content: 'Student ID: STU-2024-7890', fontSize: 12, color: '#4b5563' },
      { id: 'student-class-compact', type: 'text', x: 80, y: 332, content: 'Grade 9-C | Mathematics Stream', fontSize: 12, color: '#4b5563' },
      
      { id: 'separator-1', type: 'line', x: 80, y: 360, width: 640, height: 2, backgroundColor: '#e5e7eb' },
      
      // Payment section
      { id: 'payment-icon', type: 'text', x: 80, y: 380, content: '💰', fontSize: 20, color: '#10b981' },
      { id: 'payment-heading', type: 'text', x: 115, y: 385, content: 'PAYMENT INFORMATION', fontSize: 12, fontWeight: 'bold', color: '#6b7280' },
      
      { id: 'fee-label-compact', type: 'text', x: 80, y: 415, content: 'Description:', fontSize: 12, fontWeight: 'bold', color: '#374151' },
      { id: 'fee-desc-compact', type: 'text', x: 180, y: 415, content: 'Winter Term Tuition & Materials', fontSize: 12, color: '#1f2937' },
      
      { id: 'method-label', type: 'text', x: 80, y: 440, content: 'Payment Method:', fontSize: 12, fontWeight: 'bold', color: '#374151' },
      { id: 'payment-method-compact', type: 'text', x: 205, y: 440, content: 'Debit Card (****5678)', fontSize: 12, color: '#1f2937' },
      
      // Amount box
      { id: 'amount-box-compact', type: 'rectangle', x: 450, y: 390, width: 250, height: 80, backgroundColor: '#dcfce7', borderColor: '#10b981', borderWidth: 3, borderRadius: 8 },
      { id: 'amount-label-compact', type: 'text', x: 470, y: 410, content: 'TOTAL PAID', fontSize: 12, fontWeight: 'bold', color: '#065f46' },
      { id: 'amount-compact', type: 'text', x: 505, y: 440, content: '$985.00', fontSize: 28, fontWeight: 'bold', color: '#059669' },
      
      { id: 'separator-2', type: 'line', x: 80, y: 490, width: 640, height: 2, backgroundColor: '#e5e7eb' },
      
      // Transaction details
      { id: 'transaction-label', type: 'text', x: 80, y: 515, content: 'Transaction Reference:', fontSize: 11, fontWeight: 'bold', color: '#6b7280' },
      { id: 'transaction-ref', type: 'text', x: 230, y: 515, content: 'TXN-APR-2024-123456789', fontSize: 11, color: '#1f2937' },
      { id: 'processed-label', type: 'text', x: 80, y: 540, content: 'Processed By:', fontSize: 11, fontWeight: 'bold', color: '#6b7280' },
      { id: 'processed-by', type: 'text', x: 180, y: 540, content: 'Finance Department - Ms. Anderson', fontSize: 11, color: '#1f2937' },
      
      // Status badge
      { id: 'status-badge', type: 'rectangle', x: 550, y: 510, width: 140, height: 45, backgroundColor: '#d1fae5', borderColor: '#10b981', borderWidth: 2, borderRadius: 6 },
      { id: 'status-text', type: 'text', x: 565, y: 530, content: '✓ PAID IN FULL', fontSize: 13, fontWeight: 'bold', color: '#065f46' },
      
      // Thank you message
      { id: 'thank-you-box', type: 'rectangle', x: 60, y: 595, width: 680, height: 60, backgroundColor: '#f9fafb' },
      { id: 'thank-you-text', type: 'text', x: 230, y: 620, content: 'Thank you for your timely payment!', fontSize: 15, fontWeight: 'bold', color: '#059669' },
      
      // Verification section
      { id: 'verify-section-bg', type: 'rectangle', x: 60, y: 680, width: 680, height: 80, backgroundColor: '#fef2f2', borderColor: '#dc2626', borderWidth: 2 },
      { id: 'verify-icon', type: 'text', x: 80, y: 700, content: '🔒', fontSize: 18, color: '#dc2626' },
      { id: 'verification-heading', type: 'text', x: 115, y: 705, content: 'VERIFICATION CODE', fontSize: 11, fontWeight: 'bold', color: '#991b1b' },
      { id: 'verification-compact', type: 'text', x: 115, y: 730, content: 'VRF-X1Y2-Z3A4-B5C6-D7E8', fontSize: 14, fontWeight: 'bold', color: '#dc2626' },
      
      // Footer
      { id: 'footer-line', type: 'line', x: 60, y: 880, width: 680, height: 1, backgroundColor: '#d1d5db' },
      { id: 'footer-text', type: 'text', x: 180, y: 910, content: 'This is an official computer-generated receipt - No signature required', fontSize: 10, color: '#9ca3af' },
      { id: 'website-footer', type: 'text', x: 310, y: 935, content: 'www.brightfuture.edu', fontSize: 10, fontWeight: 'bold', color: '#10b981' },
      
      // Bottom accent bar
      { id: 'bottom-bar', type: 'rectangle', x: 0, y: 990, width: 800, height: 10, backgroundColor: '#10b981' }
    ]
  }
];

export const TemplateLibrary: React.FC<TemplateLibraryProps> = ({
  onCreateNew,
  onOpenTemplate,
  schoolId,
  instructors = [],
  classes = [],
  selectedClassesForGradeSheet = [],
  currentUserName = '',
  currentUserId = '',
  templateSelectionMode = false,
  onTemplateSelected,
  onCancelTemplateSelection
}) => {
  const { user } = useAuth();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [recentTemplates, setRecentTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedTemplateForAssignment, setSelectedTemplateForAssignment] = useState<Template | null>(null);
  const [showGradeSheetSelector, setShowGradeSheetSelector] = useState(false);
  const [templateForStudentAssignment, setTemplateForStudentAssignment] = useState<Template | null>(null);

  const categories = [
    { id: 'all', name: 'All Templates', icon: '📁' },
    { id: 'master', name: 'Grade Sheets', icon: '📊' },
    { id: 'report', name: 'Reports', icon: '📄' },
    { id: 'receipt', name: 'Receipts', icon: '🧾' },
    { id: 'certificate', name: 'Certificates', icon: '🏆' },
    { id: 'custom', name: 'Custom', icon: '⚙️' },
  ];

  useEffect(() => {
    loadTemplates();
  }, [schoolId]);

  // Seed default receipt templates if none exist for this school
  const seedReceiptTemplatesIfEmpty = async () => {
    if (!schoolId) {
      console.log('⏭️ Skipping receipt template seeding: No schoolId');
      return;
    }
    if (!professionalReceiptTemplates?.length) {
      console.log('⏭️ Skipping receipt template seeding: No templates defined');
      return;
    }

    try {
      console.log('🌱 Checking if receipt templates need to be seeded for school:', schoolId);
      
      // Check if receipt templates already exist
      const templatesRef = collection(db, 'spreadsheetTemplates');
      const receiptQuery = query(
        templatesRef,
        where('schoolId', '==', schoolId),
        where('type', '==', 'receipt')
      );
      
      const existingReceipts = await getDocs(receiptQuery);
      
      // FORCE DELETE OLD TEMPLATES AND RECREATE WITH NEW DESIGNS
      if (!existingReceipts.empty) {
        console.log(`🗑️  Found ${existingReceipts.size} old receipt templates. Deleting them now...`);
        const deletePromises = existingReceipts.docs.map(doc => deleteDoc(doc.ref));
        await Promise.all(deletePromises);
        console.log('✅ All receipt templates deleted.');
        toast.success(`Deleted ${existingReceipts.size} receipt templates`);
        return; // Do not recreate
      }

      // If none exist, do nothing (purge mode)
      console.log('🧹 No receipt templates found. Purge mode active — not creating new templates.');
      return;
    } catch (e) {
      console.error('❌ Auto-seed error:', e);
      toast.error('Failed to purge receipt templates');
    }
  };

  const loadTemplates = async () => {
    try {
      setLoading(true);
      console.log('📥 Loading templates for school:', schoolId);
      
      // Load all templates
      const templatesRef = collection(db, 'spreadsheetTemplates');
      const templatesQuery = query(
        templatesRef,
        where('schoolId', '==', schoolId),
        orderBy('createdAt', 'desc')
      );
      
      const snapshot = await getDocs(templatesQuery);
      console.log(`📊 Found ${snapshot.size} total templates`);

      // Always check and seed receipt templates if they don't exist
      await seedReceiptTemplatesIfEmpty();
      
      // Reload after potential seeding
      const afterCheck = await getDocs(templatesQuery);
      console.log(`📊 After seed check: ${afterCheck.size} total templates`);

      const templatesList = afterCheck.docs.map(doc => {
        const data = doc.data() as any;
        return {
          id: doc.id,
          ...data,
          lastModified: data.lastModified?.toDate?.() || data.createdAt?.toDate?.() || new Date(),
          createdAt: data.createdAt?.toDate?.() || new Date(),
          visibility: data.visibility || 'blocked',
        };
      }) as Template[];
      
      console.log('📋 Template types:', templatesList.map(t => `${t.name} (${t.type})`).join(', '));
      
      setTemplates(templatesList);
      setRecentTemplates(templatesList.slice(0, 6));
    } catch (error) {
      console.error('❌ Error loading templates:', error);
      toast.error('Failed to load templates');
    } finally {
      setLoading(false);
    }
  };

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || template.type === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  const handleAssignTemplate = (template: Template) => {
    setSelectedTemplateForAssignment(template);
    setAssignModalOpen(true);
  };

  const handleAssignToStudentClasses = async (template: Template) => {
    if (selectedClassesForGradeSheet.length === 0) {
      toast.error('No classes selected for assignment');
      return;
    }

    try {
      await assignTemplateToClasses(
        schoolId,
        template.id,
        template.name,
        selectedClassesForGradeSheet.map(c => c.id),
        selectedClassesForGradeSheet,
        currentUserId,
        currentUserName
      );

      toast.success(`Template "${template.name}" assigned to ${selectedClassesForGradeSheet.length} class(es)`);
      loadTemplates();
    } catch (error) {
      console.error('Error assigning template to classes:', error);
      toast.error('Failed to assign template to classes');
    }
  };

  const handleStudentGradeSheetAssignment = (template: Template) => {
    setTemplateForStudentAssignment(template);
    setShowGradeSheetSelector(true);
  };

  const handleClassesSelected = async (selectedClasses: Array<{ id: string; name: string; gradeLevel?: number }>) => {
    if (!templateForStudentAssignment) return;

    try {
      await assignTemplateToClasses(
        schoolId,
        templateForStudentAssignment.id,
        templateForStudentAssignment.name,
        selectedClasses.map(c => c.id),
        selectedClasses,
        currentUserId,
        currentUserName
      );

      toast.success(`Template "${templateForStudentAssignment.name}" assigned to ${selectedClasses.length} class(es)`);
      setShowGradeSheetSelector(false);
      setTemplateForStudentAssignment(null);
      loadTemplates();
    } catch (error) {
      console.error('Error assigning template to student classes:', error);
      toast.error('Failed to assign template to student classes');
    }
  };

  const handleToggleVisibility = async (templateId: string, currentVisibility: 'visible' | 'blocked' | undefined) => {
    try {
      const newVisibility = currentVisibility === 'visible' ? 'blocked' : 'visible';
      const templateRef = doc(db, 'spreadsheetTemplates', templateId);
      
      console.log(`🔄 Toggling visibility for template ${templateId}: ${currentVisibility} → ${newVisibility}`);
      
      await updateDoc(templateRef, {
        visibility: newVisibility,
        updatedAt: new Date().toISOString(),
      });
      
      console.log(`✅ Template visibility updated successfully`);
      
      // Update local state immediately for UI responsiveness
      setTemplates(templates.map(t => 
        t.id === templateId ? { ...t, visibility: newVisibility } : t
      ));
      setRecentTemplates(recentTemplates.map(t => 
        t.id === templateId ? { ...t, visibility: newVisibility } : t
      ));
      
      toast.success(`Template ${newVisibility === 'visible' ? 'made visible to' : 'hidden from'} teachers`);
    } catch (error) {
      console.error('❌ Error toggling visibility:', error);
      toast.error('Failed to update template visibility');
    }
  };

  const handleSelectTemplateForAssignment = (template: Template) => {
    if (onTemplateSelected) {
      // Get template elements from Firebase
      const fullTemplate = templates.find(t => t.id === template.id);
      if (fullTemplate) {
        onTemplateSelected({
          id: fullTemplate.id,
          name: fullTemplate.name,
          elements: (fullTemplate as any).elements || []
        });
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm flex-shrink-0 z-40">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 py-4">
            {/* Top Row: Logo, Title & Actions */}
            <div className="flex items-center justify-between">
              {/* Logo & Title */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl shadow-lg flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-lg sm:text-xl font-bold text-slate-900 leading-tight">
                    {templateSelectionMode ? 'Select a Template' : 'Template Library'}
                  </h1>
                  <p className="text-xs text-slate-500 hidden sm:block">
                    {templateSelectionMode ? 'Choose a template for teacher assignment' : 'Master Grade Sheet Templates'}
                  </p>
                </div>
              </div>

              {/* Mobile Actions */}
              <div className="flex items-center gap-2 lg:hidden">
                {templateSelectionMode ? (
                  <button
                    onClick={onCancelTemplateSelection}
                    className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all shadow-md hover:shadow-lg text-sm font-medium"
                  >
                    Cancel
                  </button>
                ) : (
                  <>
                    {/* View Toggle - Mobile */}
                    <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
                      <button
                        onClick={() => setView('grid')}
                        className={`p-1.5 rounded transition-colors ${view === 'grid' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-600'}`}
                        title="Grid View"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => setView('list')}
                        className={`p-1.5 rounded transition-colors ${view === 'list' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-600'}`}
                        title="List View"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                      </button>
                    </div>

                    {/* New Template Button - Mobile Icon Only */}
                    <button
                      onClick={onCreateNew}
                      className="p-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg transition-all shadow-md hover:shadow-lg"
                      title="New Template"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Bottom Row: Search & Desktop Actions */}
            <div className="flex items-center gap-3 lg:gap-4 flex-1 lg:max-w-2xl">
              {/* Search */}
              <div className="relative flex-1">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search templates..."
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all"
                />
                <svg className="absolute left-3 top-3 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>

              {/* Desktop Actions */}
              <div className="hidden lg:flex items-center gap-3">
                {templateSelectionMode ? (
                  <button
                    onClick={onCancelTemplateSelection}
                    className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all shadow-md hover:shadow-lg font-semibold text-sm whitespace-nowrap"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    <span>Cancel Selection</span>
                  </button>
                ) : (
                  <>
                    {/* View Toggle */}
                    <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
                      <button
                        onClick={() => setView('grid')}
                        className={`p-2 rounded transition-colors ${view === 'grid' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-600 hover:text-slate-900'}`}
                        title="Grid View"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => setView('list')}
                        className={`p-2 rounded transition-colors ${view === 'list' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-600 hover:text-slate-900'}`}
                        title="List View"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                      </button>
                    </div>

                    {/* New Template Button - Desktop */}
                    <button
                      onClick={onCreateNew}
                      className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg transition-all shadow-md hover:shadow-lg font-semibold text-sm whitespace-nowrap"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      <span>New Template</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Selected Classes Banner */}
        {selectedClassesForGradeSheet.length > 0 && (
          <div className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-2 border-blue-300 dark:border-blue-700 rounded-xl p-6">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-blue-900 dark:text-blue-200 mb-2">
                  Student Grade Sheet Assignment Mode
                </h3>
                <p className="text-sm text-blue-800 dark:text-blue-300 mb-3">
                  You have selected {selectedClassesForGradeSheet.length} class(es). Click "Assign to Students" on any template below to assign it as the grade sheet for all students in these classes:
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedClassesForGradeSheet.map(cls => (
                    <span key={cls.id} className="inline-flex items-center gap-1 px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded-full">
                      {cls.name}
                      {cls.gradeLevel && ` (Grade ${cls.gradeLevel})`}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
        {/* Recent Templates Section */}
        {recentTemplates.length > 0 && !searchQuery && selectedCategory === 'all' && (
          <div className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-900">Recent</h2>
              <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                View All →
              </button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentTemplates.map(template => (
                <button
                  key={template.id}
                  onClick={() => onOpenTemplate(template.id)}
                  className="group bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-slate-200 hover:border-blue-300 text-left"
                >
                  {/* Thumbnail */}
                  <div className="aspect-[4/3] bg-gradient-to-br from-slate-100 to-slate-200 relative overflow-hidden">
                    {template.thumbnail ? (
                      <img src={template.thumbnail} alt={template.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <svg className="w-16 h-16 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                    )}
                    {/* Overlay on hover */}
                    <div className="absolute inset-0 bg-blue-600/0 group-hover:bg-blue-600/10 transition-colors duration-300" />
                  </div>

                  {/* Info */}
                  <div className="p-4">
                    <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors mb-1 truncate">
                      {template.name}
                    </h3>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{formatDate(template.lastModified)}</span>
                      <span>{template.elementsCount} elements</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Categories */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
                selectedCategory === category.id
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
              }`}
            >
              <span>{category.icon}</span>
              <span>{category.name}</span>
            </button>
          ))}
        </div>

        {/* Templates Grid/List */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <svg className="animate-spin w-12 h-12 text-blue-600 mx-auto mb-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="text-slate-600">Loading templates...</p>
            </div>
          </div>
        ) : filteredTemplates.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">No templates found</h3>
            <p className="text-slate-600 mb-6">
              {searchQuery ? 'Try adjusting your search' : 'Create your first template to get started'}
            </p>
            <button
              onClick={onCreateNew}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create New Template
            </button>
          </div>
        ) : view === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredTemplates.map(template => (
              <div
                key={template.id}
                className="group bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-slate-200 hover:border-blue-300"
              >
                {/* Thumbnail - Clickable */}
                <div 
                  onClick={() => onOpenTemplate(template.id)}
                  className="aspect-[4/3] bg-gradient-to-br from-slate-100 to-slate-200 relative overflow-hidden cursor-pointer"
                >
                  {template.thumbnail ? (
                    <img src={template.thumbnail} alt={template.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <svg className="w-12 h-12 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-blue-600/0 group-hover:bg-blue-600/10 transition-colors duration-300" />
                </div>

                {/* Info */}
                <div className="p-4">
                  <h3 onClick={() => onOpenTemplate(template.id)} className="font-semibold text-slate-900 hover:text-blue-600 transition-colors mb-1 truncate cursor-pointer">
                    {template.name}
                  </h3>
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
                    <span>{formatDate(template.lastModified)}</span>
                    <span>{template.elementsCount} elements</span>
                  </div>
                  
                  {/* Visibility Badge */}
                  <div className="mb-2">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${
                      template.visibility === 'visible'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {template.visibility === 'visible' ? '👁️ Visible' : '🚫 Blocked'}
                    </span>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex flex-col gap-2">
                    {templateSelectionMode ? (
                      <button
                        onClick={() => handleSelectTemplateForAssignment(template)}
                        className="w-full px-4 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-lg text-sm font-semibold transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Select Template
                      </button>
                    ) : (
                      <>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => onOpenTemplate(template.id)}
                            className="flex-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-medium transition-colors"
                          >
                            Edit
                          </button>
                          {selectedClassesForGradeSheet.length > 0 ? (
                            <button
                              onClick={() => handleAssignToStudentClasses(template)}
                              className="flex-1 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded text-xs font-medium transition-colors"
                            >
                              Assign to Students
                            </button>
                          ) : (
                            <button
                              onClick={() => handleAssignTemplate(template)}
                              className="flex-1 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded text-xs font-medium transition-colors"
                            >
                              Assign
                            </button>
                          )}
                        </div>
                        <button
                          onClick={() => handleStudentGradeSheetAssignment(template)}
                          className="w-full px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded text-xs font-medium transition-colors flex items-center justify-center gap-1"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          Student Grade Sheets
                        </button>
                        <button
                          onClick={() => handleToggleVisibility(template.id, template.visibility)}
                          className={`w-full px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                            template.visibility === 'visible'
                              ? 'bg-red-100 hover:bg-red-200 text-red-700'
                              : 'bg-green-100 hover:bg-green-200 text-green-700'
                          }`}
                        >
                          {template.visibility === 'visible' ? 'Block from Teachers' : 'Make Visible to Teachers'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* List View */
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Elements</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Last Modified</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Teacher Access</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredTemplates.map(template => (
                  <tr key={template.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-100 rounded flex items-center justify-center flex-shrink-0">
                          <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        <span className="font-medium text-slate-900">{template.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 capitalize">{template.type}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{template.elementsCount}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{formatDate(template.lastModified)}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${
                        template.visibility === 'visible'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {template.visibility === 'visible' ? '👁️ Visible' : '🚫 Blocked'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 flex-wrap">
                        <button
                          onClick={() => onOpenTemplate(template.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleAssignTemplate(template)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors text-sm font-medium"
                        >
                          Assign
                        </button>
                        <button
                          onClick={() => handleStudentGradeSheetAssignment(template)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors text-sm font-medium"
                          title="Assign to Student Classes"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          Students
                        </button>
                        <button
                          onClick={() => handleToggleVisibility(template.id, template.visibility)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg transition-colors text-sm font-medium ${
                            template.visibility === 'visible'
                              ? 'bg-red-100 hover:bg-red-200 text-red-700'
                              : 'bg-green-100 hover:bg-green-200 text-green-700'
                          }`}
                        >
                          {template.visibility === 'visible' ? '🚫 Block' : '👁️ Show'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        </div>
      </div>

      {/* Assignment Modal */}
      {selectedTemplateForAssignment && (
        <TemplateAssignmentModal
          isOpen={assignModalOpen}
          onClose={() => {
            setAssignModalOpen(false);
            setSelectedTemplateForAssignment(null);
          }}
          template={selectedTemplateForAssignment}
          instructors={instructors}
          classes={classes}
          schoolId={schoolId}
          onAssignmentComplete={() => {
            loadTemplates(); // Reload templates after assignment
          }}
        />
      )}

      {/* Grade Sheet Selector Modal */}
      <GradeSheetSelectorModal
        isOpen={showGradeSheetSelector}
        onClose={() => {
          setShowGradeSheetSelector(false);
          setTemplateForStudentAssignment(null);
        }}
        schoolId={schoolId}
        onSelectClasses={handleClassesSelected}
      />
    </div>
  );
};
