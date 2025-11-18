import { db } from '../config/firebase';
import { SchoolAdminSettings } from '../models/adminSettings.types';
import { getDefaultAdminSettings } from '../models/adminSettings.defaults';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

const COLLECTION_NAME = 'schoolAdminSettings';

export class AdminSettingsService {
  // Get admin settings for a school
  async getSettings(schoolId: string): Promise<SchoolAdminSettings | null> {
    try {
      const docRef = doc(db, COLLECTION_NAME, schoolId);
      const docSnap = await getDoc(docRef);
      
      if (!docSnap.exists()) {
        return null;
      }
      
      return docSnap.data() as SchoolAdminSettings;
    } catch (error) {
      console.error('Error getting admin settings:', error);
      throw new Error('Failed to retrieve admin settings');
    }
  }

  // Create default settings for a new school
  async createDefaultSettings(schoolId: string, createdBy: string): Promise<SchoolAdminSettings> {
    try {
      const existingSettings = await this.getSettings(schoolId);
      if (existingSettings) {
        throw new Error('Settings already exist for this school');
      }

      const defaultSettings = getDefaultAdminSettings(schoolId, createdBy);
      const docRef = doc(db, COLLECTION_NAME, schoolId);
      
      await setDoc(docRef, defaultSettings);
      
      return defaultSettings;
    } catch (error) {
      console.error('Error creating default settings:', error);
      throw error;
    }
  }

  // Update entire settings
  async updateSettings(schoolId: string, settings: Partial<SchoolAdminSettings>, updatedBy: string): Promise<SchoolAdminSettings> {
    try {
      const docRef = doc(db, COLLECTION_NAME, schoolId);
      const docSnap = await getDoc(docRef);
      
      if (!docSnap.exists()) {
        throw new Error('Settings not found for this school');
      }

      const updatedSettings = {
        ...settings,
        updatedAt: new Date(),
        updatedBy
      };

      await updateDoc(docRef, updatedSettings);
      
      const updated = await getDoc(docRef);
      return updated.data() as SchoolAdminSettings;
    } catch (error) {
      console.error('Error updating settings:', error);
      throw error;
    }
  }

  // Update specific category
  async updateCategory(
    schoolId: string, 
    category: keyof Omit<SchoolAdminSettings, 'schoolId' | 'createdAt' | 'updatedAt' | 'createdBy'>,
    categoryData: any,
    updatedBy: string
  ): Promise<SchoolAdminSettings> {
    try {
      const docRef = doc(db, COLLECTION_NAME, schoolId);
      const docSnap = await getDoc(docRef);
      
      if (!docSnap.exists()) {
        throw new Error('Settings not found for this school');
      }

      await updateDoc(docRef, {
        [category]: categoryData,
        updatedAt: new Date(),
        updatedBy
      });
      
      const updated = await getDoc(docRef);
      return updated.data() as SchoolAdminSettings;
    } catch (error) {
      console.error(`Error updating ${category}:`, error);
      throw error;
    }
  }

  // User Account Controls
  async updateStudentManagement(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'userAccountControls', {
      ...(await this.getSettings(schoolId))?.userAccountControls,
      studentManagement: data
    }, updatedBy);
  }

  async updateTeacherManagement(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'userAccountControls', {
      ...(await this.getSettings(schoolId))?.userAccountControls,
      teacherManagement: data
    }, updatedBy);
  }

  async updateParentAccounts(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'userAccountControls', {
      ...(await this.getSettings(schoolId))?.userAccountControls,
      parentAccounts: data
    }, updatedBy);
  }

  async updateRegistrationOperators(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'userAccountControls', {
      ...(await this.getSettings(schoolId))?.userAccountControls,
      registrationOperators: data
    }, updatedBy);
  }

  // Academic Administration
  async updateGradeManagement(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'academicAdministration', {
      ...(await this.getSettings(schoolId))?.academicAdministration,
      gradeManagement: data
    }, updatedBy);
  }

  async updateClassSections(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'academicAdministration', {
      ...(await this.getSettings(schoolId))?.academicAdministration,
      classSections: data
    }, updatedBy);
  }

  async updateAttendancePolicy(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'academicAdministration', {
      ...(await this.getSettings(schoolId))?.academicAdministration,
      attendancePolicy: data
    }, updatedBy);
  }

  // Financial Controls
  async updateFeeStructure(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'financialControls', {
      ...(await this.getSettings(schoolId))?.financialControls,
      feeStructure: data
    }, updatedBy);
  }

  async updatePaymentMonitoring(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'financialControls', {
      ...(await this.getSettings(schoolId))?.financialControls,
      paymentMonitoring: data
    }, updatedBy);
  }

  async updateFinancialReporting(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'financialControls', {
      ...(await this.getSettings(schoolId))?.financialControls,
      reporting: data
    }, updatedBy);
  }

  // Branding
  async updateVisualBranding(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'branding', {
      ...(await this.getSettings(schoolId))?.branding,
      visual: data
    }, updatedBy);
  }

  async updateCommunicationTemplates(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'branding', {
      ...(await this.getSettings(schoolId))?.branding,
      communicationTemplates: data
    }, updatedBy);
  }

  async updateDocumentTemplates(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'branding', {
      ...(await this.getSettings(schoolId))?.branding,
      documentTemplates: data
    }, updatedBy);
  }

  // Communication Controls
  async updateMessagingRules(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'communicationControls', {
      ...(await this.getSettings(schoolId))?.communicationControls,
      messagingRules: data
    }, updatedBy);
  }

  async updateAnnouncements(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'communicationControls', {
      ...(await this.getSettings(schoolId))?.communicationControls,
      announcements: data
    }, updatedBy);
  }

  async updateAutomatedNotifications(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'communicationControls', {
      ...(await this.getSettings(schoolId))?.communicationControls,
      automatedNotifications: data
    }, updatedBy);
  }

  // Document Compliance
  async updateDocumentRequirements(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'documentCompliance', {
      ...(await this.getSettings(schoolId))?.documentCompliance,
      requirements: data
    }, updatedBy);
  }

  async updateAuditTrail(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'documentCompliance', {
      ...(await this.getSettings(schoolId))?.documentCompliance,
      auditTrail: data
    }, updatedBy);
  }

  // Access & Security
  async updateAccessControl(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'accessSecurity', {
      ...(await this.getSettings(schoolId))?.accessSecurity,
      accessControl: data
    }, updatedBy);
  }

  async updateSessionManagement(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'accessSecurity', {
      ...(await this.getSettings(schoolId))?.accessSecurity,
      sessionManagement: data
    }, updatedBy);
  }

  async updateDataPrivacy(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'accessSecurity', {
      ...(await this.getSettings(schoolId))?.accessSecurity,
      dataPrivacy: data
    }, updatedBy);
  }

  // Reports & Analytics
  async updateReportsAnalytics(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'reportsAnalytics', data, updatedBy);
  }

  // Calendar
  async updateCalendarSettings(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'calendar', {
      ...(await this.getSettings(schoolId))?.calendar,
      settings: data
    }, updatedBy);
  }

  async updateExamScheduling(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'calendar', {
      ...(await this.getSettings(schoolId))?.calendar,
      examScheduling: data
    }, updatedBy);
  }

  // Resource Library
  async updateResourceLibrary(schoolId: string, data: any, updatedBy: string) {
    return this.updateCategory(schoolId, 'resourceLibrary', data, updatedBy);
  }

  // Helper methods for complex operations
  
  // Check if enrollment is within allowed period
  async isEnrollmentAllowed(schoolId: string): Promise<boolean> {
    const settings = await this.getSettings(schoolId);
    if (!settings) return false;

    const enrollmentPeriod = settings.userAccountControls.registrationOperators.enrollmentPeriod;
    
    if (!enrollmentPeriod.enabled) return true;
    if (enrollmentPeriod.allowOutsidePeriod) return true;

    const now = new Date();
    return now >= enrollmentPeriod.startDate && now <= enrollmentPeriod.endDate;
  }

  // Check if grade can be changed
  async canChangeGrade(schoolId: string, publicationDate: Date): Promise<boolean> {
    const settings = await this.getSettings(schoolId);
    if (!settings) return false;

    const policy = settings.academicAdministration.gradeManagement.gradeChangePolicy;
    const daysSincePublication = Math.floor(
      (new Date().getTime() - publicationDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    return daysSincePublication <= policy.allowedDaysAfterPublication;
  }

  // Check if attendance can be corrected
  async canCorrectAttendance(schoolId: string, attendanceDate: Date): Promise<boolean> {
    const settings = await this.getSettings(schoolId);
    if (!settings) return false;

    const correctionWindow = settings.academicAdministration.attendancePolicy.correctionWindow;
    
    if (!correctionWindow.allowCorrections) return false;

    const daysSinceAttendance = Math.floor(
      (new Date().getTime() - attendanceDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    return daysSinceAttendance <= correctionWindow.correctionDays;
  }

  // Calculate applicable fee with discounts
  async calculateStudentFee(
    schoolId: string, 
    gradeLevel: string, 
    siblingCount: number,
    scholarshipId?: string
  ): Promise<number> {
    const settings = await this.getSettings(schoolId);
    if (!settings) throw new Error('Settings not found');

    const feeStructure = settings.financialControls.feeStructure;
    
    // Get base fee for grade
    const gradeTier = feeStructure.gradeTiers.find(tier => tier.gradeLevel === gradeLevel);
    if (!gradeTier) throw new Error('Grade tier not found');

    let totalFee = gradeTier.tuitionFee + gradeTier.admissionFee;
    gradeTier.otherFees.forEach(fee => {
      if (fee.mandatory) totalFee += fee.amount;
    });

    // Apply sibling discount
    if (siblingCount >= 2 && feeStructure.siblingDiscount.enabled) {
      const applicableFrom = feeStructure.siblingDiscount.applicableFrom === 'second' ? 2 : 3;
      if (siblingCount >= applicableFrom) {
        totalFee *= (1 - feeStructure.siblingDiscount.discountPercentage / 100);
      }
    }

    // Apply scholarship
    if (scholarshipId) {
      const scholarship = feeStructure.scholarships.find(s => s.id === scholarshipId);
      if (scholarship) {
        totalFee *= (1 - scholarship.discountPercentage / 100);
      }
    }

    return Math.round(totalFee * 100) / 100;
  }

  // Check truancy threshold
  async checkTruancyAlert(schoolId: string, _studentId: string, absenceData: {
    consecutiveAbsences: number;
    totalAbsences: number;
    totalDays: number;
  }): Promise<boolean> {
    const settings = await this.getSettings(schoolId);
    if (!settings) return false;

    const thresholds = settings.academicAdministration.attendancePolicy.truancyThresholds;
    
    const absencePercentage = (absenceData.totalAbsences / absenceData.totalDays) * 100;
    
    return absenceData.consecutiveAbsences >= thresholds.consecutiveAbsences ||
           absencePercentage >= thresholds.absencePercentage;
  }
}

export default new AdminSettingsService();
