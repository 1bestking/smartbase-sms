import { collection, addDoc, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '../config/firebase';

/**
 * Template element structure for Designer
 */
interface TemplateElement {
  id: string;
  type: 'text' | 'heading' | 'image' | 'divider' | 'table' | 'shape';
  content?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  styles?: {
    fontSize?: string;
    fontWeight?: string;
    fontFamily?: string;
    color?: string;
    textAlign?: string;
    backgroundColor?: string;
    border?: string;
    borderRadius?: string;
    padding?: string;
    lineHeight?: string;
  };
  locked?: boolean;
  layer?: number;
}

/**
 * Default Receipt Template 1: Classic Professional
 * Clean, traditional layout with all essential information
 */
const TEMPLATE_CLASSIC_PROFESSIONAL = {
  name: 'Classic Professional Receipt',
  description: 'Clean and traditional receipt layout with organized sections',
  category: 'receipt',
  tags: ['receipt', 'payment', 'professional', 'classic'],
  isPublic: true,
  isPremade: true,
  elements: [
    // School Name Header
    {
      id: 'header_school',
      type: 'heading',
      content: '{{schoolName}}',
      x: 50,
      y: 30,
      width: 700,
      height: 50,
      styles: {
        fontSize: '32px',
        fontWeight: 'bold',
        fontFamily: 'Arial',
        color: '#1e40af',
        textAlign: 'center'
      }
    },
    // School Address
    {
      id: 'header_address',
      type: 'text',
      content: '{{schoolAddress}}',
      x: 50,
      y: 85,
      width: 700,
      height: 30,
      styles: {
        fontSize: '14px',
        fontFamily: 'Arial',
        color: '#6b7280',
        textAlign: 'center'
      }
    },
    // School Contact
    {
      id: 'header_contact',
      type: 'text',
      content: 'Tel: {{schoolPhone}} | Email: {{schoolEmail}}',
      x: 50,
      y: 115,
      width: 700,
      height: 30,
      styles: {
        fontSize: '12px',
        fontFamily: 'Arial',
        color: '#6b7280',
        textAlign: 'center'
      }
    },
    // Divider
    {
      id: 'divider_1',
      type: 'divider',
      x: 50,
      y: 155,
      width: 700,
      height: 2,
      styles: {
        backgroundColor: '#e5e7eb'
      }
    },
    // Receipt Title
    {
      id: 'title',
      type: 'heading',
      content: 'OFFICIAL RECEIPT',
      x: 50,
      y: 175,
      width: 700,
      height: 40,
      styles: {
        fontSize: '24px',
        fontWeight: 'bold',
        fontFamily: 'Arial',
        color: '#1f2937',
        textAlign: 'center'
      }
    },
    // Receipt Number
    {
      id: 'receipt_number',
      type: 'text',
      content: 'Receipt No: {{receiptNumber}}',
      x: 50,
      y: 230,
      width: 350,
      height: 25,
      styles: {
        fontSize: '14px',
        fontWeight: 'bold',
        fontFamily: 'Arial',
        color: '#1f2937'
      }
    },
    // Receipt Date
    {
      id: 'receipt_date',
      type: 'text',
      content: 'Date: {{receiptDate}}',
      x: 450,
      y: 230,
      width: 300,
      height: 25,
      styles: {
        fontSize: '14px',
        fontFamily: 'Arial',
        color: '#1f2937',
        textAlign: 'right'
      }
    },
    // Receipt Time
    {
      id: 'receipt_time',
      type: 'text',
      content: 'Time: {{receiptTime}}',
      x: 450,
      y: 255,
      width: 300,
      height: 25,
      styles: {
        fontSize: '14px',
        fontFamily: 'Arial',
        color: '#1f2937',
        textAlign: 'right'
      }
    },
    // Student Section Header
    {
      id: 'student_header',
      type: 'text',
      content: 'STUDENT INFORMATION',
      x: 50,
      y: 300,
      width: 700,
      height: 30,
      styles: {
        fontSize: '16px',
        fontWeight: 'bold',
        fontFamily: 'Arial',
        color: '#ffffff',
        backgroundColor: '#1e40af',
        padding: '8px 12px',
        borderRadius: '4px'
      }
    },
    // Student Details
    {
      id: 'student_name',
      type: 'text',
      content: 'Name: {{studentName}}',
      x: 70,
      y: 345,
      width: 660,
      height: 25,
      styles: {
        fontSize: '14px',
        fontFamily: 'Arial',
        color: '#1f2937'
      }
    },
    {
      id: 'student_id',
      type: 'text',
      content: 'Student ID: {{studentId}}',
      x: 70,
      y: 370,
      width: 330,
      height: 25,
      styles: {
        fontSize: '14px',
        fontFamily: 'Arial',
        color: '#1f2937'
      }
    },
    {
      id: 'student_class',
      type: 'text',
      content: 'Class: {{class}}',
      x: 420,
      y: 370,
      width: 310,
      height: 25,
      styles: {
        fontSize: '14px',
        fontFamily: 'Arial',
        color: '#1f2937'
      }
    },
    {
      id: 'student_grade',
      type: 'text',
      content: 'Grade: {{grade}}',
      x: 70,
      y: 395,
      width: 330,
      height: 25,
      styles: {
        fontSize: '14px',
        fontFamily: 'Arial',
        color: '#1f2937'
      }
    },
    // Payment Section Header
    {
      id: 'payment_header',
      type: 'text',
      content: 'PAYMENT DETAILS',
      x: 50,
      y: 440,
      width: 700,
      height: 30,
      styles: {
        fontSize: '16px',
        fontWeight: 'bold',
        fontFamily: 'Arial',
        color: '#ffffff',
        backgroundColor: '#059669',
        padding: '8px 12px',
        borderRadius: '4px'
      }
    },
    // Payment Details
    {
      id: 'fee_name',
      type: 'text',
      content: 'Fee Description: {{feeName}}',
      x: 70,
      y: 485,
      width: 660,
      height: 25,
      styles: {
        fontSize: '14px',
        fontFamily: 'Arial',
        color: '#1f2937'
      }
    },
    {
      id: 'fee_category',
      type: 'text',
      content: 'Category: {{feeCategory}}',
      x: 70,
      y: 510,
      width: 330,
      height: 25,
      styles: {
        fontSize: '14px',
        fontFamily: 'Arial',
        color: '#1f2937'
      }
    },
    {
      id: 'payment_type',
      type: 'text',
      content: 'Type: {{paymentType}}',
      x: 420,
      y: 510,
      width: 310,
      height: 25,
      styles: {
        fontSize: '14px',
        fontFamily: 'Arial',
        color: '#1f2937'
      }
    },
    {
      id: 'amount',
      type: 'text',
      content: 'Amount Paid: {{amount}}',
      x: 70,
      y: 535,
      width: 660,
      height: 30,
      styles: {
        fontSize: '18px',
        fontWeight: 'bold',
        fontFamily: 'Arial',
        color: '#059669'
      }
    },
    {
      id: 'payment_method',
      type: 'text',
      content: 'Payment Method: {{paymentMethod}}',
      x: 70,
      y: 570,
      width: 330,
      height: 25,
      styles: {
        fontSize: '14px',
        fontFamily: 'Arial',
        color: '#1f2937'
      }
    },
    {
      id: 'payment_reference',
      type: 'text',
      content: 'Reference: {{paymentReference}}',
      x: 420,
      y: 570,
      width: 310,
      height: 25,
      styles: {
        fontSize: '14px',
        fontFamily: 'Arial',
        color: '#1f2937'
      }
    },
    // Parent Section
    {
      id: 'parent_header',
      type: 'text',
      content: 'PARENT/GUARDIAN',
      x: 50,
      y: 615,
      width: 700,
      height: 30,
      styles: {
        fontSize: '16px',
        fontWeight: 'bold',
        fontFamily: 'Arial',
        color: '#ffffff',
        backgroundColor: '#7c3aed',
        padding: '8px 12px',
        borderRadius: '4px'
      }
    },
    {
      id: 'parent_name',
      type: 'text',
      content: 'Name: {{parentName}}',
      x: 70,
      y: 660,
      width: 660,
      height: 25,
      styles: {
        fontSize: '14px',
        fontFamily: 'Arial',
        color: '#1f2937'
      }
    },
    {
      id: 'parent_phone',
      type: 'text',
      content: 'Phone: {{parentPhone}}',
      x: 70,
      y: 685,
      width: 330,
      height: 25,
      styles: {
        fontSize: '14px',
        fontFamily: 'Arial',
        color: '#1f2937'
      }
    },
    {
      id: 'parent_email',
      type: 'text',
      content: 'Email: {{parentEmail}}',
      x: 420,
      y: 685,
      width: 310,
      height: 25,
      styles: {
        fontSize: '14px',
        fontFamily: 'Arial',
        color: '#1f2937'
      }
    },
    // Divider
    {
      id: 'divider_2',
      type: 'divider',
      x: 50,
      y: 730,
      width: 700,
      height: 2,
      styles: {
        backgroundColor: '#e5e7eb'
      }
    },
    // Footer
    {
      id: 'academic_year',
      type: 'text',
      content: 'Academic Year: {{academicYear}} | Term: {{term}}',
      x: 50,
      y: 750,
      width: 700,
      height: 25,
      styles: {
        fontSize: '12px',
        fontFamily: 'Arial',
        color: '#6b7280',
        textAlign: 'center'
      }
    },
    {
      id: 'issued_by',
      type: 'text',
      content: 'Processed by: {{issuedBy}}',
      x: 50,
      y: 775,
      width: 700,
      height: 25,
      styles: {
        fontSize: '12px',
        fontFamily: 'Arial',
        color: '#6b7280',
        textAlign: 'center'
      }
    },
    {
      id: 'verification',
      type: 'text',
      content: 'Verification Code: {{verificationCode}}',
      x: 50,
      y: 800,
      width: 700,
      height: 25,
      styles: {
        fontSize: '12px',
        fontFamily: 'Arial',
        color: '#6b7280',
        textAlign: 'center'
      }
    },
    {
      id: 'thank_you',
      type: 'text',
      content: 'Thank you for your payment!',
      x: 50,
      y: 840,
      width: 700,
      height: 30,
      styles: {
        fontSize: '14px',
        fontWeight: 'bold',
        fontFamily: 'Arial',
        color: '#1e40af',
        textAlign: 'center'
      }
    }
  ]
};

/**
 * Default Receipt Template 2: Modern Minimalist
 * Clean, modern design with emphasis on key information
 */
const TEMPLATE_MODERN_MINIMALIST = {
  name: 'Modern Minimalist Receipt',
  description: 'Sleek and contemporary design with focus on essential details',
  category: 'receipt',
  tags: ['receipt', 'payment', 'modern', 'minimalist'],
  isPublic: true,
  isPremade: true,
  elements: [
    // Header Background
    {
      id: 'header_bg',
      type: 'shape',
      x: 0,
      y: 0,
      width: 800,
      height: 180,
      styles: {
        backgroundColor: '#0f172a'
      }
    },
    // School Name
    {
      id: 'school_name',
      type: 'heading',
      content: '{{schoolName}}',
      x: 50,
      y: 40,
      width: 700,
      height: 50,
      styles: {
        fontSize: '36px',
        fontWeight: 'bold',
        fontFamily: 'Helvetica',
        color: '#ffffff',
        textAlign: 'center'
      }
    },
    {
      id: 'receipt_label',
      type: 'text',
      content: 'PAYMENT RECEIPT',
      x: 50,
      y: 100,
      width: 700,
      height: 40,
      styles: {
        fontSize: '18px',
        fontFamily: 'Helvetica',
        color: '#94a3b8',
        textAlign: 'center',
        letterSpacing: '2px'
      }
    },
    {
      id: 'receipt_number_label',
      type: 'text',
      content: '{{receiptNumber}}',
      x: 50,
      y: 135,
      width: 700,
      height: 30,
      styles: {
        fontSize: '16px',
        fontWeight: 'bold',
        fontFamily: 'Helvetica',
        color: '#10b981',
        textAlign: 'center'
      }
    },
    // Date & Time
    {
      id: 'datetime',
      type: 'text',
      content: '{{receiptDate}} at {{receiptTime}}',
      x: 50,
      y: 200,
      width: 700,
      height: 30,
      styles: {
        fontSize: '14px',
        fontFamily: 'Helvetica',
        color: '#64748b',
        textAlign: 'center'
      }
    },
    // Amount Box
    {
      id: 'amount_box',
      type: 'shape',
      x: 200,
      y: 250,
      width: 400,
      height: 100,
      styles: {
        backgroundColor: '#f0fdf4',
        border: '2px solid #10b981',
        borderRadius: '12px'
      }
    },
    {
      id: 'amount_label',
      type: 'text',
      content: 'AMOUNT PAID',
      x: 220,
      y: 270,
      width: 360,
      height: 25,
      styles: {
        fontSize: '12px',
        fontFamily: 'Helvetica',
        color: '#059669',
        textAlign: 'center',
        letterSpacing: '1px'
      }
    },
    {
      id: 'amount_value',
      type: 'heading',
      content: '{{amount}}',
      x: 220,
      y: 300,
      width: 360,
      height: 40,
      styles: {
        fontSize: '32px',
        fontWeight: 'bold',
        fontFamily: 'Helvetica',
        color: '#059669',
        textAlign: 'center'
      }
    },
    // Student Info Grid
    {
      id: 'student_label',
      type: 'text',
      content: 'Student',
      x: 80,
      y: 380,
      width: 150,
      height: 25,
      styles: {
        fontSize: '12px',
        fontWeight: 'bold',
        fontFamily: 'Helvetica',
        color: '#64748b',
        textTransform: 'uppercase'
      }
    },
    {
      id: 'student_name_value',
      type: 'text',
      content: '{{studentName}}',
      x: 80,
      y: 405,
      width: 300,
      height: 25,
      styles: {
        fontSize: '16px',
        fontFamily: 'Helvetica',
        color: '#0f172a'
      }
    },
    {
      id: 'student_id_value',
      type: 'text',
      content: 'ID: {{studentId}}',
      x: 80,
      y: 430,
      width: 300,
      height: 20,
      styles: {
        fontSize: '13px',
        fontFamily: 'Helvetica',
        color: '#64748b'
      }
    },
    {
      id: 'student_class_value',
      type: 'text',
      content: '{{class}}, Grade {{grade}}',
      x: 80,
      y: 450,
      width: 300,
      height: 20,
      styles: {
        fontSize: '13px',
        fontFamily: 'Helvetica',
        color: '#64748b'
      }
    },
    // Payment Info Grid
    {
      id: 'payment_label',
      type: 'text',
      content: 'Payment',
      x: 420,
      y: 380,
      width: 300,
      height: 25,
      styles: {
        fontSize: '12px',
        fontWeight: 'bold',
        fontFamily: 'Helvetica',
        color: '#64748b',
        textTransform: 'uppercase'
      }
    },
    {
      id: 'fee_name_value',
      type: 'text',
      content: '{{feeName}}',
      x: 420,
      y: 405,
      width: 300,
      height: 25,
      styles: {
        fontSize: '16px',
        fontFamily: 'Helvetica',
        color: '#0f172a'
      }
    },
    {
      id: 'payment_method_value',
      type: 'text',
      content: 'Method: {{paymentMethod}}',
      x: 420,
      y: 430,
      width: 300,
      height: 20,
      styles: {
        fontSize: '13px',
        fontFamily: 'Helvetica',
        color: '#64748b'
      }
    },
    {
      id: 'payment_ref_value',
      type: 'text',
      content: 'Ref: {{paymentReference}}',
      x: 420,
      y: 450,
      width: 300,
      height: 20,
      styles: {
        fontSize: '13px',
        fontFamily: 'Helvetica',
        color: '#64748b'
      }
    },
    // Divider
    {
      id: 'divider',
      type: 'divider',
      x: 80,
      y: 490,
      width: 640,
      height: 1,
      styles: {
        backgroundColor: '#e2e8f0'
      }
    },
    // Parent Info
    {
      id: 'parent_label',
      type: 'text',
      content: 'Parent/Guardian',
      x: 80,
      y: 510,
      width: 640,
      height: 25,
      styles: {
        fontSize: '12px',
        fontWeight: 'bold',
        fontFamily: 'Helvetica',
        color: '#64748b',
        textTransform: 'uppercase'
      }
    },
    {
      id: 'parent_info',
      type: 'text',
      content: '{{parentName}} | {{parentPhone}}',
      x: 80,
      y: 535,
      width: 640,
      height: 20,
      styles: {
        fontSize: '13px',
        fontFamily: 'Helvetica',
        color: '#0f172a'
      }
    },
    // Footer
    {
      id: 'footer_bg',
      type: 'shape',
      x: 0,
      y: 600,
      width: 800,
      height: 120,
      styles: {
        backgroundColor: '#f8fafc'
      }
    },
    {
      id: 'verification_code',
      type: 'text',
      content: 'Verification: {{verificationCode}}',
      x: 50,
      y: 630,
      width: 700,
      height: 25,
      styles: {
        fontSize: '11px',
        fontFamily: 'Courier New',
        color: '#64748b',
        textAlign: 'center'
      }
    },
    {
      id: 'footer_text',
      type: 'text',
      content: 'This is an official computer-generated receipt',
      x: 50,
      y: 655,
      width: 700,
      height: 25,
      styles: {
        fontSize: '11px',
        fontFamily: 'Helvetica',
        color: '#94a3b8',
        textAlign: 'center'
      }
    }
  ]
};

/**
 * Default Receipt Template 3: Compact Business
 * Space-efficient design for quick printing
 */
const TEMPLATE_COMPACT_BUSINESS = {
  name: 'Compact Business Receipt',
  description: 'Space-efficient layout perfect for quick printing and filing',
  category: 'receipt',
  tags: ['receipt', 'payment', 'compact', 'business'],
  isPublic: true,
  isPremade: true,
  elements: [
    // Top Bar
    {
      id: 'top_bar',
      type: 'shape',
      x: 0,
      y: 0,
      width: 800,
      height: 8,
      styles: {
        backgroundColor: '#dc2626'
      }
    },
    // School Info Compact
    {
      id: 'school_info',
      type: 'text',
      content: '{{schoolName}} | {{schoolPhone}}',
      x: 50,
      y: 30,
      width: 700,
      height: 25,
      styles: {
        fontSize: '14px',
        fontWeight: 'bold',
        fontFamily: 'Arial',
        color: '#1f2937',
        textAlign: 'center'
      }
    },
    // Receipt Label
    {
      id: 'receipt_title',
      type: 'heading',
      content: 'RECEIPT',
      x: 50,
      y: 60,
      width: 350,
      height: 35,
      styles: {
        fontSize: '28px',
        fontWeight: 'bold',
        fontFamily: 'Arial',
        color: '#dc2626'
      }
    },
    {
      id: 'receipt_no',
      type: 'text',
      content: '{{receiptNumber}}',
      x: 420,
      y: 65,
      width: 330,
      height: 30,
      styles: {
        fontSize: '20px',
        fontWeight: 'bold',
        fontFamily: 'Arial',
        color: '#1f2937',
        textAlign: 'right'
      }
    },
    {
      id: 'receipt_datetime',
      type: 'text',
      content: '{{receiptDate}} {{receiptTime}}',
      x: 420,
      y: 95,
      width: 330,
      height: 20,
      styles: {
        fontSize: '12px',
        fontFamily: 'Arial',
        color: '#6b7280',
        textAlign: 'right'
      }
    },
    // Student & Payment in two columns
    {
      id: 'student_section',
      type: 'shape',
      x: 50,
      y: 135,
      width: 330,
      height: 180,
      styles: {
        backgroundColor: '#f9fafb',
        border: '1px solid #e5e7eb',
        borderRadius: '6px',
        padding: '12px'
      }
    },
    {
      id: 'student_header_compact',
      type: 'text',
      content: 'STUDENT',
      x: 65,
      y: 145,
      width: 300,
      height: 20,
      styles: {
        fontSize: '11px',
        fontWeight: 'bold',
        fontFamily: 'Arial',
        color: '#6b7280',
        letterSpacing: '0.5px'
      }
    },
    {
      id: 'student_name_compact',
      type: 'text',
      content: '{{studentName}}',
      x: 65,
      y: 170,
      width: 300,
      height: 22,
      styles: {
        fontSize: '15px',
        fontWeight: 'bold',
        fontFamily: 'Arial',
        color: '#1f2937'
      }
    },
    {
      id: 'student_details_compact',
      type: 'text',
      content: 'ID: {{studentId}}',
      x: 65,
      y: 195,
      width: 300,
      height: 18,
      styles: {
        fontSize: '12px',
        fontFamily: 'Arial',
        color: '#4b5563'
      }
    },
    {
      id: 'student_class_compact',
      type: 'text',
      content: '{{class}}, Grade {{grade}}',
      x: 65,
      y: 213,
      width: 300,
      height: 18,
      styles: {
        fontSize: '12px',
        fontFamily: 'Arial',
        color: '#4b5563'
      }
    },
    {
      id: 'parent_compact',
      type: 'text',
      content: 'Parent: {{parentName}}',
      x: 65,
      y: 240,
      width: 300,
      height: 18,
      styles: {
        fontSize: '11px',
        fontFamily: 'Arial',
        color: '#6b7280'
      }
    },
    {
      id: 'parent_phone_compact',
      type: 'text',
      content: '{{parentPhone}}',
      x: 65,
      y: 258,
      width: 300,
      height: 18,
      styles: {
        fontSize: '11px',
        fontFamily: 'Arial',
        color: '#6b7280'
      }
    },
    // Payment Section
    {
      id: 'payment_section',
      type: 'shape',
      x: 420,
      y: 135,
      width: 330,
      height: 180,
      styles: {
        backgroundColor: '#fef2f2',
        border: '2px solid #dc2626',
        borderRadius: '6px',
        padding: '12px'
      }
    },
    {
      id: 'payment_header_compact',
      type: 'text',
      content: 'PAYMENT',
      x: 435,
      y: 145,
      width: 300,
      height: 20,
      styles: {
        fontSize: '11px',
        fontWeight: 'bold',
        fontFamily: 'Arial',
        color: '#991b1b',
        letterSpacing: '0.5px'
      }
    },
    {
      id: 'amount_compact',
      type: 'heading',
      content: '{{amount}}',
      x: 435,
      y: 170,
      width: 300,
      height: 35,
      styles: {
        fontSize: '24px',
        fontWeight: 'bold',
        fontFamily: 'Arial',
        color: '#dc2626'
      }
    },
    {
      id: 'fee_compact',
      type: 'text',
      content: '{{feeName}}',
      x: 435,
      y: 210,
      width: 300,
      height: 20,
      styles: {
        fontSize: '13px',
        fontWeight: 'bold',
        fontFamily: 'Arial',
        color: '#1f2937'
      }
    },
    {
      id: 'method_compact',
      type: 'text',
      content: 'Method: {{paymentMethod}}',
      x: 435,
      y: 233,
      width: 300,
      height: 18,
      styles: {
        fontSize: '12px',
        fontFamily: 'Arial',
        color: '#4b5563'
      }
    },
    {
      id: 'type_compact',
      type: 'text',
      content: '{{paymentType}}',
      x: 435,
      y: 251,
      width: 300,
      height: 18,
      styles: {
        fontSize: '11px',
        fontFamily: 'Arial',
        color: '#6b7280'
      }
    },
    {
      id: 'reference_compact',
      type: 'text',
      content: 'Ref: {{paymentReference}}',
      x: 435,
      y: 273,
      width: 300,
      height: 18,
      styles: {
        fontSize: '10px',
        fontFamily: 'Courier New',
        color: '#9ca3af'
      }
    },
    // Footer Compact
    {
      id: 'footer_line',
      type: 'divider',
      x: 50,
      y: 335,
      width: 700,
      height: 1,
      styles: {
        backgroundColor: '#e5e7eb'
      }
    },
    {
      id: 'footer_left',
      type: 'text',
      content: '{{academicYear}} | {{term}}',
      x: 50,
      y: 350,
      width: 350,
      height: 20,
      styles: {
        fontSize: '10px',
        fontFamily: 'Arial',
        color: '#9ca3af'
      }
    },
    {
      id: 'footer_right',
      type: 'text',
      content: 'By: {{issuedBy}}',
      x: 420,
      y: 350,
      width: 330,
      height: 20,
      styles: {
        fontSize: '10px',
        fontFamily: 'Arial',
        color: '#9ca3af',
        textAlign: 'right'
      }
    },
    {
      id: 'verification_compact',
      type: 'text',
      content: 'Code: {{verificationCode}}',
      x: 50,
      y: 370,
      width: 700,
      height: 20,
      styles: {
        fontSize: '9px',
        fontFamily: 'Courier New',
        color: '#d1d5db',
        textAlign: 'center'
      }
    },
    {
      id: 'thank_you_compact',
      type: 'text',
      content: 'Thank you for your payment',
      x: 50,
      y: 395,
      width: 700,
      height: 20,
      styles: {
        fontSize: '11px',
        fontWeight: 'bold',
        fontFamily: 'Arial',
        color: '#dc2626',
        textAlign: 'center'
      }
    }
  ]
};

/**
 * Creates default receipt templates in the database
 * 
 * @param schoolId - The school ID to create templates for
 * @param userId - The admin user ID creating the templates
 */
export async function createDefaultReceiptTemplates(
  schoolId: string,
  userId: string,
  userName: string
): Promise<void> {
  try {
    const templatesRef = collection(db, 'schools', schoolId, 'templates');
    
    // Check if templates already exist
    const existingQuery = query(
      templatesRef,
      where('isPremade', '==', true),
      where('category', '==', 'receipt')
    );
    const existingSnap = await getDocs(existingQuery);
    
    if (existingSnap.size >= 3) {
      console.log('Default receipt templates already exist');
      return;
    }
    
    const timestamp = Timestamp.now();
    const templates = [
      TEMPLATE_CLASSIC_PROFESSIONAL,
      TEMPLATE_MODERN_MINIMALIST,
      TEMPLATE_COMPACT_BUSINESS
    ];
    
    for (const template of templates) {
      const templateData = {
        ...template,
        schoolId,
        createdBy: userId,
        createdByName: userName,
        createdAt: timestamp,
        updatedAt: timestamp,
        isActive: true,
        usageCount: 0
      };
      
      await addDoc(templatesRef, templateData);
      console.log(`Created template: ${template.name}`);
    }
    
    console.log('Successfully created all default receipt templates');
  } catch (error) {
    console.error('Error creating default receipt templates:', error);
    throw error;
  }
}

/**
 * Export template definitions for reference
 */
export const DEFAULT_TEMPLATES = {
  CLASSIC_PROFESSIONAL: TEMPLATE_CLASSIC_PROFESSIONAL,
  MODERN_MINIMALIST: TEMPLATE_MODERN_MINIMALIST,
  COMPACT_BUSINESS: TEMPLATE_COMPACT_BUSINESS
};
