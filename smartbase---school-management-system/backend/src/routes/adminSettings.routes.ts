import { Router } from 'express';
import adminSettingsController from '../controllers/adminSettings.controller';

const router = Router();

// Base settings operations
router.get('/:schoolId', adminSettingsController.getSettings);
router.post('/:schoolId/init', adminSettingsController.createDefaultSettings);
router.put('/:schoolId', adminSettingsController.updateSettings);

// 1. User Account Controls
router.put('/:schoolId/user-controls/student-management', adminSettingsController.updateStudentManagement);
router.put('/:schoolId/user-controls/teacher-management', adminSettingsController.updateTeacherManagement);
router.put('/:schoolId/user-controls/parent-accounts', adminSettingsController.updateParentAccounts);
router.put('/:schoolId/user-controls/registration-operators', adminSettingsController.updateRegistrationOperators);

// 2. Academic Administration
router.put('/:schoolId/academic/grade-management', adminSettingsController.updateGradeManagement);
router.put('/:schoolId/academic/class-sections', adminSettingsController.updateClassSections);
router.put('/:schoolId/academic/attendance-policy', adminSettingsController.updateAttendancePolicy);

// 3. Financial Controls
router.put('/:schoolId/financial/fee-structure', adminSettingsController.updateFeeStructure);
router.put('/:schoolId/financial/payment-monitoring', adminSettingsController.updatePaymentMonitoring);
router.put('/:schoolId/financial/reporting', adminSettingsController.updateFinancialReporting);

// 4. Branding & School Identity
router.put('/:schoolId/branding/visual', adminSettingsController.updateVisualBranding);
router.put('/:schoolId/branding/communication-templates', adminSettingsController.updateCommunicationTemplates);
router.put('/:schoolId/branding/document-templates', adminSettingsController.updateDocumentTemplates);

// 5. Communication Controls
router.put('/:schoolId/communication/messaging-rules', adminSettingsController.updateMessagingRules);
router.put('/:schoolId/communication/announcements', adminSettingsController.updateAnnouncements);
router.put('/:schoolId/communication/automated-notifications', adminSettingsController.updateAutomatedNotifications);

// 6. Document Compliance
router.put('/:schoolId/compliance/document-requirements', adminSettingsController.updateDocumentRequirements);
router.put('/:schoolId/compliance/audit-trail', adminSettingsController.updateAuditTrail);

// 7. Access & Security
router.put('/:schoolId/security/access-control', adminSettingsController.updateAccessControl);
router.put('/:schoolId/security/session-management', adminSettingsController.updateSessionManagement);
router.put('/:schoolId/security/data-privacy', adminSettingsController.updateDataPrivacy);

// 8. Reports & Analytics
router.put('/:schoolId/reports-analytics', adminSettingsController.updateReportsAnalytics);

// 9. Calendar & Event Management
router.put('/:schoolId/calendar/settings', adminSettingsController.updateCalendarSettings);
router.put('/:schoolId/calendar/exam-scheduling', adminSettingsController.updateExamScheduling);

// 10. Resource Library
router.put('/:schoolId/resource-library', adminSettingsController.updateResourceLibrary);

// Helper endpoints
router.get('/:schoolId/check/enrollment-allowed', adminSettingsController.checkEnrollmentAllowed);
router.post('/:schoolId/calculate/fee', adminSettingsController.calculateFee);
router.post('/:schoolId/check/truancy', adminSettingsController.checkTruancy);

export default router;
