import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

// Generic validation middleware
export const validateRequest = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }
    
    next();
  };
};

// Generic validation middleware
export const validate = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
      return;
    }

    next();
  };
};

// Validation schemas for admin settings

export const studentManagementSchema = Joi.object({
  userId: Joi.string().optional(),
  batchEnrollment: Joi.object({
    enabled: Joi.boolean().required(),
    csvTemplate: Joi.string().required(),
    maxBatchSize: Joi.number().min(1).max(1000).required(),
    autoClassAssignment: Joi.boolean().required()
  }).optional(),
  promotionSystem: Joi.object({
    enabled: Joi.boolean().required(),
    promotionPeriod: Joi.object({
      startDate: Joi.date().required(),
      endDate: Joi.date().greater(Joi.ref('startDate')).required()
    }).required(),
    autoPromotionRules: Joi.boolean().required(),
    requireApproval: Joi.boolean().required()
  }).optional(),
  transferWorkflow: Joi.object({
    statuses: Joi.array().items(Joi.string().valid('transferred', 'graduated', 'withdrawn')).required(),
    archiveAfterDays: Joi.number().min(0).required(),
    requireDocuments: Joi.array().items(Joi.string()).required()
  }).optional(),
  duplicateDetection: Joi.object({
    enabled: Joi.boolean().required(),
    checkFields: Joi.array().items(Joi.string().valid('name', 'dob', 'email', 'phone')).required(),
    similarityThreshold: Joi.number().min(0).max(1).required()
  }).optional(),
  studentStatuses: Joi.array().items(
    Joi.string().valid('Active', 'Suspended', 'On Leave', 'Expelled', 'Graduated')
  ).optional(),
  parentLinking: Joi.object({
    requireApproval: Joi.boolean().required(),
    verificationMethod: Joi.string().valid('email', 'phone', 'document').required(),
    maxParentsPerStudent: Joi.number().min(1).max(10).required()
  }).optional()
});

export const teacherManagementSchema = Joi.object({
  userId: Joi.string().optional(),
  subjectAssignment: Joi.object({
    restrictByQualification: Joi.boolean().required(),
    allowMultipleSubjects: Joi.boolean().required(),
    maxSubjectsPerTeacher: Joi.number().min(1).required()
  }).optional(),
  classAssignment: Joi.object({
    maxClassesPerTeacher: Joi.number().min(1).required(),
    maxStudentsPerTeacher: Joi.number().min(1).required(),
    allowMultipleGrades: Joi.boolean().required()
  }).optional(),
  substituteTeacher: Joi.object({
    enabled: Joi.boolean().required(),
    maxSubstituteDays: Joi.number().min(0).required(),
    requireApproval: Joi.boolean().required()
  }).optional(),
  contractStatus: Joi.object({
    types: Joi.array().items(
      Joi.string().valid('Full-time', 'Part-time', 'Contract', 'Probation')
    ).required(),
    featureAccessByStatus: Joi.object().pattern(
      Joi.string(),
      Joi.array().items(Joi.string())
    ).required()
  }).optional()
});

export const feeStructureSchema = Joi.object({
  userId: Joi.string().optional(),
  gradeTiers: Joi.array().items(
    Joi.object({
      gradeLevel: Joi.string().required(),
      tuitionFee: Joi.number().min(0).required(),
      admissionFee: Joi.number().min(0).required(),
      otherFees: Joi.array().items(
        Joi.object({
          name: Joi.string().required(),
          amount: Joi.number().min(0).required(),
          mandatory: Joi.boolean().required()
        })
      ).optional()
    })
  ).optional(),
  siblingDiscount: Joi.object({
    enabled: Joi.boolean().required(),
    discountPercentage: Joi.number().min(0).max(100).required(),
    applicableFrom: Joi.string().valid('second', 'third').required()
  }).optional(),
  scholarships: Joi.array().items(
    Joi.object({
      id: Joi.string().required(),
      name: Joi.string().required(),
      type: Joi.string().valid('merit', 'need-based', 'staff-children', 'sports', 'other').required(),
      discountPercentage: Joi.number().min(0).max(100).required(),
      maxRecipients: Joi.number().min(0).required(),
      requireApproval: Joi.boolean().required(),
      criteria: Joi.string().required()
    })
  ).optional(),
  paymentPlans: Joi.object({
    enabled: Joi.boolean().required(),
    allowedInstallments: Joi.array().items(Joi.number().min(1)).required(),
    installmentFee: Joi.number().min(0).required(),
    latePaymentPenalty: Joi.number().min(0).required()
  }).optional(),
  earlyPayment: Joi.object({
    enabled: Joi.boolean().required(),
    discountPercentage: Joi.number().min(0).max(100).required(),
    deadlineDate: Joi.date().required()
  }).optional()
});

export const gradeManagementSchema = Joi.object({
  userId: Joi.string().optional(),
  gradingPeriods: Joi.array().items(
    Joi.object({
      id: Joi.string().required(),
      name: Joi.string().required(),
      startDate: Joi.date().required(),
      endDate: Joi.date().greater(Joi.ref('startDate')).required(),
      lockDate: Joi.date().required(),
      allowLateSubmission: Joi.boolean().required()
    })
  ).optional(),
  gradeChangePolicy: Joi.object({
    requireJustification: Joi.boolean().required(),
    requireApproval: Joi.boolean().required(),
    allowedDaysAfterPublication: Joi.number().min(0).required()
  }).optional(),
  submissionRequirements: Joi.object({
    minStudentsPercentage: Joi.number().min(0).max(100).required(),
    requireAllAssignments: Joi.boolean().required()
  }).optional(),
  parentVisibility: Joi.object({
    delayPublication: Joi.boolean().required(),
    requireAdminApproval: Joi.boolean().required(),
    autoPublishAfterDays: Joi.number().min(0).required()
  }).optional()
});

export const attendancePolicySchema = Joi.object({
  userId: Joi.string().optional(),
  truancyThresholds: Joi.object({
    consecutiveAbsences: Joi.number().min(1).required(),
    absencePercentage: Joi.number().min(0).max(100).required(),
    alertRecipients: Joi.array().items(
      Joi.string().valid('admin', 'teacher', 'parent')
    ).required()
  }).optional(),
  excusedAbsences: Joi.object({
    whoCanMark: Joi.array().items(
      Joi.string().valid('teacher', 'admin')
    ).required(),
    requireDocumentation: Joi.boolean().required(),
    validReasons: Joi.array().items(Joi.string()).required()
  }).optional(),
  lateArrival: Joi.object({
    gracePeriodMinutes: Joi.number().min(0).required(),
    markAsLate: Joi.boolean().required(),
    countAsAbsent: Joi.boolean().required()
  }).optional(),
  correctionWindow: Joi.object({
    allowCorrections: Joi.boolean().required(),
    correctionDays: Joi.number().min(0).required(),
    requireJustification: Joi.boolean().required()
  }).optional()
});

export const visualBrandingSchema = Joi.object({
  userId: Joi.string().optional(),
  visualCustomization: Joi.object({
    primaryColor: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/).required(),
    secondaryColor: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/).required(),
    logoUrl: Joi.string().uri().allow('').optional(),
    faviconUrl: Joi.string().uri().allow('').optional(),
    loginBackgroundUrl: Joi.string().uri().allow('').optional()
  }).optional(),
  schoolInfo: Joi.object({
    name: Joi.string().required(),
    motto: Joi.string().allow('').optional(),
    address: Joi.string().allow('').optional(),
    phone: Joi.string().allow('').optional(),
    email: Joi.string().email().allow('').optional(),
    website: Joi.string().uri().allow('').optional(),
    established: Joi.number().min(1800).max(new Date().getFullYear()).optional()
  }).optional(),
  dashboardCustomization: Joi.object({
    welcomeMessage: Joi.string().required(),
    schoolImages: Joi.array().items(Joi.string().uri()).optional(),
    roleBasedWidgets: Joi.object().pattern(
      Joi.string(),
      Joi.array().items(Joi.string())
    ).optional()
  }).optional()
});

export const calculateFeeSchema = Joi.object({
  gradeLevel: Joi.string().required(),
  siblingCount: Joi.number().min(1).required(),
  scholarshipId: Joi.string().optional()
});

export const checkTruancySchema = Joi.object({
  studentId: Joi.string().required(),
  absenceData: Joi.object({
    consecutiveAbsences: Joi.number().min(0).required(),
    totalAbsences: Joi.number().min(0).required(),
    totalDays: Joi.number().min(1).required()
  }).required()
});
