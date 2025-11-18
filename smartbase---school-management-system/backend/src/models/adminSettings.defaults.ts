import { SchoolAdminSettings } from './adminSettings.types';

export const getDefaultAdminSettings = (schoolId: string, createdBy: string): SchoolAdminSettings => {
  const now = new Date();
  
  return {
    schoolId,
    createdAt: now,
    updatedAt: now,
    createdBy,
    
    userAccountControls: {
      studentManagement: {
        batchEnrollment: {
          enabled: true,
          csvTemplate: '/templates/student-batch-enrollment.csv',
          maxBatchSize: 100,
          autoClassAssignment: false
        },
        promotionSystem: {
          enabled: true,
          promotionPeriod: {
            startDate: new Date(now.getFullYear(), 5, 1),
            endDate: new Date(now.getFullYear(), 5, 30)
          },
          autoPromotionRules: false,
          requireApproval: true
        },
        transferWorkflow: {
          statuses: ['transferred', 'graduated', 'withdrawn'],
          archiveAfterDays: 365,
          requireDocuments: ['Transfer Certificate', 'Clearance Form']
        },
        duplicateDetection: {
          enabled: true,
          checkFields: ['name', 'dob', 'email'],
          similarityThreshold: 0.85
        },
        studentStatuses: ['Active', 'Suspended', 'On Leave', 'Expelled', 'Graduated'],
        parentLinking: {
          requireApproval: true,
          verificationMethod: 'email',
          maxParentsPerStudent: 2
        }
      },
      teacherManagement: {
        subjectAssignment: {
          restrictByQualification: false,
          allowMultipleSubjects: true,
          maxSubjectsPerTeacher: 5
        },
        classAssignment: {
          maxClassesPerTeacher: 6,
          maxStudentsPerTeacher: 150,
          allowMultipleGrades: true
        },
        substituteTeacher: {
          enabled: true,
          maxSubstituteDays: 30,
          requireApproval: true
        },
        contractStatus: {
          types: ['Full-time', 'Part-time', 'Contract', 'Probation'],
          featureAccessByStatus: {
            'Full-time': ['all'],
            'Part-time': ['grades', 'attendance', 'assignments'],
            'Contract': ['grades', 'attendance'],
            'Probation': ['grades', 'attendance']
          }
        }
      },
      parentAccounts: {
        multiChildLinking: {
          enabled: true,
          maxChildren: 5,
          separatePermissions: true
        },
        accessLevels: {
          viewGrades: true,
          communicateWithTeachers: true,
          makePayments: true,
          viewAttendance: true,
          downloadReports: true
        },
        notificationPreferences: {
          grades: true,
          attendance: true,
          announcements: true,
          events: true,
          payments: true,
          disciplinary: true
        }
      },
      registrationOperators: {
        enrollmentPeriod: {
          enabled: false,
          startDate: new Date(now.getFullYear(), 0, 1),
          endDate: new Date(now.getFullYear(), 2, 31),
          allowOutsidePeriod: true
        },
        paymentRecording: {
          requireApprovalAbove: 5000,
          allowRefunds: true,
          maxRefundAmount: 10000
        },
        documentVerification: {
          requiredDocuments: ['Birth Certificate', 'Previous School Records'],
          allowSkip: false
        },
        feeWaiver: {
          maxDiscountPercentage: 10,
          requireJustification: true,
          requireApproval: true
        }
      }
    },
    
    academicAdministration: {
      gradeManagement: {
        gradingPeriods: [
          {
            id: 'term1',
            name: 'First Term',
            startDate: new Date(now.getFullYear(), 8, 1),
            endDate: new Date(now.getFullYear(), 11, 15),
            lockDate: new Date(now.getFullYear(), 11, 20),
            allowLateSubmission: false
          },
          {
            id: 'term2',
            name: 'Second Term',
            startDate: new Date(now.getFullYear() + 1, 0, 5),
            endDate: new Date(now.getFullYear() + 1, 3, 15),
            lockDate: new Date(now.getFullYear() + 1, 3, 20),
            allowLateSubmission: false
          },
          {
            id: 'term3',
            name: 'Third Term',
            startDate: new Date(now.getFullYear() + 1, 4, 1),
            endDate: new Date(now.getFullYear() + 1, 6, 15),
            lockDate: new Date(now.getFullYear() + 1, 6, 20),
            allowLateSubmission: false
          }
        ],
        gradeChangePolicy: {
          requireJustification: true,
          requireApproval: true,
          allowedDaysAfterPublication: 7
        },
        submissionRequirements: {
          minStudentsPercentage: 90,
          requireAllAssignments: false
        },
        parentVisibility: {
          delayPublication: true,
          requireAdminApproval: true,
          autoPublishAfterDays: 3
        }
      },
      classSections: {
        classSizeLimits: {
          minStudents: 15,
          maxStudents: 40,
          alertThreshold: 35
        },
        teacherClassRatios: {
          minStudentsPerTeacher: 10,
          maxStudentsPerTeacher: 40
        },
        prerequisites: {
          enforcePrerequisites: false,
          prerequisiteRules: []
        }
      },
      attendancePolicy: {
        truancyThresholds: {
          consecutiveAbsences: 3,
          absencePercentage: 20,
          alertRecipients: ['admin', 'teacher', 'parent']
        },
        excusedAbsences: {
          whoCanMark: ['teacher', 'admin'],
          requireDocumentation: true,
          validReasons: ['Medical', 'Family Emergency', 'Religious Observance', 'School Activity']
        },
        lateArrival: {
          gracePeriodMinutes: 10,
          markAsLate: true,
          countAsAbsent: false
        },
        correctionWindow: {
          allowCorrections: true,
          correctionDays: 7,
          requireJustification: true
        }
      }
    },
    
    financialControls: {
      feeStructure: {
        gradeTiers: [],
        siblingDiscount: {
          enabled: true,
          discountPercentage: 10,
          applicableFrom: 'second'
        },
        scholarships: [],
        paymentPlans: {
          enabled: true,
          allowedInstallments: [2, 3, 4],
          installmentFee: 50,
          latePaymentPenalty: 100
        },
        earlyPayment: {
          enabled: true,
          discountPercentage: 5,
          deadlineDate: new Date(now.getFullYear(), 8, 30)
        }
      },
      paymentMonitoring: {
        outstandingBalanceAlerts: {
          enabled: true,
          reminderDays: [7, 3, 0, -7, -14],
          escalationDays: 30,
          reminderChannels: ['email', 'sms', 'app']
        },
        paymentApproval: {
          requireForPartialPayment: false,
          requireForRefund: true,
          requireForAdjustment: true,
          approvalThreshold: 1000
        },
        reconciliation: {
          dailyReportEnabled: true,
          reportRecipients: ['admin@school.com'],
          autoGenerateTime: '18:00'
        },
        receiptTemplate: {
          includeLogo: true,
          includeTerms: true,
          customFooter: 'Thank you for your payment',
          receiptNumberFormat: 'RCP-{YEAR}-{NUMBER}'
        }
      },
      reporting: {
        revenueTracking: {
          breakdownBy: ['feeType', 'paymentMethod', 'gradeLevel', 'month'],
          compareYearOverYear: true
        },
        defaulterTracking: {
          gracePeriodDays: 30,
          includeInReport: true,
          autoSuspendAccess: false
        },
        projections: {
          enabled: true,
          basedOnPreviousYears: 2
        }
      }
    },
    
    branding: {
      visual: {
        visualCustomization: {
          primaryColor: '#1976d2',
          secondaryColor: '#dc004e',
          logoUrl: '',
          faviconUrl: '',
          loginBackgroundUrl: ''
        },
        schoolInfo: {
          name: 'School Name',
          motto: 'Excellence in Education',
          address: '',
          phone: '',
          email: '',
          website: '',
          established: now.getFullYear()
        },
        dashboardCustomization: {
          welcomeMessage: 'Welcome to our School Management System',
          schoolImages: [],
          roleBasedWidgets: {
            admin: ['statistics', 'recentActivities', 'announcements', 'quickActions'],
            teacher: ['myClasses', 'attendance', 'grades', 'announcements'],
            student: ['myGrades', 'attendance', 'assignments', 'timetable'],
            parent: ['childrenOverview', 'payments', 'announcements', 'communications']
          }
        }
      },
      communicationTemplates: {
        emailSignature: {
          enabled: true,
          template: 'Best regards,\n{SCHOOL_NAME}\n{SCHOOL_CONTACT}'
        },
        smsTemplates: [
          {
            id: 'absent-alert',
            name: 'Absent Alert',
            category: 'Attendance',
            template: 'Dear Parent, {STUDENT_NAME} was marked absent on {DATE}. Please contact school if this is in error.',
            variables: ['STUDENT_NAME', 'DATE']
          },
          {
            id: 'payment-reminder',
            name: 'Payment Reminder',
            category: 'Finance',
            template: 'Reminder: Fee payment of {AMOUNT} is due on {DUE_DATE} for {STUDENT_NAME}.',
            variables: ['AMOUNT', 'DUE_DATE', 'STUDENT_NAME']
          }
        ],
        announcementCategories: [
          { name: 'Academic', color: '#2196f3', priority: 'normal', icon: 'school' },
          { name: 'Administrative', color: '#ff9800', priority: 'normal', icon: 'info' },
          { name: 'Events', color: '#4caf50', priority: 'normal', icon: 'event' },
          { name: 'Urgent', color: '#f44336', priority: 'urgent', icon: 'warning' }
        ]
      },
      documentTemplates: {
        reportCard: {
          templateUrl: '/templates/report-card-default.html',
          includePhoto: true,
          includeAttendance: true,
          includeRemarks: true,
          customFields: []
        },
        studentIdCard: {
          templateUrl: '/templates/id-card-default.html',
          fields: ['name', 'class', 'rollNumber', 'bloodGroup', 'emergencyContact'],
          includeBarcode: true,
          includePhoto: true
        },
        certificates: [
          {
            type: 'Transfer Certificate',
            templateUrl: '/templates/transfer-certificate.html',
            signatories: [
              { name: 'Principal', designation: 'Principal', signatureUrl: '' }
            ]
          }
        ]
      }
    },
    
    communicationControls: {
      messagingRules: {
        parentTeacher: {
          allowDirectMessages: true,
          requireModeration: false,
          moderators: []
        },
        studentTeacher: {
          enabled: true,
          availabilityHours: {
            start: '08:00',
            end: '18:00'
          },
          restrictOutsideHours: true
        },
        classGroupChats: {
          autoCreate: true,
          teacherAsModerator: true,
          allowStudentPosts: true
        }
      },
      announcements: {
        approvalWorkflow: {
          enabled: true,
          requireApprovalFor: ['teacher', 'staff'],
          approvers: []
        },
        targeting: {
          allowGradeSelection: true,
          allowClassSelection: true,
          allowIndividualSelection: true
        },
        scheduling: {
          allowScheduledPosts: true,
          maxScheduleDays: 30
        },
        priorityLevels: {
          urgent: {
            pushNotification: true,
            smsNotification: true
          },
          normal: {
            pushNotification: true,
            emailNotification: true
          },
          low: {
            inAppOnly: true,
            digestEmail: true
          }
        }
      },
      automatedNotifications: {
        attendance: {
          enabled: true,
          notifyOnAbsent: true,
          notifyOnLate: true,
          immediateNotification: true
        },
        grades: {
          enabled: true,
          notifyOnPublication: true,
          notifyOnChange: true
        },
        payments: {
          enabled: true,
          reminderDaysBefore: [7, 3, 1],
          reminderDaysAfter: [1, 7, 14]
        },
        events: {
          enabled: true,
          reminderDaysBefore: [7, 1]
        }
      }
    },
    
    documentCompliance: {
      requirements: {
        studentDocuments: [
          {
            name: 'Birth Certificate',
            mandatory: true,
            acceptedFormats: ['pdf', 'jpg', 'png'],
            maxSizeMB: 5,
            expiryTracking: false
          },
          {
            name: 'Immunization Records',
            mandatory: true,
            acceptedFormats: ['pdf', 'jpg', 'png'],
            maxSizeMB: 5,
            expiryTracking: true
          },
          {
            name: 'Previous School Transcripts',
            mandatory: false,
            acceptedFormats: ['pdf'],
            maxSizeMB: 10,
            expiryTracking: false
          }
        ],
        staffDocuments: [
          {
            name: 'Degree Certificate',
            mandatory: true,
            acceptedFormats: ['pdf'],
            expiryTracking: false,
            renewalReminderDays: 0
          },
          {
            name: 'Teaching License',
            mandatory: true,
            acceptedFormats: ['pdf'],
            expiryTracking: true,
            renewalReminderDays: 60
          },
          {
            name: 'Background Check',
            mandatory: true,
            acceptedFormats: ['pdf'],
            expiryTracking: true,
            renewalReminderDays: 30
          }
        ],
        verification: {
          twoStepVerification: true,
          operatorVerifies: true,
          adminApproves: true
        },
        templates: []
      },
      auditTrail: {
        enabled: true,
        logActions: ['create', 'update', 'delete'],
        retention: {
          retentionDays: 1825,
          autoArchive: true
        },
        sensitiveOperations: {
          gradeChanges: true,
          accountDeletion: true,
          paymentModifications: true,
          documentAccess: true
        }
      }
    },
    
    accessSecurity: {
      accessControl: {
        rolePermissions: {
          admin: {
            canView: ['all'],
            canCreate: ['all'],
            canUpdate: ['all'],
            canDelete: ['all']
          },
          teacher: {
            canView: ['own-classes', 'students', 'grades', 'attendance'],
            canCreate: ['assignments', 'grades', 'attendance'],
            canUpdate: ['assignments', 'grades', 'attendance'],
            canDelete: ['assignments']
          },
          parent: {
            canView: ['own-children', 'grades', 'attendance', 'payments'],
            canCreate: ['messages'],
            canUpdate: [],
            canDelete: []
          },
          student: {
            canView: ['own-data', 'grades', 'attendance', 'assignments'],
            canCreate: ['submissions'],
            canUpdate: ['profile'],
            canDelete: []
          },
          operator: {
            canView: ['students', 'registrations', 'payments'],
            canCreate: ['students', 'payments'],
            canUpdate: ['students', 'payments'],
            canDelete: []
          }
        },
        dataIsolation: {
          teachersViewOwnClassesOnly: true,
          parentsViewOwnChildrenOnly: true,
          operatorsNoAcademicAccess: true
        }
      },
      sessionManagement: {
        idleTimeout: {
          enabled: true,
          timeoutMinutes: 30
        },
        singleSession: {
          enforced: false,
          allowMultipleDevices: true
        },
        loginAttempts: {
          maxAttempts: 5,
          lockoutDurationMinutes: 30,
          notifyOnLockout: true
        }
      },
      dataPrivacy: {
        photoConsent: {
          required: true,
          defaultValue: false
        },
        thirdPartySharing: {
          educationAuthorities: true,
          examBoards: true,
          requireConsent: true
        },
        dataExport: {
          restrictToAdmin: true,
          addWatermark: true,
          logExports: true
        }
      }
    },
    
    reportsAnalytics: {
      academicPerformance: {
        enabled: true,
        reports: ['classAverage', 'subjectAnalysis', 'topPerformers', 'gradeDistribution'],
        autoGenerateSchedule: 'weekly'
      },
      attendanceAnalytics: {
        enabled: true,
        reports: ['dailySummary', 'chronicAbsenteeism', 'attendanceTrends'],
        thresholds: {
          chronicAbsenteeismPercentage: 20
        }
      },
      financialReports: {
        enabled: true,
        reports: ['collectionStatus', 'outstandingBalances', 'paymentMethods'],
        agingBrackets: [0, 30, 60, 90]
      },
      userActivity: {
        enabled: true,
        trackMetrics: ['loginFrequency', 'featureUsage', 'engagement']
      }
    },
    
    calendar: {
      settings: {
        academicYear: {
          startDate: new Date(now.getFullYear(), 8, 1),
          endDate: new Date(now.getFullYear() + 1, 5, 30),
          terms: [
            {
              name: 'First Term',
              startDate: new Date(now.getFullYear(), 8, 1),
              endDate: new Date(now.getFullYear(), 11, 15)
            },
            {
              name: 'Second Term',
              startDate: new Date(now.getFullYear() + 1, 0, 5),
              endDate: new Date(now.getFullYear() + 1, 3, 15)
            },
            {
              name: 'Third Term',
              startDate: new Date(now.getFullYear() + 1, 4, 1),
              endDate: new Date(now.getFullYear() + 1, 6, 15)
            }
          ]
        },
        holidays: [],
        eventCategories: [
          { name: 'Exams', color: '#f44336', icon: 'assignment', requiresAttendance: true },
          { name: 'Sports', color: '#4caf50', icon: 'sports', requiresAttendance: true },
          { name: 'Cultural', color: '#9c27b0', icon: 'theater_comedy', requiresAttendance: false },
          { name: 'Holidays', color: '#ff9800', icon: 'event', requiresAttendance: false }
        ],
        eventVisibility: {
          allowGradeSpecific: true,
          allowClassSpecific: true,
          defaultVisibility: 'all'
        }
      },
      examScheduling: {
        timetableManagement: {
          allowOverlapping: false,
          minGapBetweenExams: 1,
          maxExamsPerDay: 2
        },
        conflictDetection: {
          enabled: true,
          alertRecipients: []
        },
        invigilatorAssignment: {
          enabled: true,
          teachersPerHall: 2,
          restrictOwnSubject: true
        }
      }
    },
    
    resourceLibrary: {
      uploadModeration: {
        enabled: true,
        requireApproval: true,
        approvers: []
      },
      featuredResources: {
        enabled: true,
        maxFeatured: 10
      },
      categories: [
        { name: 'Videos', allowedFileTypes: ['mp4', 'avi', 'mov'], icon: 'video_library' },
        { name: 'Documents', allowedFileTypes: ['pdf', 'doc', 'docx'], icon: 'description' },
        { name: 'Presentations', allowedFileTypes: ['ppt', 'pptx'], icon: 'slideshow' },
        { name: 'Images', allowedFileTypes: ['jpg', 'jpeg', 'png', 'gif'], icon: 'image' }
      ],
      storageQuotas: {
        perTeacher: 1024,
        perStudent: 256,
        totalSchool: 10240
      },
      accessControl: {
        gradeFiltering: true,
        downloadLimits: {
          enabled: false,
          maxDownloadsPerDay: 20
        }
      }
    }
  };
};
