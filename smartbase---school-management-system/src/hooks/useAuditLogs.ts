import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc,
  Timestamp,
  orderBy,
  limit 
} from 'firebase/firestore';
import { db } from '../config/firebase';

interface AuditLog {
  id: string;
  action: string;
  performedBy: string;
  performedByName: string;
  performedByRole: string;
  targetUserId?: string;
  targetUserEmail?: string;
  schoolId: string;
  resourceType?: 'user' | 'grade' | 'assignment' | 'attendance' | 'payment' | 'announcement';
  resourceId?: string;
  details?: any;
  ipAddress?: string;
  userAgent?: string;
  timestamp: any;
}

interface UseAuditLogsOptions {
  schoolId: string;
  performedBy?: string;
  action?: string;
  resourceType?: string;
  maxItems?: number;
  realtime?: boolean;
}

export const useAuditLogs = (options: UseAuditLogsOptions) => {
  const { schoolId, performedBy, action, resourceType, maxItems = 100, realtime = true } = options;
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!realtime) {
      setLoading(false);
      return;
    }

    const logsRef = collection(db, 'auditLogs');
    let q = query(
      logsRef,
      where('schoolId', '==', schoolId),
      orderBy('timestamp', 'desc'),
      limit(maxItems)
    );

    if (performedBy) {
      q = query(q, where('performedBy', '==', performedBy));
    }

    if (action) {
      q = query(q, where('action', '==', action));
    }

    if (resourceType) {
      q = query(q, where('resourceType', '==', resourceType));
    }

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const logsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as AuditLog[];

        setLogs(logsData);
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching audit logs:', err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [schoolId, performedBy, action, resourceType, maxItems, realtime]);

  const createLog = async (
    logData: Omit<AuditLog, 'id' | 'timestamp'>
  ): Promise<void> => {
    try {
      const logsRef = collection(db, 'auditLogs');
      await addDoc(logsRef, {
        ...logData,
        timestamp: Timestamp.now(),
      });
    } catch (err: any) {
      console.error('Error creating audit log:', err);
      // Don't throw - audit logs should not break the main flow
    }
  };

  const logUserAction = async (
    action: string,
    performedBy: string,
    performedByName: string,
    performedByRole: string,
    targetUserId?: string,
    details?: any
  ) => {
    await createLog({
      action,
      performedBy,
      performedByName,
      performedByRole,
      targetUserId,
      schoolId,
      resourceType: 'user',
      details,
    });
  };

  const logGradeAction = async (
    action: string,
    performedBy: string,
    performedByName: string,
    performedByRole: string,
    gradeId: string,
    details?: any
  ) => {
    await createLog({
      action,
      performedBy,
      performedByName,
      performedByRole,
      schoolId,
      resourceType: 'grade',
      resourceId: gradeId,
      details,
    });
  };

  const logPaymentAction = async (
    action: string,
    performedBy: string,
    performedByName: string,
    performedByRole: string,
    paymentId: string,
    details?: any
  ) => {
    await createLog({
      action,
      performedBy,
      performedByName,
      performedByRole,
      schoolId,
      resourceType: 'payment',
      resourceId: paymentId,
      details,
    });
  };

  const getLogsByUser = (userId: string) => {
    return logs.filter((log) => log.performedBy === userId);
  };

  const getLogsByAction = (actionType: string) => {
    return logs.filter((log) => log.action === actionType);
  };

  const getRecentActivity = (count: number = 10) => {
    return logs.slice(0, count);
  };

  return {
    logs,
    loading,
    error,
    createLog,
    logUserAction,
    logGradeAction,
    logPaymentAction,
    getLogsByUser,
    getLogsByAction,
    getRecentActivity,
  };
};

export default useAuditLogs;
