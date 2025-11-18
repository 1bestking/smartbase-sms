import express, { Router } from 'express';
import { userManagementController } from '../controllers/userManagement.controller';
import {
  authenticateToken,
  requireAdminOrRegistrar,
  requireSuperAdmin,
} from '../middleware/auth.middleware';

const router: Router = express.Router();

/**
 * @route   POST /api/users/create
 * @desc    Create new user (admin/registration-operator only)
 * @access  Private (Admin, Registration Operator)
 */
router.post(
  '/create',
  authenticateToken,
  requireAdminOrRegistrar,
  userManagementController.createUser
);

/**
 * @route   POST /api/users/create-admin
 * @desc    Create school admin (super admin only)
 * @access  Private (Super Admin only)
 */
router.post(
  '/create-admin',
  authenticateToken,
  requireSuperAdmin,
  userManagementController.createAdmin
);

/**
 * @route   GET /api/users/school/:schoolId
 * @desc    Get all users for a school
 * @access  Private (Admin, Registration Operator, Super Admin)
 */
router.get(
  '/school/:schoolId',
  authenticateToken,
  requireAdminOrRegistrar,
  userManagementController.getSchoolUsers
);

/**
 * @route   PUT /api/users/:userId
 * @desc    Update user details
 * @access  Private (Admin, Registration Operator, Super Admin)
 */
router.put(
  '/:userId',
  authenticateToken,
  requireAdminOrRegistrar,
  userManagementController.updateUser
);

/**
 * @route   POST /api/users/:userId/block
 * @desc    Block user
 * @access  Private (Admin, Registration Operator, Super Admin)
 */
router.post(
  '/:userId/block',
  authenticateToken,
  requireAdminOrRegistrar,
  userManagementController.blockUser
);

/**
 * @route   POST /api/users/:userId/unblock
 * @desc    Unblock user
 * @access  Private (Admin, Registration Operator, Super Admin)
 */
router.post(
  '/:userId/unblock',
  authenticateToken,
  requireAdminOrRegistrar,
  userManagementController.unblockUser
);

/**
 * @route   DELETE /api/users/:userId
 * @desc    Delete user
 * @access  Private (Admin, Registration Operator, Super Admin)
 */
router.delete(
  '/:userId',
  authenticateToken,
  requireAdminOrRegistrar,
  userManagementController.deleteUser
);

/**
 * @route   POST /api/users/:userId/reset-password
 * @desc    Reset user password (admin action)
 * @access  Private (Admin, Registration Operator, Super Admin)
 */
router.post(
  '/:userId/reset-password',
  authenticateToken,
  requireAdminOrRegistrar,
  userManagementController.resetUserPassword
);

export default router;
