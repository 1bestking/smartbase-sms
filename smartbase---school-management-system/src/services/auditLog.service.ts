import { collection, addDoc, query, where, orderBy, getDocs, limit, Timestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { User } from '../types';

export type AuditAction = 
  | 'create_user' 
  | 'update_user' 
  | 'delete_user' 
  | 'view_payment' 
  | 'generate_report'
  | 'manage_attendance'
  | 'upload_document'
  | 'download_document'
  | 'bulk_import_users'
  | 'login'
  | 'logout';

export type TargetType = 'student' | 'teacher' | 'parent' | 'staff' | 'payment' | 'report' | 'document' | 'system';

export interface AuditLogEntry {
  id?: string;
  operatorId: string;
  operatorLoginId?: string;
  operatorName: string;
  operatorRole: string;
  action: AuditAction;
  targetType: TargetType;
  targetId: string;
  targetName: string;
  timestamp: any;
  schoolId: string;
  metadata?: {
    ipAddress?: string;
    userAgent?: string;
    changes?: any;
    result?: 'success' | 'failure';
    errorMessage?: string;
    [key: string]: any;
  };
}

class AuditLogService {
  private collectionName = 'auditLogs';

  /**
   * Create a new audit log entry
   */
  async logActivity(
    user: User,
    action: AuditAction,
    targetType: TargetType,
    targetId: string,
    targetName: string,
    metadata?: AuditLogEntry['metadata']
  ): Promise<void> {
    try {
      const logEntry: Omit<AuditLogEntry, 'id'> = {
        operatorId: user.id || user.email,
        operatorLoginId: user.loginId,
        operatorName: `${user.firstName} ${user.lastName}`,
        operatorRole: user.role,
        action,
        targetType,
        targetId,
        targetName,
        timestamp: Timestamp.now(),
        schoolId: user.schoolId || '',
        metadata: {
          ...metadata,
          result: metadata?.result || 'success',
        },
      };

      await addDoc(collection(db, this.collectionName), logEntry);
    } catch (error) {
      console.error('Error creating audit log:', error);
      // Don't throw error to prevent breaking the main operation
    }
  }

  /**
   * Log user creation
   */
  async logUserCreation(
    operator: User,
    createdUser: { role: string; id: string; firstName: string; lastName: string }
  ): Promise<void> {
    await this.logActivity(
      operator,
      'create_user',
      createdUser.role as TargetType,
      createdUser.id,
      `${createdUser.firstName} ${createdUser.lastName}`,
      { role: createdUser.role }
    );
  }

  /**
   * Log user update
   */
  async logUserUpdate(
    operator: User,
    updatedUser: { role: string; id: string; firstName: string; lastName: string },
    changes?: any
  ): Promise<void> {
    await this.logActivity(
      operator,
      'update_user',
      updatedUser.role as TargetType,
      updatedUser.id,
      `${updatedUser.firstName} ${updatedUser.lastName}`,
      { changes }
    );
  }

  /**
   * Log user deletion
   */
  async logUserDeletion(
    operator: User,
    deletedUser: { role: string; id: string; firstName: string; lastName: string }
  ): Promise<void> {
    await this.logActivity(
      operator,
      'delete_user',
      deletedUser.role as TargetType,
      deletedUser.id,
      `${deletedUser.firstName} ${deletedUser.lastName}`
    );
  }

  /**
   * Log report generation
   */
  async logReportGeneration(
    operator: User,
    reportType: string,
    reportId: string
  ): Promise<void> {
    await this.logActivity(
      operator,
      'generate_report',
      'report',
      reportId,
      reportType,
      { reportType }
    );
  }

  /**
   * Log payment view
   */
  async logPaymentView(
    operator: User,
    paymentId: string,
    studentName: string
  ): Promise<void> {
    await this.logActivity(
      operator,
      'view_payment',
      'payment',
      paymentId,
      studentName
    );
  }

  /**
   * Log document upload
   */
  async logDocumentUpload(
    operator: User,
    documentName: string,
    documentId: string
  ): Promise<void> {
    await this.logActivity(
      operator,
      'upload_document',
      'document',
      documentId,
      documentName
    );
  }

  /**
   * Log bulk user import
   */
  async logBulkImport(
    operator: User,
    count: number,
    importId: string
  ): Promise<void> {
    await this.logActivity(
      operator,
      'bulk_import_users',
      'system',
      importId,
      `Bulk Import (${count} users)`,
      { userCount: count }
    );
  }

  /**
   * Get audit logs for a specific operator
   */
  async getOperatorLogs(
    operatorId: string,
    limitCount: number = 50
  ): Promise<AuditLogEntry[]> {
    try {
      const q = query(
        collection(db, this.collectionName),
        where('operatorId', '==', operatorId),
        orderBy('timestamp', 'desc'),
        limit(limitCount)
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as AuditLogEntry[];
    } catch (error) {
      console.error('Error fetching operator logs:', error);
      return [];
    }
  }

  /**
   * Get audit logs for a school
   */
  async getSchoolLogs(
    schoolId: string,
    limitCount: number = 100
  ): Promise<AuditLogEntry[]> {
    try {
      const q = query(
        collection(db, this.collectionName),
        where('schoolId', '==', schoolId),
        orderBy('timestamp', 'desc'),
        limit(limitCount)
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as AuditLogEntry[];
    } catch (error) {
      console.error('Error fetching school logs:', error);
      return [];
    }
  }

  /**
   * Get audit logs for a specific target
   */
  async getTargetLogs(
    targetId: string,
    limitCount: number = 20
  ): Promise<AuditLogEntry[]> {
    try {
      const q = query(
        collection(db, this.collectionName),
        where('targetId', '==', targetId),
        orderBy('timestamp', 'desc'),
        limit(limitCount)
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as AuditLogEntry[];
    } catch (error) {
      console.error('Error fetching target logs:', error);
      return [];
    }
  }
}

export const auditLogService = new AuditLogService();
export default auditLogService;
