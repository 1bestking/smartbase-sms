import { Request, Response } from 'express';
import { userManagementService } from '../services/userManagement.service';

export const userManagementController = {
  /**
   * Create new user (admin/registrar only)
   */
  async createUser(req: Request, res: Response): Promise<void> {
    try {
      const userData = req.body;
      const createdBy = {
        uid: req.user!.uid,
        role: req.user!.role!,
        schoolId: req.user!.schoolId!,
      };

      const result = await userManagementService.createUser(userData, createdBy);

      res.status(201).json({
        success: true,
        message: 'User created successfully',
        data: result,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to create user',
      });
    }
  },

  /**
   * Create school admin (super admin only)
   */
  async createAdmin(req: Request, res: Response): Promise<void> {
    try {
      const adminData = req.body;
      const createdBy = {
        uid: req.user!.uid,
        role: req.user!.role!,
      };

      const result = await userManagementService.createSchoolAdmin(adminData, createdBy);

      res.status(201).json({
        success: true,
        message: 'School admin created successfully',
        data: result,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to create admin',
      });
    }
  },

  /**
   * Get users for a school
   */
  async getSchoolUsers(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const { role, status } = req.query;

      const requestedBy = {
        uid: req.user!.uid,
        role: req.user!.role!,
        schoolId: req.user!.schoolId!,
      };

      const filters = {
        role: role as string | undefined,
        status: status as string | undefined,
      };

      const users = await userManagementService.getSchoolUsers(
        schoolId,
        requestedBy,
        filters
      );

      res.status(200).json({
        success: true,
        data: users,
        count: users.length,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to fetch users',
      });
    }
  },

  /**
   * Update user details
   */
  async updateUser(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const updateData = req.body;

      const updatedBy = {
        uid: req.user!.uid,
        role: req.user!.role!,
        schoolId: req.user!.schoolId!,
      };

      const updatedUser = await userManagementService.updateUser(
        userId,
        updateData,
        updatedBy
      );

      res.status(200).json({
        success: true,
        message: 'User updated successfully',
        data: updatedUser,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to update user',
      });
    }
  },

  /**
   * Block user
   */
  async blockUser(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;

      const performedBy = {
        uid: req.user!.uid,
        role: req.user!.role!,
        schoolId: req.user!.schoolId!,
      };

      await userManagementService.toggleUserStatus(userId, 'blocked', performedBy);

      res.status(200).json({
        success: true,
        message: 'User blocked successfully',
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to block user',
      });
    }
  },

  /**
   * Unblock user
   */
  async unblockUser(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;

      const performedBy = {
        uid: req.user!.uid,
        role: req.user!.role!,
        schoolId: req.user!.schoolId!,
      };

      await userManagementService.toggleUserStatus(userId, 'active', performedBy);

      res.status(200).json({
        success: true,
        message: 'User unblocked successfully',
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to unblock user',
      });
    }
  },

  /**
   * Delete user
   */
  async deleteUser(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;

      const deletedBy = {
        uid: req.user!.uid,
        role: req.user!.role!,
        schoolId: req.user!.schoolId!,
      };

      await userManagementService.deleteUser(userId, deletedBy);

      res.status(200).json({
        success: true,
        message: 'User deleted successfully',
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to delete user',
      });
    }
  },

  /**
   * Reset user password (admin action)
   */
  async resetUserPassword(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;

      const resetBy = {
        uid: req.user!.uid,
        role: req.user!.role!,
        schoolId: req.user!.schoolId!,
      };

      const result = await userManagementService.resetUserPassword(userId, resetBy);

      res.status(200).json({
        success: true,
        message: 'Password reset successfully',
        data: result,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to reset password',
      });
    }
  },
};
