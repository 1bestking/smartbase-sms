import express, { Request, Response } from 'express';
import {
  Subscription, AuditLog, EmergencyAccess, FeatureFlag,
  SupportTicket, APIKey, PlatformMetrics, SecurityIncident,
  SchoolGroup, Webhook
} from '../models/SuperAdminModels';
import { School } from '../models/School';

const router = express.Router();

// Helper function to log audit
const logAudit = async (req: Request, action: string, resource: string, details: any, status: 'success' | 'failed') => {
  try {
    await AuditLog.create({
      superAdminId: req.body.superAdminId || 'super-admin',
      superAdminEmail: req.body.superAdminEmail || 'admin@smartbase.com',
      action,
      resource,
      resourceId: details.resourceId,
      schoolId: details.schoolId,
      details,
      ipAddress: req.ip || '127.0.0.1',
      userAgent: req.get('user-agent') || 'Unknown',
      status,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Audit logging failed:', error);
  }
};

// ===== 1. SCHOOL PROVISIONING & MANAGEMENT =====

// Create new school with admin account and subscription
router.post('/schools/provision', async (req: Request, res: Response) => {
  try {
    const {
      name, address, city, state, country, postalCode,
      contactEmail, contactPhone,
      adminName, adminEmail, adminPassword,
      subscriptionTier, trialDays
    } = req.body;

    // Create school
    const school = await School.create({
      name,
      address,
      city,
      state,
      country,
      postalCode,
      contactEmail,
      contactPhone,
      status: 'active',
      createdAt: new Date()
    });

    // Create subscription
    const trialEnd = new Date();
    trialEnd.setDate(trialEnd.getDate() + (trialDays || 30));

    const tierConfig = {
      free: { maxStudents: 100, maxTeachers: 20, storageGB: 5, amount: 0 },
      basic: { maxStudents: 500, maxTeachers: 50, storageGB: 25, amount: 99 },
      premium: { maxStudents: 2000, maxTeachers: 200, storageGB: 100, amount: 299 },
      enterprise: { maxStudents: 99999, maxTeachers: 99999, storageGB: 500, amount: 999 }
    };

    const config = tierConfig[subscriptionTier as keyof typeof tierConfig] || tierConfig.free;

    const subscription = await Subscription.create({
      schoolId: school._id.toString(),
      tier: subscriptionTier,
      status: 'trial',
      trialEndsAt: trialEnd,
      currentPeriodStart: new Date(),
      currentPeriodEnd: trialEnd,
      limits: {
        maxStudents: config.maxStudents,
        maxTeachers: config.maxTeachers,
        maxParents: config.maxStudents * 2,
        storageGB: config.storageGB,
        apiRequestsPerHour: 1000
      },
      features: {
        aiTools: subscriptionTier !== 'free',
        gradeSheetDesigner: true,
        library: subscriptionTier !== 'free',
        customBranding: subscriptionTier === 'premium' || subscriptionTier === 'enterprise',
        ssoIntegration: subscriptionTier === 'enterprise',
        prioritySupport: subscriptionTier !== 'free'
      },
      pricing: {
        amount: config.amount,
        currency: 'USD',
        interval: 'monthly'
      }
    });

    await logAudit(req, 'school_created', 'school', {
      resourceId: school._id.toString(),
      tier: subscriptionTier
    }, 'success');

    res.json({
      success: true,
      data: { school, subscription },
      message: 'School provisioned successfully'
    });
  } catch (error: any) {
    await logAudit(req, 'school_created', 'school', {}, 'failed');
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update school subscription tier
router.put('/schools/:schoolId/subscription', async (req: Request, res: Response) => {
  try {
    const { tier, features } = req.body;
    const subscription = await Subscription.findOneAndUpdate(
      { schoolId: req.params.schoolId },
      { tier, features, status: 'active' },
      { new: true }
    );

    await logAudit(req, 'subscription_updated', 'subscription', {
      schoolId: req.params.schoolId,
      tier
    }, 'success');

    res.json({ success: true, data: subscription });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Suspend school for non-payment or violations
router.post('/schools/:schoolId/suspend', async (req: Request, res: Response) => {
  try {
    const { reason } = req.body;

    await School.findByIdAndUpdate(req.params.schoolId, { status: 'suspended' });
    await Subscription.findOneAndUpdate(
      { schoolId: req.params.schoolId },
      { status: 'suspended' }
    );

    await logAudit(req, 'school_suspended', 'school', {
      schoolId: req.params.schoolId,
      reason
    }, 'success');

    res.json({ success: true, message: 'School suspended' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get school resource usage
router.get('/schools/:schoolId/usage', async (req: Request, res: Response) => {
  try {
    const school = await School.findById(req.params.schoolId);
    const subscription = await Subscription.findOne({ schoolId: req.params.schoolId });

    const usage = {
      students: school?.currentStudents || 0,
      teachers: school?.currentTeachers || 0,
      storageGB: school?.storageUsedGB || 0,
      limits: subscription?.limits
    };

    res.json({ success: true, data: usage });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ===== 2. EMERGENCY ACCESS & AUDIT =====

// Request emergency access to school data
router.post('/emergency-access/request', async (req: Request, res: Response) => {
  try {
    const { schoolId, reason, justificationTicket } = req.body;

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1); // 1 hour access

    const access = await EmergencyAccess.create({
      superAdminId: req.body.superAdminId,
      schoolId,
      reason,
      justificationTicket,
      expiresAt,
      status: 'requested'
    });

    await logAudit(req, 'emergency_access_requested', 'emergency_access', {
      schoolId,
      reason
    }, 'success');

    res.json({ success: true, data: access });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Approve emergency access (requires 2FA in production)
router.post('/emergency-access/:accessId/approve', async (req: Request, res: Response) => {
  try {
    const access = await EmergencyAccess.findByIdAndUpdate(
      req.params.accessId,
      { status: 'approved', approvedAt: new Date() },
      { new: true }
    );

    // TODO: Send notification to school admin

    await logAudit(req, 'emergency_access_approved', 'emergency_access', {
      accessId: req.params.accessId,
      schoolId: access?.schoolId
    }, 'success');

    res.json({ success: true, data: access });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get audit logs
router.get('/audit-logs', async (req: Request, res: Response) => {
  try {
    const { schoolId, startDate, endDate, action } = req.query;
    const filter: any = {};

    if (schoolId) filter.schoolId = schoolId;
    if (action) filter.action = action;
    if (startDate) filter.timestamp = { $gte: new Date(startDate as string) };

    const logs = await AuditLog.find(filter)
      .sort({ timestamp: -1 })
      .limit(500);

    res.json({ success: true, data: logs });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ===== 3. FEATURE FLAGS =====

// Create feature flag
router.post('/feature-flags', async (req: Request, res: Response) => {
  try {
    const flag = await FeatureFlag.create(req.body);

    await logAudit(req, 'feature_flag_created', 'feature_flag', {
      resourceId: flag._id.toString(),
      name: flag.name
    }, 'success');

    res.json({ success: true, data: flag });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update feature flag
router.put('/feature-flags/:flagId', async (req: Request, res: Response) => {
  try {
    const flag = await FeatureFlag.findByIdAndUpdate(
      req.params.flagId,
      req.body,
      { new: true }
    );

    await logAudit(req, 'feature_flag_updated', 'feature_flag', {
      resourceId: req.params.flagId
    }, 'success');

    res.json({ success: true, data: flag });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all feature flags
router.get('/feature-flags', async (req: Request, res: Response) => {
  try {
    const flags = await FeatureFlag.find();
    res.json({ success: true, data: flags });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Check feature access for school
router.get('/feature-flags/check/:schoolId/:featureName', async (req: Request, res: Response) => {
  try {
    const flag = await FeatureFlag.findOne({ name: req.params.featureName });
    
    if (!flag) {
      return res.json({ success: true, enabled: false });
    }

    const enabled = flag.enabled &&
      (!flag.enabledSchools.length || flag.enabledSchools.includes(req.params.schoolId)) &&
      !flag.disabledSchools.includes(req.params.schoolId);

    res.json({ success: true, enabled });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ===== 4. SUPPORT TICKETS =====

// Create support ticket
router.post('/support/tickets', async (req: Request, res: Response) => {
  try {
    const { schoolId, schoolName, submittedBy, priority, category, subject, description } = req.body;

    // Calculate SLA deadline based on priority and tier
    const subscription = await Subscription.findOne({ schoolId });
    const slaHours = {
      critical: subscription?.features.prioritySupport ? 2 : 8,
      high: subscription?.features.prioritySupport ? 4 : 24,
      medium: subscription?.features.prioritySupport ? 24 : 48,
      low: subscription?.features.prioritySupport ? 48 : 96
    };

    const slaDeadline = new Date();
    slaDeadline.setHours(slaDeadline.getHours() + slaHours[priority as keyof typeof slaHours]);

    const ticket = await SupportTicket.create({
      ticketId: `TICKET-${Date.now()}`,
      schoolId,
      schoolName,
      submittedBy,
      priority,
      category,
      subject,
      description,
      slaDeadline,
      status: 'open'
    });

    await logAudit(req, 'ticket_created', 'support_ticket', {
      resourceId: ticket._id.toString(),
      schoolId
    }, 'success');

    res.json({ success: true, data: ticket });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all tickets
router.get('/support/tickets', async (req: Request, res: Response) => {
  try {
    const { status, priority, schoolId } = req.query;
    const filter: any = {};

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (schoolId) filter.schoolId = schoolId;

    const tickets = await SupportTicket.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: tickets });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update ticket status
router.put('/support/tickets/:ticketId', async (req: Request, res: Response) => {
  try {
    const updates: any = req.body;

    if (updates.status === 'resolved') {
      updates.resolvedAt = new Date();
    } else if (updates.status === 'closed') {
      updates.closedAt = new Date();
    }

    const ticket = await SupportTicket.findByIdAndUpdate(
      req.params.ticketId,
      updates,
      { new: true }
    );

    res.json({ success: true, data: ticket });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ===== 5. PLATFORM ANALYTICS =====

// Get platform-wide metrics
router.get('/analytics/platform-metrics', async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    const filter: any = {};

    if (startDate) {
      filter.date = { $gte: new Date(startDate as string) };
    }
    if (endDate) {
      filter.date = { ...filter.date, $lte: new Date(endDate as string) };
    }

    const metrics = await PlatformMetrics.find(filter).sort({ date: -1 });
    res.json({ success: true, data: metrics });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Generate current platform metrics
router.post('/analytics/generate-metrics', async (req: Request, res: Response) => {
  try {
    const schools = await School.find();
    const subscriptions = await Subscription.find();

    const activeSchools = schools.filter(s => s.status === 'active').length;
    const trialSchools = subscriptions.filter(s => s.status === 'trial').length;
    const suspendedSchools = schools.filter(s => s.status === 'suspended').length;

    const totalStudents = schools.reduce((sum, s) => sum + (s.currentStudents || 0), 0);
    const totalTeachers = schools.reduce((sum, s) => sum + (s.currentTeachers || 0), 0);
    const totalStorage = schools.reduce((sum, s) => sum + (s.storageUsedGB || 0), 0);

    const mrr = subscriptions.reduce((sum, s) => 
      s.status === 'active' ? sum + s.pricing.amount : sum, 0
    );

    const metrics = await PlatformMetrics.create({
      date: new Date(),
      totalSchools: schools.length,
      activeSchools,
      trialSchools,
      suspendedSchools,
      totalUsers: totalStudents + totalTeachers,
      totalStudents,
      totalTeachers,
      totalParents: totalStudents * 2, // estimate
      totalStorageGB: totalStorage,
      apiRequests: 0, // Would be tracked separately
      averageResponseTime: 0,
      uptime: 99.9,
      revenue: {
        mrr,
        arr: mrr * 12,
        newRevenue: 0,
        expansionRevenue: 0,
        churnRevenue: 0
      }
    });

    res.json({ success: true, data: metrics });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ===== 6. API KEY MANAGEMENT =====

// Create API key for school
router.post('/api-keys', async (req: Request, res: Response) => {
  try {
    const { schoolId, keyName, permissions, rateLimit } = req.body;

    // Generate random API key
    const key = `sk_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;
    
    const apiKey = await APIKey.create({
      schoolId,
      keyName,
      keyHash: key, // In production, hash this
      permissions,
      rateLimit,
      createdBy: req.body.superAdminId,
      status: 'active'
    });

    await logAudit(req, 'api_key_created', 'api_key', {
      resourceId: apiKey._id.toString(),
      schoolId
    }, 'success');

    res.json({ success: true, data: { ...apiKey.toObject(), key } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get API keys for school
router.get('/api-keys/:schoolId', async (req: Request, res: Response) => {
  try {
    const keys = await APIKey.find({ schoolId: req.params.schoolId });
    res.json({ success: true, data: keys });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Revoke API key
router.post('/api-keys/:keyId/revoke', async (req: Request, res: Response) => {
  try {
    const key = await APIKey.findByIdAndUpdate(
      req.params.keyId,
      { status: 'revoked' },
      { new: true }
    );

    await logAudit(req, 'api_key_revoked', 'api_key', {
      resourceId: req.params.keyId
    }, 'success');

    res.json({ success: true, data: key });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ===== 7. SECURITY INCIDENTS =====

// Create security incident
router.post('/security/incidents', async (req: Request, res: Response) => {
  try {
    const incident = await SecurityIncident.create({
      incidentId: `INC-${Date.now()}`,
      ...req.body,
      detectedAt: new Date(),
      status: 'detected'
    });

    await logAudit(req, 'security_incident_created', 'security_incident', {
      resourceId: incident._id.toString(),
      type: incident.type
    }, 'success');

    res.json({ success: true, data: incident });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get security incidents
router.get('/security/incidents', async (req: Request, res: Response) => {
  try {
    const { status, severity } = req.query;
    const filter: any = {};

    if (status) filter.status = status;
    if (severity) filter.severity = severity;

    const incidents = await SecurityIncident.find(filter).sort({ detectedAt: -1 });
    res.json({ success: true, data: incidents });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update incident status
router.put('/security/incidents/:incidentId', async (req: Request, res: Response) => {
  try {
    const incident = await SecurityIncident.findByIdAndUpdate(
      req.params.incidentId,
      req.body,
      { new: true }
    );

    res.json({ success: true, data: incident });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ===== 8. SCHOOL GROUPS (DISTRICTS) =====

// Create school group
router.post('/school-groups', async (req: Request, res: Response) => {
  try {
    const group = await SchoolGroup.create(req.body);

    await logAudit(req, 'school_group_created', 'school_group', {
      resourceId: group._id.toString()
    }, 'success');

    res.json({ success: true, data: group });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all school groups
router.get('/school-groups', async (req: Request, res: Response) => {
  try {
    const groups = await SchoolGroup.find();
    res.json({ success: true, data: groups });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Apply settings to all schools in group
router.post('/school-groups/:groupId/apply-settings', async (req: Request, res: Response) => {
  try {
    const group = await SchoolGroup.findById(req.params.groupId);
    if (!group) {
      return res.status(404).json({ success: false, error: 'Group not found' });
    }

    // Apply settings to all schools in group
    const { settings } = req.body;
    const results = [];

    for (const schoolId of group.schoolIds) {
      const result = await School.findByIdAndUpdate(schoolId, settings);
      results.push(result);
    }

    await logAudit(req, 'bulk_settings_applied', 'school_group', {
      groupId: req.params.groupId,
      schoolCount: group.schoolIds.length
    }, 'success');

    res.json({ success: true, data: results });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ===== 9. WEBHOOKS =====

// Create webhook
router.post('/webhooks', async (req: Request, res: Response) => {
  try {
    const webhook = await Webhook.create(req.body);
    res.json({ success: true, data: webhook });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get webhooks for school
router.get('/webhooks/:schoolId', async (req: Request, res: Response) => {
  try {
    const webhooks = await Webhook.find({ schoolId: req.params.schoolId });
    res.json({ success: true, data: webhooks });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ===== 10. GLOBAL SETTINGS =====

// Get/Set platform-wide default settings
const platformSettings = {
  defaultGradeScale: 'A-F',
  defaultFeeCategories: ['Tuition', 'Library', 'Sports', 'Transport', 'Lab'],
  platformName: 'SmartBase',
  supportEmail: 'support@smartbase.com',
  maintenanceMode: false,
  minPasswordLength: 8,
  sessionTimeout: 3600,
  maxUploadSize: 10485760, // 10MB
  enabledRegions: ['US', 'UK', 'EU', 'ASIA']
};

router.get('/settings/global', async (req: Request, res: Response) => {
  res.json({ success: true, data: platformSettings });
});

router.put('/settings/global', async (req: Request, res: Response) => {
  try {
    Object.assign(platformSettings, req.body);

    await logAudit(req, 'global_settings_updated', 'platform_settings', {
      changes: req.body
    }, 'success');

    res.json({ success: true, data: platformSettings });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
