import { db } from '../config/firebase';
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  setDoc,
  serverTimestamp,
  Timestamp,
  increment
} from 'firebase/firestore';
import { subscriptionTiers } from '../models/School';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

export class RealtimeSuperAdminService {
  
  // ============ SCHOOL MANAGEMENT ============
  
  async createSchool(data: any, superAdminId: string): Promise<any> {
    try {
      const schoolId = uuidv4();
      const tier = data.subscriptionTier || 'free';
      const tierConfig = subscriptionTiers.find(t => t.name === tier)!;
      
      // Hash admin password
      const hashedPassword = await bcrypt.hash(data.adminPassword || 'DefaultPassword123!', 10);
      
      const schoolData = {
        id: schoolId,
        name: data.name,
        address: data.address,
        city: data.city,
        state: data.state,
        country: data.country,
        postalCode: data.postalCode,
        contactEmail: data.contactEmail,
        contactPhone: data.contactPhone,
        adminEmail: data.adminEmail,
        adminName: data.adminName,
        adminPhone: data.adminPhone,
        adminPassword: hashedPassword,
        subscriptionTier: tier,
        maxStudents: tierConfig.maxStudents,
        maxTeachers: tierConfig.maxTeachers,
        maxParents: tierConfig.maxStudents * 2,
        maxOperators: 5,
        storageQuotaGB: tierConfig.storageQuotaGB,
        trialStartDate: new Date().toISOString(),
        trialEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        billingStatus: 'trial',
        status: 'active',
        activatedAt: new Date().toISOString(),
        enabledFeatures: tierConfig.features,
        disabledFeatures: [],
        currentStudents: 0,
        currentTeachers: 0,
        currentParents: 0,
        currentOperators: 0,
        storageUsedGB: 0,
        apiRateLimit: tierConfig.apiRateLimit,
        webhooksEnabled: false,
        isPublic: true,
        logo: data.logo || '',
        description: data.description || 'Excellence in Education',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      
      // Create school document
      await setDoc(doc(db, 'schools', schoolId), schoolData);
      
      // Create default landing page
      await setDoc(doc(db, 'school_landing_pages', schoolId), {
        schoolId,
        schoolName: data.name,
        logo: data.logo || '',
        coverImage: '',
        primaryColor: '#6366f1',
        secondaryColor: '#8b5cf6',
        loginPageSlideshow: [
          {
            type: 'image',
            url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&h=800&fit=crop',
            caption: 'Welcome to Excellence',
            duration: 5
          }
        ],
        loginPageTitle: `Welcome to ${data.name}`,
        loginPageSubtitle: 'Excellence in Education',
        welcomeMessage: 'Login to access your academic portal',
        description: data.description || '',
        address: `${data.city}, ${data.state}`,
        phone: data.contactPhone,
        email: data.contactEmail,
        socialLinks: {},
        stats: {
          totalStudents: 0,
          totalTeachers: 0,
          establishedYear: new Date().getFullYear(),
          achievements: 0
        },
        isActive: true,
        isPublic: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      // Log audit
      await this.logAudit({
        superAdminId,
        action: 'school_created',
        targetSchoolId: schoolId,
        targetSchoolName: data.name,
        description: `Created school: ${data.name}`,
        status: 'success'
      });
      
      return { ...schoolData, id: schoolId };
    } catch (error) {
      console.error('Error creating school:', error);
      throw error;
    }
  }
  
  async getAllSchools(): Promise<any[]> {
    try {
      const schoolsRef = collection(db, 'schools');
      const snapshot = await getDocs(schoolsRef);
      
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error fetching schools:', error);
      throw error;
    }
  }
  
  async getSchool(schoolId: string): Promise<any> {
    try {
      const schoolDoc = await getDoc(doc(db, 'schools', schoolId));
      
      if (!schoolDoc.exists()) {
        throw new Error('School not found');
      }
      
      return {
        id: schoolDoc.id,
        ...schoolDoc.data()
      };
    } catch (error) {
      console.error('Error fetching school:', error);
      throw error;
    }
  }
  
  async updateSchool(schoolId: string, updates: any, superAdminId: string): Promise<void> {
    try {
      const schoolRef = doc(db, 'schools', schoolId);
      
      await updateDoc(schoolRef, {
        ...updates,
        updatedAt: serverTimestamp()
      });
      
      await this.logAudit({
        superAdminId,
        action: 'school_updated',
        targetSchoolId: schoolId,
        description: `Updated school settings`,
        changes: Object.keys(updates).map(field => ({ field, newValue: updates[field] })),
        status: 'success'
      });
    } catch (error) {
      console.error('Error updating school:', error);
      throw error;
    }
  }
  
  async suspendSchool(schoolId: string, reason: string, superAdminId: string): Promise<void> {
    try {
      await updateDoc(doc(db, 'schools', schoolId), {
        status: 'suspended',
        suspendedAt: new Date().toISOString(),
        suspensionReason: reason,
        updatedAt: serverTimestamp()
      });
      
      await this.logAudit({
        superAdminId,
        action: 'school_suspended',
        targetSchoolId: schoolId,
        description: `Suspended school. Reason: ${reason}`,
        status: 'success'
      });
    } catch (error) {
      console.error('Error suspending school:', error);
      throw error;
    }
  }
  
  async activateSchool(schoolId: string, superAdminId: string): Promise<void> {
    try {
      await updateDoc(doc(db, 'schools', schoolId), {
        status: 'active',
        suspendedAt: null,
        suspensionReason: null,
        updatedAt: serverTimestamp()
      });
      
      await this.logAudit({
        superAdminId,
        action: 'school_activated',
        targetSchoolId: schoolId,
        description: `Activated school`,
        status: 'success'
      });
    } catch (error) {
      console.error('Error activating school:', error);
      throw error;
    }
  }
  
  async deleteSchool(schoolId: string, superAdminId: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'schools', schoolId));
      await deleteDoc(doc(db, 'school_landing_pages', schoolId));
      
      await this.logAudit({
        superAdminId,
        action: 'school_deleted',
        targetSchoolId: schoolId,
        description: `Deleted school`,
        status: 'success'
      });
    } catch (error) {
      console.error('Error deleting school:', error);
      throw error;
    }
  }
  
  async changeSubscription(schoolId: string, newTier: string, superAdminId: string): Promise<void> {
    try {
      const tierConfig = subscriptionTiers.find(t => t.name === newTier)!;
      
      await updateDoc(doc(db, 'schools', schoolId), {
        subscriptionTier: newTier,
        maxStudents: tierConfig.maxStudents,
        maxTeachers: tierConfig.maxTeachers,
        storageQuotaGB: tierConfig.storageQuotaGB,
        apiRateLimit: tierConfig.apiRateLimit,
        enabledFeatures: tierConfig.features,
        updatedAt: serverTimestamp()
      });
      
      await this.logAudit({
        superAdminId,
        action: 'subscription_changed',
        targetSchoolId: schoolId,
        description: `Changed subscription to ${newTier}`,
        status: 'success'
      });
    } catch (error) {
      console.error('Error changing subscription:', error);
      throw error;
    }
  }
  
  // ============ DISTRICT MANAGEMENT ============
  
  async createDistrict(name: string, description: string, schoolIds: string[], superAdminId: string): Promise<any> {
    try {
      const districtId = uuidv4();
      const districtData = {
        id: districtId,
        name,
        description,
        schoolIds,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      
      await setDoc(doc(db, 'districts', districtId), districtData);
      
      // Update schools with district info
      for (const schoolId of schoolIds) {
        await updateDoc(doc(db, 'schools', schoolId), {
          districtId,
          districtName: name
        });
      }
      
      return districtData;
    } catch (error) {
      console.error('Error creating district:', error);
      throw error;
    }
  }
  
  async getDistricts(): Promise<any[]> {
    try {
      const snapshot = await getDocs(collection(db, 'districts'));
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Error fetching districts:', error);
      throw error;
    }
  }
  
  // ============ PLATFORM STATISTICS ============
  
  async getPlatformStats(): Promise<any> {
    try {
      const schoolsSnapshot = await getDocs(
        query(collection(db, 'schools'), where('status', '==', 'active'))
      );
      
      const schools = schoolsSnapshot.docs.map(doc => doc.data());
      
      return {
        totalSchools: schools.length,
        activeSchools: schools.filter((s: any) => s.status === 'active').length,
        totalUsers: schools.reduce((sum: number, s: any) => 
          sum + (s.currentStudents || 0) + (s.currentTeachers || 0) + (s.currentParents || 0), 0),
        totalStudents: schools.reduce((sum: number, s: any) => sum + (s.currentStudents || 0), 0),
        totalTeachers: schools.reduce((sum: number, s: any) => sum + (s.currentTeachers || 0), 0),
        totalStorageGB: schools.reduce((sum: number, s: any) => sum + (s.storageUsedGB || 0), 0),
        byTier: {
          free: schools.filter((s: any) => s.subscriptionTier === 'free').length,
          basic: schools.filter((s: any) => s.subscriptionTier === 'basic').length,
          premium: schools.filter((s: any) => s.subscriptionTier === 'premium').length,
          enterprise: schools.filter((s: any) => s.subscriptionTier === 'enterprise').length
        }
      };
    } catch (error) {
      console.error('Error fetching platform stats:', error);
      throw error;
    }
  }
  
  // ============ EMERGENCY ACCESS ============
  
  async requestEmergencyAccess(schoolId: string, justification: string, ticketNumber: string, superAdminId: string): Promise<any> {
    try {
      const requestId = uuidv4();
      const request = {
        id: requestId,
        superAdminId,
        schoolId,
        justification,
        ticketNumber,
        requestedAt: new Date().toISOString(),
        status: 'pending_2fa',
        dataAccessLog: []
      };
      
      await setDoc(doc(db, 'emergency_access', requestId), request);
      return request;
    } catch (error) {
      console.error('Error requesting emergency access:', error);
      throw error;
    }
  }
  
  async approveEmergencyAccess(requestId: string, twoFactorVerified: boolean, superAdminId: string): Promise<void> {
    try {
      if (!twoFactorVerified) {
        throw new Error('Two-factor authentication required');
      }
      
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
      
      await updateDoc(doc(db, 'emergency_access', requestId), {
        status: 'active',
        approvedAt: new Date().toISOString(),
        expiresAt: expiresAt.toISOString(),
        schoolAdminNotifiedAt: new Date().toISOString()
      });
      
      const requestDoc = await getDoc(doc(db, 'emergency_access', requestId));
      const request = requestDoc.data();
      
      await this.logAudit({
        superAdminId,
        action: 'emergency_access_granted',
        targetSchoolId: request?.schoolId,
        description: `Emergency access granted. Justification: ${request?.justification}`,
        emergencyAccess: {
          justification: request?.justification,
          ticketNumber: request?.ticketNumber,
          schoolAdminNotified: true,
          accessDuration: 60
        },
        twoFactorVerified,
        status: 'success'
      });
    } catch (error) {
      console.error('Error approving emergency access:', error);
      throw error;
    }
  }
  
  // ============ AUDIT LOGGING ============
  
  private async logAudit(params: {
    superAdminId: string;
    action: string;
    targetSchoolId?: string;
    targetSchoolName?: string;
    description: string;
    changes?: any[];
    emergencyAccess?: any;
    twoFactorVerified?: boolean;
    status: 'success' | 'failed';
  }): Promise<void> {
    try {
      const auditLog = {
        id: uuidv4(),
        superAdminId: params.superAdminId,
        superAdminEmail: 'superadmin@smartbase.com', // Would come from auth context
        superAdminName: 'Super Admin', // Would come from auth context
        action: params.action,
        actionCategory: this.getActionCategory(params.action),
        targetSchoolId: params.targetSchoolId,
        targetSchoolName: params.targetSchoolName,
        description: params.description,
        changes: params.changes,
        emergencyAccess: params.emergencyAccess,
        ipAddress: '0.0.0.0', // Would come from request context
        userAgent: 'SmartBase Super Admin', // Would come from request context
        twoFactorVerified: params.twoFactorVerified || false,
        status: params.status,
        timestamp: new Date().toISOString(),
        createdAt: serverTimestamp()
      };
      
      await addDoc(collection(db, 'audit_logs'), auditLog);
    } catch (error) {
      console.error('Error logging audit:', error);
    }
  }
  
  private getActionCategory(action: string): string {
    if (action.includes('school') || action.includes('subscription')) return 'school_management';
    if (action.includes('emergency') || action.includes('data_viewed')) return 'emergency_access';
    if (action.includes('payment') || action.includes('invoice')) return 'billing';
    if (action.includes('security') || action.includes('breach')) return 'security';
    return 'platform';
  }
  
  async getAuditLogs(filters?: any): Promise<any[]> {
    try {
      let q = query(
        collection(db, 'audit_logs'), 
        orderBy('timestamp', 'desc'),
        limit(100)
      );
      
      if (filters?.schoolId) {
        q = query(q, where('targetSchoolId', '==', filters.schoolId));
      }
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Error fetching audit logs:', error);
      throw error;
    }
  }
  
  // ============ LOGIN PAGE CUSTOMIZATION ============
  
  async updateLoginPageConfig(schoolId: string, config: any, superAdminId: string): Promise<void> {
    try {
      await updateDoc(doc(db, 'school_landing_pages', schoolId), {
        ...config,
        updatedAt: serverTimestamp()
      });
      
      await this.logAudit({
        superAdminId,
        action: 'school_updated',
        targetSchoolId: schoolId,
        description: 'Updated login page customization',
        status: 'success'
      });
    } catch (error) {
      console.error('Error updating login page:', error);
      throw error;
    }
  }
  
  async getLoginPageConfig(schoolId: string): Promise<any> {
    try {
      const configDoc = await getDoc(doc(db, 'school_landing_pages', schoolId));
      
      if (!configDoc.exists()) {
        return null;
      }
      
      return {
        id: configDoc.id,
        ...configDoc.data()
      };
    } catch (error) {
      console.error('Error fetching login page config:', error);
      throw error;
    }
  }
}

export default new RealtimeSuperAdminService();
