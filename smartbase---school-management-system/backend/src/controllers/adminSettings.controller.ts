import { Request, Response } from 'express';
import adminSettingsService from '../services/adminSettings.service';

export class AdminSettingsController {
  // Get all settings for a school
  async getSettings(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      
      const settings = await adminSettingsService.getSettings(schoolId);
      
      if (!settings) {
        res.status(404).json({
          success: false,
          message: 'Settings not found for this school'
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to retrieve settings'
      });
    }
  }

  // Create default settings for a new school
  async createDefaultSettings(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const createdBy = req.body.userId || 'system';

      const settings = await adminSettingsService.createDefaultSettings(schoolId, createdBy);

      res.status(201).json({
        success: true,
        message: 'Default settings created successfully',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create settings'
      });
    }
  }

  // Update entire settings
  async updateSettings(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      const settingsData = req.body.settings;

      const settings = await adminSettingsService.updateSettings(schoolId, settingsData, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Settings updated successfully',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update settings'
      });
    }
  }

  // 1. USER ACCOUNT CONTROLS
  async updateStudentManagement(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateStudentManagement(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Student management settings updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  async updateTeacherManagement(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateTeacherManagement(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Teacher management settings updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  async updateParentAccounts(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateParentAccounts(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Parent account settings updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  async updateRegistrationOperators(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateRegistrationOperators(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Registration operator settings updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  // 2. ACADEMIC ADMINISTRATION
  async updateGradeManagement(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateGradeManagement(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Grade management settings updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  async updateClassSections(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateClassSections(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Class section settings updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  async updateAttendancePolicy(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateAttendancePolicy(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Attendance policy updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  // 3. FINANCIAL CONTROLS
  async updateFeeStructure(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateFeeStructure(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Fee structure updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  async updatePaymentMonitoring(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updatePaymentMonitoring(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Payment monitoring settings updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  async updateFinancialReporting(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateFinancialReporting(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Financial reporting settings updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  // 4. BRANDING
  async updateVisualBranding(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateVisualBranding(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Visual branding updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  async updateCommunicationTemplates(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateCommunicationTemplates(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Communication templates updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  async updateDocumentTemplates(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateDocumentTemplates(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Document templates updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  // 5. COMMUNICATION CONTROLS
  async updateMessagingRules(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateMessagingRules(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Messaging rules updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  async updateAnnouncements(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateAnnouncements(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Announcement settings updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  async updateAutomatedNotifications(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateAutomatedNotifications(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Automated notification settings updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  // 6. DOCUMENT COMPLIANCE
  async updateDocumentRequirements(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateDocumentRequirements(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Document requirements updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  async updateAuditTrail(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateAuditTrail(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Audit trail settings updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  // 7. ACCESS & SECURITY
  async updateAccessControl(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateAccessControl(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Access control settings updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  async updateSessionManagement(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateSessionManagement(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Session management settings updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  async updateDataPrivacy(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateDataPrivacy(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Data privacy settings updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  // 8. REPORTS & ANALYTICS
  async updateReportsAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateReportsAnalytics(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Reports and analytics settings updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  // 9. CALENDAR & EVENT MANAGEMENT
  async updateCalendarSettings(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateCalendarSettings(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Calendar settings updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  async updateExamScheduling(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateExamScheduling(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Exam scheduling settings updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  // 10. RESOURCE LIBRARY
  async updateResourceLibrary(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updatedBy = req.body.userId || 'system';
      
      const settings = await adminSettingsService.updateResourceLibrary(schoolId, req.body, updatedBy);

      res.status(200).json({
        success: true,
        message: 'Resource library settings updated',
        data: settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Update failed'
      });
    }
  }

  // HELPER ENDPOINTS
  async checkEnrollmentAllowed(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      
      const allowed = await adminSettingsService.isEnrollmentAllowed(schoolId);

      res.status(200).json({
        success: true,
        allowed
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Check failed'
      });
    }
  }

  async calculateFee(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const { gradeLevel, siblingCount, scholarshipId } = req.body;
      
      const fee = await adminSettingsService.calculateStudentFee(
        schoolId,
        gradeLevel,
        siblingCount,
        scholarshipId
      );

      res.status(200).json({
        success: true,
        fee
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Calculation failed'
      });
    }
  }

  async checkTruancy(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const { studentId, absenceData } = req.body;
      
      const alert = await adminSettingsService.checkTruancyAlert(schoolId, studentId, absenceData);

      res.status(200).json({
        success: true,
        alert
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Check failed'
      });
    }
  }
}

export default new AdminSettingsController();
