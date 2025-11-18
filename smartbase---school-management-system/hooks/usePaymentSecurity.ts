import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  AuditLogger,
  detectDuplicatePayment,
  checkPaymentLimits,
  isPaymentLocked,
  ReceiptNumberGenerator,
  generateReceiptQRCode,
} from '../utils/paymentSecurity';
import {
  AuditLogEntry,
  AuditAction,
  DuplicatePaymentWarning,
  PaymentApproval,
  PaymentReceipt,
  OperatorSession,
  OperatorLimits,
} from '../types/paymentSecurity';
import { PaymentRecord, User } from '../types';

// Hook for managing audit logs
export function useAuditLog() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);

  const logAction = useCallback(
    (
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
    ) => {
      const entry = AuditLogger.log(action, entityType, entityId, performedBy, details, metadata);
      setLogs(prev => [entry, ...prev]);
      return entry;
    },
    []
  );

  const getLogs = useCallback(
    (filters?: {
      action?: AuditAction;
      entityType?: string;
      entityId?: string;
      userId?: string;
      startDate?: string;
      endDate?: string;
    }) => {
      const filtered = AuditLogger.getLogs(filters);
      setLogs(filtered);
      return filtered;
    },
    []
  );

  const refreshLogs = useCallback(() => {
    const allLogs = AuditLogger.getLogs();
    setLogs(allLogs);
  }, []);

  useEffect(() => {
    refreshLogs();
  }, [refreshLogs]);

  return { logs, logAction, getLogs, refreshLogs };
}

// Hook for duplicate payment detection
export function useDuplicateDetection(existingPayments: PaymentRecord[]) {
  const [lastCheck, setLastCheck] = useState<DuplicatePaymentWarning | null>(null);

  const checkForDuplicate = useCallback(
    (newPayment: {
      studentId: string;
      amount: number;
      method: string;
      timestamp: string;
    }) => {
      const result = detectDuplicatePayment(newPayment, existingPayments);
      setLastCheck(result);
      return result;
    },
    [existingPayments]
  );

  const clearCheck = useCallback(() => {
    setLastCheck(null);
  }, []);

  return { lastCheck, checkForDuplicate, clearCheck };
}

// Hook for payment approvals
export function usePaymentApprovals() {
  const [approvals, setApprovals] = useState<PaymentApproval[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState<PaymentApproval[]>([]);

  useEffect(() => {
    loadApprovals();
  }, []);

  const loadApprovals = useCallback(() => {
    try {
      const stored = localStorage.getItem('payment_approvals');
      if (stored) {
        const allApprovals: PaymentApproval[] = JSON.parse(stored);
        setApprovals(allApprovals);
        setPendingApprovals(allApprovals.filter(a => a.status === 'pending'));
      }
    } catch (error) {
      console.error('Failed to load approvals:', error);
    }
  }, []);

  const requestApproval = useCallback(
    (
      paymentId: string,
      amount: number,
      reason: string,
      requestedBy: User,
      metadata?: any
    ): PaymentApproval => {
      const approval: PaymentApproval = {
        id: `approval-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        paymentId,
        amount,
        requestedBy: {
          userId: requestedBy.id,
          userName: requestedBy.name,
          userRole: requestedBy.role,
        },
        requestedAt: new Date().toISOString(),
        status: 'pending',
        reason,
        metadata,
      };

      const updated = [...approvals, approval];
      setApprovals(updated);
      setPendingApprovals(updated.filter(a => a.status === 'pending'));

      try {
        localStorage.setItem('payment_approvals', JSON.stringify(updated));
      } catch (error) {
        console.error('Failed to save approval:', error);
      }

      return approval;
    },
    [approvals]
  );

  const processApproval = useCallback(
    (approvalId: string, status: 'approved' | 'rejected', approvedBy: User, comment?: string) => {
      const updated = approvals.map(approval =>
        approval.id === approvalId
          ? {
              ...approval,
              status,
              approvedBy: {
                userId: approvedBy.id,
                userName: approvedBy.name,
                userRole: approvedBy.role,
              },
              approvedAt: new Date().toISOString(),
              approverComment: comment,
            }
          : approval
      );

      setApprovals(updated);
      setPendingApprovals(updated.filter(a => a.status === 'pending'));

      try {
        localStorage.setItem('payment_approvals', JSON.stringify(updated));
      } catch (error) {
        console.error('Failed to update approval:', error);
      }

      return updated.find(a => a.id === approvalId);
    },
    [approvals]
  );

  return {
    approvals,
    pendingApprovals,
    requestApproval,
    processApproval,
    loadApprovals,
  };
}

// Hook for receipt generation
export function useReceiptGeneration() {
  const [receipts, setReceipts] = useState<PaymentReceipt[]>([]);

  useEffect(() => {
    loadReceipts();
  }, []);

  const loadReceipts = useCallback(() => {
    try {
      const stored = localStorage.getItem('payment_receipts');
      if (stored) {
        setReceipts(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load receipts:', error);
    }
  }, []);

  const generateReceipt = useCallback(
    (payment: PaymentRecord, issuedBy: User, additionalNotes?: string): PaymentReceipt => {
      const receiptNumber = ReceiptNumberGenerator.generate();
      
      const receipt: PaymentReceipt = {
        id: `receipt-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        receiptNumber,
        paymentId: payment.id,
        studentId: payment.studentId,
        amount: payment.amount,
        method: payment.method,
        timestamp: payment.time,
        issuedBy: {
          userId: issuedBy.id,
          userName: issuedBy.name,
          userRole: issuedBy.role,
        },
        issuedAt: new Date().toISOString(),
        qrCode: '', // Will be set below
        additionalNotes,
      };

      receipt.qrCode = generateReceiptQRCode(receipt);

      const updated = [...receipts, receipt];
      setReceipts(updated);

      try {
        localStorage.setItem('payment_receipts', JSON.stringify(updated));
      } catch (error) {
        console.error('Failed to save receipt:', error);
      }

      return receipt;
    },
    [receipts]
  );

  const getReceiptByPaymentId = useCallback(
    (paymentId: string): PaymentReceipt | undefined => {
      return receipts.find(r => r.paymentId === paymentId);
    },
    [receipts]
  );

  const getReceiptByNumber = useCallback(
    (receiptNumber: string): PaymentReceipt | undefined => {
      return receipts.find(r => r.receiptNumber === receiptNumber);
    },
    [receipts]
  );

  return {
    receipts,
    generateReceipt,
    getReceiptByPaymentId,
    getReceiptByNumber,
    loadReceipts,
  };
}

// Hook for operator session management
export function useOperatorSession(operatorId: string) {
  const [session, setSession] = useState<OperatorSession | null>(null);

  useEffect(() => {
    loadSession();
  }, [operatorId]);

  const loadSession = useCallback(() => {
    try {
      const stored = localStorage.getItem(`operator_session_${operatorId}`);
      if (stored) {
        setSession(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load session:', error);
    }
  }, [operatorId]);

  const startSession = useCallback(
    (operator: User, startingCashBalance?: number) => {
      const newSession: OperatorSession = {
        id: `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        operatorId: operator.id,
        operatorName: operator.name,
        startTime: new Date().toISOString(),
        startingCashBalance: startingCashBalance || 0,
        currentCashBalance: startingCashBalance || 0,
        paymentsProcessed: 0,
        totalAmountProcessed: 0,
      };

      setSession(newSession);

      try {
        localStorage.setItem(`operator_session_${operatorId}`, JSON.stringify(newSession));
      } catch (error) {
        console.error('Failed to save session:', error);
      }

      return newSession;
    },
    [operatorId]
  );

  const endSession = useCallback(
    (endingCashBalance: number, notes?: string) => {
      if (!session) return null;

      const endedSession: OperatorSession = {
        ...session,
        endTime: new Date().toISOString(),
        endingCashBalance,
        cashDiscrepancy: endingCashBalance - session.currentCashBalance,
        notes,
      };

      setSession(endedSession);

      try {
        localStorage.setItem(`operator_session_${operatorId}`, JSON.stringify(endedSession));
      } catch (error) {
        console.error('Failed to save session:', error);
      }

      return endedSession;
    },
    [session, operatorId]
  );

  const updateSession = useCallback(
    (payment: PaymentRecord) => {
      if (!session) return;

      const updatedSession: OperatorSession = {
        ...session,
        paymentsProcessed: session.paymentsProcessed + 1,
        totalAmountProcessed: session.totalAmountProcessed + payment.amount,
        currentCashBalance:
          payment.method === 'cash'
            ? session.currentCashBalance + payment.amount
            : session.currentCashBalance,
      };

      setSession(updatedSession);

      try {
        localStorage.setItem(`operator_session_${operatorId}`, JSON.stringify(updatedSession));
      } catch (error) {
        console.error('Failed to update session:', error);
      }
    },
    [session, operatorId]
  );

  return { session, startSession, endSession, updateSession, loadSession };
}

// Hook for payment limits and validation
export function usePaymentLimits(operatorId: string, limits: OperatorLimits) {
  const [paymentsToday, setPaymentsToday] = useState<PaymentRecord[]>([]);

  useEffect(() => {
    loadPaymentsToday();
  }, [operatorId]);

  const loadPaymentsToday = useCallback(() => {
    try {
      const stored = localStorage.getItem('payments');
      if (stored) {
        const allPayments: PaymentRecord[] = JSON.parse(stored);
        const today = new Date().toISOString().split('T')[0];
        const todayPayments = allPayments.filter(p => {
          const paymentDate = new Date(p.time).toISOString().split('T')[0];
          return paymentDate === today && p.operatorId === operatorId;
        });
        setPaymentsToday(todayPayments);
      }
    } catch (error) {
      console.error('Failed to load payments:', error);
    }
  }, [operatorId]);

  const validatePayment = useCallback(
    (amount: number) => {
      return checkPaymentLimits(amount, operatorId, paymentsToday, limits);
    },
    [operatorId, paymentsToday, limits]
  );

  const canEditPayment = useCallback((paymentTimestamp: string) => {
    return !isPaymentLocked(paymentTimestamp);
  }, []);

  const dailyStats = useMemo(() => {
    const totalAmount = paymentsToday.reduce((sum, p) => sum + p.amount, 0);
    const remainingLimit = limits.dailyLimit - totalAmount;
    const percentUsed = (totalAmount / limits.dailyLimit) * 100;

    return {
      totalAmount,
      remainingLimit,
      percentUsed,
      paymentCount: paymentsToday.length,
    };
  }, [paymentsToday, limits]);

  return {
    paymentsToday,
    validatePayment,
    canEditPayment,
    dailyStats,
    loadPaymentsToday,
  };
}
