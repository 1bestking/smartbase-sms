import { Timestamp } from 'firebase/firestore';

// ============================================
// RECEIPT TEMPLATE TYPES
// ============================================

export interface ReceiptTemplateElement {
  id: string;
  type: 'text' | 'field' | 'image' | 'line' | 'qrcode' | 'barcode' | 'table' | 'signature';
  label?: string;
  
  // Position and size
  x: number; // X position in percentage or pixels
  y: number; // Y position
  width?: number;
  height?: number;
  
  // Styling
  fontSize?: number;
  fontWeight?: 'normal' | 'bold' | 'bolder';
  fontStyle?: 'normal' | 'italic';
  textAlign?: 'left' | 'center' | 'right';
  color?: string;
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  padding?: number;
  margin?: number;
  
  // Content
  content?: string; // Static text
  fieldName?: ReceiptFieldName; // Dynamic field reference
  imageUrl?: string;
  
  // Conditional rendering
  showIf?: {
    field: string;
    operator: '==' | '!=' | '>' | '<' | '>=' | '<=';
    value: any;
  };
  
  // Table-specific
  columns?: {
    header: string;
    field: string;
    width?: string;
    align?: 'left' | 'center' | 'right';
  }[];
  
  // Formatting
  format?: 'currency' | 'date' | 'datetime' | 'uppercase' | 'lowercase' | 'capitalize';
  prefix?: string;
  suffix?: string;
}

export type ReceiptFieldName =
  | 'receiptNumber'
  | 'studentName'
  | 'studentId'
  | 'grade'
  | 'amount'
  | 'amountInWords'
  | 'currency'
  | 'paymentMethod'
  | 'feeCategory'
  | 'feeName'
  | 'description'
  | 'issuedDate'
  | 'issuedTime'
  | 'issuedBy'
  | 'verificationCode'
  | 'qrCode'
  | 'schoolName'
  | 'schoolAddress'
  | 'schoolContact'
  | 'schoolEmail'
  | 'schoolLogo'
  | 'receiptDate'
  | 'academicYear'
  | 'term'
  | 'paymentReference'
  | 'totalPaid'
  | 'balance'
  | 'paymentStatus';

export interface ReceiptTemplate {
  id?: string;
  schoolId: string;
  templateName: string;
  description?: string;
  
  // Template settings
  isDefault: boolean;
  isActive: boolean;
  category?: 'tuition' | 'exam' | 'uniform' | 'transport' | 'library' | 'sports' | 'other' | 'all';
  
  // Page settings
  pageSize: 'A4' | 'A5' | 'Letter' | 'Custom';
  orientation: 'portrait' | 'landscape';
  customWidth?: number; // in mm
  customHeight?: number;
  
  // Margins
  marginTop: number;
  marginBottom: number;
  marginLeft: number;
  marginRight: number;
  
  // Header section
  headerElements: ReceiptTemplateElement[];
  showHeader: boolean;
  headerHeight?: number;
  
  // Body section
  bodyElements: ReceiptTemplateElement[];
  
  // Footer section
  footerElements: ReceiptTemplateElement[];
  showFooter: boolean;
  footerHeight?: number;
  
  // Watermark
  watermark?: {
    text: string;
    opacity: number;
    fontSize: number;
    rotation: number;
    color: string;
  };
  
  // Branding
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  fontFamily?: string;
  
  // Advanced features
  includeQRCode: boolean;
  includeBarcode: boolean;
  includeDigitalSignature: boolean;
  includeLogo: boolean;
  includeOfficialStamp: boolean;
  
  // Numbering
  numberingPrefix: string; // e.g., "REC-"
  numberingSuffix?: string;
  startingNumber: number;
  currentNumber: number;
  
  // Security
  securityFeatures?: {
    watermarkText?: string;
    securityPattern?: boolean;
    hologramText?: string;
  };
  
  // Metadata
  createdBy: string;
  createdByName: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  lastUsedAt?: Timestamp;
  usageCount: number;
  
  // Version control
  version: number;
  isArchived: boolean;
  archivedAt?: Timestamp;
  
  // Preview
  previewImageUrl?: string;
}

// ============================================
// RECEIPT DATA TYPES (for populating templates)
// ============================================

export interface ReceiptData {
  // Basic info
  receiptNumber: string;
  receiptId: string;
  
  // Student info
  studentId: string;
  studentName: string;
  studentNumber?: string;
  grade?: number;
  className?: string;
  guardianName?: string;
  guardianPhone?: string;
  
  // Payment info
  amount: number;
  amountInWords: string;
  currency: string;
  paymentMethod: string;
  paymentReference?: string;
  feeCategory: string;
  feeName: string;
  description?: string;
  
  // Fee breakdown (for detailed receipts)
  feeBreakdown?: {
    item: string;
    quantity?: number;
    unitPrice?: number;
    amount: number;
  }[];
  
  // Payment tracking
  totalFee?: number;
  amountPaid: number;
  previousBalance?: number;
  currentBalance?: number;
  totalPaid?: number;
  outstanding?: number;
  paymentStatus: 'full' | 'partial' | 'overpaid';
  
  // Dates
  paymentDate: Date;
  dueDate?: Date;
  issuedDate: Date;
  academicYear?: string;
  term?: string;
  
  // Issuer info
  issuedBy: string;
  issuedByName: string;
  issuedByTitle?: string;
  
  // Verification
  verificationCode: string;
  digitalSignature: string;
  qrCodeData: string;
  
  // School info
  schoolId: string;
  schoolName: string;
  schoolAddress?: string;
  schoolContact?: string;
  schoolEmail?: string;
  schoolLogo?: string;
  schoolMotto?: string;
  schoolWebsite?: string;
  
  // Additional metadata
  notes?: string;
  receiptType?: 'original' | 'duplicate' | 'copy';
  voidStatus?: 'valid' | 'voided';
  voidReason?: string;
}

// ============================================
// RECEIPT GENERATION REQUEST
// ============================================

export interface GenerateReceiptRequest {
  templateId: string;
  receiptData: ReceiptData;
  format: 'pdf' | 'html' | 'png';
  sendEmail?: boolean;
  emailTo?: string[];
  downloadImmediately?: boolean;
}

export interface GenerateReceiptResponse {
  success: boolean;
  receiptId: string;
  receiptNumber: string;
  receiptUrl?: string;
  pdfUrl?: string;
  htmlContent?: string;
  error?: string;
}
