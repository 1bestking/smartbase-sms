import express, { Router } from 'express';
import { superAdminController } from '../controllers/superAdmin.controller';
import { authenticateToken, requireSuperAdmin } from '../middleware/auth.middleware';

const router: Router = express.Router();

/**
 * @route   POST /api/super-admin/schools
 * @desc    Create new school
 * @access  Private (Super Admin only)
 */
router.post(
  '/schools',
  authenticateToken,
  requireSuperAdmin,
  superAdminController.createSchool
);

/**
 * @route   GET /api/super-admin/schools
 * @desc    Get all schools
 * @access  Private (Super Admin only)
 */
router.get(
  '/schools',
  authenticateToken,
  requireSuperAdmin,
  superAdminController.getAllSchools
);

/**
 * @route   PUT /api/super-admin/schools/:schoolId
 * @desc    Update school details
 * @access  Private (Super Admin only)
 */
router.put(
  '/schools/:schoolId',
  authenticateToken,
  requireSuperAdmin,
  superAdminController.updateSchool
);

/**
 * @route   POST /api/super-admin/schools/:schoolId/suspend
 * @desc    Suspend school
 * @access  Private (Super Admin only)
 */
router.post(
  '/schools/:schoolId/suspend',
  authenticateToken,
  requireSuperAdmin,
  superAdminController.suspendSchool
);

/**
 * @route   POST /api/super-admin/schools/:schoolId/activate
 * @desc    Activate school
 * @access  Private (Super Admin only)
 */
router.post(
  '/schools/:schoolId/activate',
  authenticateToken,
  requireSuperAdmin,
  superAdminController.activateSchool
);

/**
 * @route   DELETE /api/super-admin/schools/:schoolId
 * @desc    Delete school
 * @access  Private (Super Admin only)
 */
router.delete(
  '/schools/:schoolId',
  authenticateToken,
  requireSuperAdmin,
  superAdminController.deleteSchool
);

export default router;
