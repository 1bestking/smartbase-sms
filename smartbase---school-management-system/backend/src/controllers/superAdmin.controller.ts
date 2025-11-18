import { Request, Response } from 'express';
import { superAdminService } from '../services/superAdmin.service';

export const superAdminController = {
  /**
   * Create new school
   */
  async createSchool(req: Request, res: Response): Promise<void> {
    try {
      const schoolData = req.body;
      const createdBy = {
        uid: req.user!.uid,
        role: req.user!.role!,
      };

      const result = await superAdminService.createSchool(schoolData, createdBy);

      res.status(201).json({
        success: true,
        message: 'School created successfully',
        data: result,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to create school',
      });
    }
  },

  /**
   * Get all schools
   */
  async getAllSchools(req: Request, res: Response): Promise<void> {
    try {
      const { status } = req.query;

      const requestedBy = {
        uid: req.user!.uid,
        role: req.user!.role!,
      };

      const filters = {
        status: status as string | undefined,
      };

      const schools = await superAdminService.getAllSchools(requestedBy, filters);

      res.status(200).json({
        success: true,
        data: schools,
        count: schools.length,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to fetch schools',
      });
    }
  },

  /**
   * Update school details
   */
  async updateSchool(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const updateData = req.body;

      const updatedBy = {
        uid: req.user!.uid,
        role: req.user!.role!,
      };

      const updatedSchool = await superAdminService.updateSchool(
        schoolId,
        updateData,
        updatedBy
      );

      res.status(200).json({
        success: true,
        message: 'School updated successfully',
        data: updatedSchool,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to update school',
      });
    }
  },

  /**
   * Suspend school
   */
  async suspendSchool(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const { reason } = req.body;

      const performedBy = {
        uid: req.user!.uid,
        role: req.user!.role!,
      };

      await superAdminService.toggleSchoolStatus(
        schoolId,
        'suspended',
        reason,
        performedBy
      );

      res.status(200).json({
        success: true,
        message: 'School suspended successfully',
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to suspend school',
      });
    }
  },

  /**
   * Activate school
   */
  async activateSchool(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;

      const performedBy = {
        uid: req.user!.uid,
        role: req.user!.role!,
      };

      await superAdminService.toggleSchoolStatus(
        schoolId,
        'active',
        'School activated',
        performedBy
      );

      res.status(200).json({
        success: true,
        message: 'School activated successfully',
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to activate school',
      });
    }
  },

  /**
   * Delete school
   */
  async deleteSchool(req: Request, res: Response): Promise<void> {
    try {
      const { schoolId } = req.params;
      const { reason } = req.body;

      const deletedBy = {
        uid: req.user!.uid,
        role: req.user!.role!,
      };

      await superAdminService.deleteSchool(schoolId, reason, deletedBy);

      res.status(200).json({
        success: true,
        message: 'School deleted successfully',
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to delete school',
      });
    }
  },
};
