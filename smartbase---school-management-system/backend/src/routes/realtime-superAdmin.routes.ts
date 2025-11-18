import { Router } from 'express';
import realtimeSuperAdminService from '../services/realtime-superAdmin.service';

const router = Router();

// ============ SCHOOL MANAGEMENT ============

router.post('/schools', async (req, res) => {
  try {
    const { superAdminId, ...schoolData } = req.body;
    const school = await realtimeSuperAdminService.createSchool(schoolData, superAdminId || 'SA001');
    res.status(201).json({ success: true, data: school });
  } catch (error) {
    console.error('Error creating school:', error);
    res.status(500).json({ success: false, error: error instanceof Error ? error.message : 'Failed to create school' });
  }
});

router.get('/schools', async (_req, res) => {
  try {
    const schools = await realtimeSuperAdminService.getAllSchools();
    res.json({ success: true, data: schools });
  } catch (error) {
    console.error('Error fetching schools:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch schools' });
  }
});

router.get('/schools/:schoolId', async (req, res) => {
  try {
    const school = await realtimeSuperAdminService.getSchool(req.params.schoolId);
    res.json({ success: true, data: school });
  } catch (error) {
    console.error('Error fetching school:', error);
    res.status(404).json({ success: false, error: 'School not found' });
  }
});

router.put('/schools/:schoolId', async (req, res) => {
  try {
    const { superAdminId, ...updates } = req.body;
    await realtimeSuperAdminService.updateSchool(req.params.schoolId, updates, superAdminId || 'SA001');
    res.json({ success: true, message: 'School updated successfully' });
  } catch (error) {
    console.error('Error updating school:', error);
    res.status(500).json({ success: false, error: 'Failed to update school' });
  }
});

router.post('/schools/:schoolId/suspend', async (req, res) => {
  try {
    const { reason, superAdminId } = req.body;
    await realtimeSuperAdminService.suspendSchool(req.params.schoolId, reason, superAdminId || 'SA001');
    res.json({ success: true, message: 'School suspended successfully' });
  } catch (error) {
    console.error('Error suspending school:', error);
    res.status(500).json({ success: false, error: 'Failed to suspend school' });
  }
});

router.post('/schools/:schoolId/activate', async (req, res) => {
  try {
    const { superAdminId } = req.body;
    await realtimeSuperAdminService.activateSchool(req.params.schoolId, superAdminId || 'SA001');
    res.json({ success: true, message: 'School activated successfully' });
  } catch (error) {
    console.error('Error activating school:', error);
    res.status(500).json({ success: false, error: 'Failed to activate school' });
  }
});

router.delete('/schools/:schoolId', async (req, res) => {
  try {
    const { superAdminId } = req.body;
    await realtimeSuperAdminService.deleteSchool(req.params.schoolId, superAdminId || 'SA001');
    res.json({ success: true, message: 'School deleted successfully' });
  } catch (error) {
    console.error('Error deleting school:', error);
    res.status(500).json({ success: false, error: 'Failed to delete school' });
  }
});

router.post('/schools/:schoolId/subscription', async (req, res) => {
  try {
    const { tier, superAdminId } = req.body;
    await realtimeSuperAdminService.changeSubscription(req.params.schoolId, tier, superAdminId || 'SA001');
    res.json({ success: true, message: 'Subscription updated successfully' });
  } catch (error) {
    console.error('Error changing subscription:', error);
    res.status(500).json({ success: false, error: 'Failed to change subscription' });
  }
});

// ============ DISTRICT MANAGEMENT ============

router.post('/districts', async (req, res) => {
  try {
    const { name, description, schoolIds, superAdminId } = req.body;
    const district = await realtimeSuperAdminService.createDistrict(name, description, schoolIds, superAdminId || 'SA001');
    res.status(201).json({ success: true, data: district });
  } catch (error) {
    console.error('Error creating district:', error);
    res.status(500).json({ success: false, error: 'Failed to create district' });
  }
});

router.get('/districts', async (_req, res) => {
  try {
    const districts = await realtimeSuperAdminService.getDistricts();
    res.json({ success: true, data: districts });
  } catch (error) {
    console.error('Error fetching districts:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch districts' });
  }
});

// ============ PLATFORM STATISTICS ============

router.get('/stats', async (_req, res) => {
  try {
    const stats = await realtimeSuperAdminService.getPlatformStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch statistics' });
  }
});

// ============ EMERGENCY ACCESS ============

router.post('/emergency-access/request', async (req, res) => {
  try {
    const { schoolId, justification, ticketNumber, superAdminId } = req.body;
    const request = await realtimeSuperAdminService.requestEmergencyAccess(schoolId, justification, ticketNumber, superAdminId || 'SA001');
    res.status(201).json({ success: true, data: request });
  } catch (error) {
    console.error('Error requesting emergency access:', error);
    res.status(500).json({ success: false, error: 'Failed to request emergency access' });
  }
});

router.post('/emergency-access/:requestId/approve', async (req, res) => {
  try {
    const { twoFactorVerified, superAdminId } = req.body;
    await realtimeSuperAdminService.approveEmergencyAccess(req.params.requestId, twoFactorVerified, superAdminId || 'SA001');
    res.json({ success: true, message: 'Emergency access approved' });
  } catch (error) {
    console.error('Error approving emergency access:', error);
    res.status(500).json({ success: false, error: error instanceof Error ? error.message : 'Failed to approve emergency access' });
  }
});

// ============ AUDIT LOGS ============

router.get('/audit-logs', async (req, res) => {
  try {
    const logs = await realtimeSuperAdminService.getAuditLogs(req.query);
    res.json({ success: true, data: logs });
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch audit logs' });
  }
});

// ============ LOGIN PAGE CUSTOMIZATION ============

router.put('/schools/:schoolId/login-page', async (req, res) => {
  try {
    const { config, superAdminId } = req.body;
    await realtimeSuperAdminService.updateLoginPageConfig(req.params.schoolId, config, superAdminId || 'SA001');
    res.json({ success: true, message: 'Login page updated successfully' });
  } catch (error) {
    console.error('Error updating login page:', error);
    res.status(500).json({ success: false, error: 'Failed to update login page' });
  }
});

router.get('/schools/:schoolId/login-page', async (req, res) => {
  try {
    const config = await realtimeSuperAdminService.getLoginPageConfig(req.params.schoolId);
    res.json({ success: true, data: config });
  } catch (error) {
    console.error('Error fetching login page config:', error);
    res.status(404).json({ success: false, error: 'Login page config not found' });
  }
});

export default router;
