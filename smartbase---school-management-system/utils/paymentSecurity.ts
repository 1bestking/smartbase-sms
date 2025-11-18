import { 
  AuditLogEntry, 
  AuditAction, 
  DuplicatePaymentWarning,
  PaymentApproval,
  PaymentReceipt,
  SecurePaymentRecord
} from '../types/paymentSecurity';
import { PaymentRecord, User } from '../types';

// Audit Trail Functions
export class AuditLogger {
  private static logs: AuditLogEntry[] = [];

  static log(
    action: AuditAction,
    entityType: 'payment' | 'refund' | 'session' | 'approval',
    entityId: string,
    performedBy: User,
    details: {
      description: string;
      oldValue?: any;
      newValue?: any;
      reason?: string;
    },
    metadata?: any
  ): AuditLogEntry {
    const entry: AuditLogEntry = {
      id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      action,
      entityType,
      entityId,
      performedBy: {
        userId: performedBy.id,
        userName: performedBy.name,
        userRole: performedBy.role,
      },
      details: {
        ...details,
        ipAddress: this.getClientIP(),
        userAgent: navigator.userAgent,
      },
      metadata,
    };

    this.logs.push(entry);
    this.persistLog(entry);
    return entry;
  }

  static getLogs(filters?: {
    action?: AuditAction;
    entityType?: string;
    entityId?: string;
    userId?: string;
    startDate?: string;
    endDate?: string;
  }): AuditLogEntry[] {
    let filtered = [...this.logs];

    if (filters) {
      if (filters.action) {
        filtered = filtered.filter(log => log.action === filters.action);
      }
      if (filters.entityType) {
        filtered = filtered.filter(log => log.entityType === filters.entityType);
      }
      if (filters.entityId) {
        filtered = filtered.filter(log => log.entityId === filters.entityId);
      }
      if (filters.userId) {
        filtered = filtered.filter(log => log.performedBy.userId === filters.userId);
      }
      if (filters.startDate) {
        filtered = filtered.filter(log => log.timestamp >= filters.startDate!);
      }
      if (filters.endDate) {
        filtered = filtered.filter(log => log.timestamp <= filters.endDate!);
      }
    }

    return filtered.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  private static persistLog(entry: AuditLogEntry): void {
    // In production, send to backend
    // For now, store in localStorage
    try {
      const existing = localStorage.getItem('audit_logs');
      const logs = existing ? JSON.parse(existing) : [];
      logs.push(entry);
      // Keep last 10000 logs in localStorage
      const recentLogs = logs.slice(-10000);
      localStorage.setItem('audit_logs', JSON.stringify(recentLogs));
    } catch (error) {
      console.error('Failed to persist audit log:', error);
    }
  }

  private static getClientIP(): string {
    // In production, get from backend
    return 'N/A';
  }

  static loadLogs(): void {
    try {
      const stored = localStorage.getItem('audit_logs');
      if (stored) {
        this.logs = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load audit logs:', error);
    }
  }
}

// Duplicate Payment Detection
export function detectDuplicatePayment(
  newPayment: {
    studentId: string;
    amount: number;
    method: string;
    timestamp: string;
  },
  existingPayments: PaymentRecord[]
): DuplicatePaymentWarning {
  const DUPLICATE_TIME_WINDOW_MINUTES = 60; // 1 hour
  const AMOUNT_TOLERANCE = 0.01; // $0.01

  const newPaymentTime = new Date(newPayment.timestamp);
  
  const matchingPayments = existingPayments
    .filter(payment => {
      const paymentTime = new Date(payment.time);
      const timeDiffMinutes = Math.abs(
        (newPaymentTime.getTime() - paymentTime.getTime()) / (1000 * 60)
      );

      const isSameStudent = payment.studentId === newPayment.studentId;
      const isSameAmount = Math.abs(payment.amount - newPayment.amount) <= AMOUNT_TOLERANCE;
      const isWithinTimeWindow = timeDiffMinutes <= DUPLICATE_TIME_WINDOW_MINUTES;

      return isSameStudent && isSameAmount && isWithinTimeWindow;
    })
    .map(payment => {
      const paymentTime = new Date(payment.time);
      const timeDiffMinutes = Math.abs(
        (newPaymentTime.getTime() - paymentTime.getTime()) / (1000 * 60)
      );

      return {
        paymentId: payment.id,
        studentId: payment.studentId,
        amount: payment.amount,
        method: payment.method,
        timestamp: payment.time,
        timeDifferenceMinutes: Math.round(timeDiffMinutes),
      };
    });

  if (matchingPayments.length === 0) {
    return {
      isDuplicate: false,
      confidence: 'low',
      matchingPayments: [],
      message: 'No duplicate payments detected.',
    };
  }

  // Determine confidence level
  const hasExactMatch = matchingPayments.some(
    p => p.method === newPayment.method && p.timeDifferenceMinutes < 5
  );

  const confidence: 'high' | 'medium' | 'low' = hasExactMatch
    ? 'high'
    : matchingPayments[0].timeDifferenceMinutes < 15
    ? 'medium'
    : 'low';

  return {
    isDuplicate: true,
    confidence,
    matchingPayments,
    message: `WARNING: Found ${matchingPayments.length} similar payment(s) for this student within the last hour. This may be a duplicate.`,
  };
}

// Receipt Number Generation
export class ReceiptNumberGenerator {
  private static counter: number = 0;
  private static prefix: string = 'RCP';
  private static year: string = new Date().getFullYear().toString();

  static generate(): string {
    this.counter++;
    const paddedCounter = this.counter.toString().padStart(6, '0');
    return `${this.prefix}-${this.year}-${paddedCounter}`;
  }

  static setPrefix(prefix: string): void {
    this.prefix = prefix;
  }

  static initializeCounter(startNumber: number): void {
    this.counter = startNumber;
  }

  static getCurrentCounter(): number {
    return this.counter;
  }
}

// QR Code Generation (simple)
export function generateReceiptQRCode(receipt: PaymentReceipt): string {
  // In production, use a proper QR code library
  const verificationData = {
    receiptNumber: receipt.receiptNumber,
    paymentId: receipt.paymentId,
    amount: receipt.amount,
    timestamp: receipt.timestamp,
  };
  
  // This is a placeholder - in production, generate actual QR code
  return btoa(JSON.stringify(verificationData));
}

// Payment Limits Checker
export function checkPaymentLimits(
  amount: number,
  operatorId: string,
  existingPaymentsToday: PaymentRecord[],
  limits: {
    maxSingleTransaction: number;
    dailyLimit: number;
    requireApprovalAbove: number;
  }
): {
  allowed: boolean;
  requiresApproval: boolean;
  reason?: string;
} {
  // Check single transaction limit
  if (amount > limits.maxSingleTransaction) {
    return {
      allowed: false,
      requiresApproval: false,
      reason: `Amount exceeds maximum single transaction limit of $${limits.maxSingleTransaction.toFixed(2)}`,
    };
  }

  // Check if approval required
  if (amount > limits.requireApprovalAbove) {
    return {
      allowed: true,
      requiresApproval: true,
      reason: `Payment exceeds $${limits.requireApprovalAbove.toFixed(2)} and requires supervisor approval`,
    };
  }

  // Check daily limit
  const todayTotal = existingPaymentsToday.reduce((sum, p) => sum + p.amount, 0);
  if (todayTotal + amount > limits.dailyLimit) {
    return {
      allowed: false,
      requiresApproval: false,
      reason: `This payment would exceed your daily limit of $${limits.dailyLimit.toFixed(2)}. Current total: $${todayTotal.toFixed(2)}`,
    };
  }

  return {
    allowed: true,
    requiresApproval: false,
  };
}

// Payment Lock Check (24 hour rule)
export function isPaymentLocked(paymentTimestamp: string): boolean {
  const paymentTime = new Date(paymentTimestamp);
  const now = new Date();
  const hoursSincePayment = (now.getTime() - paymentTime.getTime()) / (1000 * 60 * 60);
  
  return hoursSincePayment >= 24;
}

// Initialize on import
AuditLogger.loadLogs();
ReceiptNumberGenerator.initializeCounter(1000); // Start from 1000
