import { queueManager, EmailJob } from './queueManager';

interface EmailTemplate {
  subject: string;
  html: string;
  text?: string;
}

interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  template?: string;
  variables?: Record<string, any>;
  attachments?: Array<{
    filename: string;
    content: Buffer | string;
    contentType?: string;
  }>;
  cc?: string | string[];
  bcc?: string | string[];
  replyTo?: string;
  priority?: 'high' | 'normal' | 'low';
}

// Email templates
const EMAIL_TEMPLATES: Record<string, (vars: any) => EmailTemplate> = {
  welcome: (vars) => ({
    subject: `Welcome to ${vars.schoolName}!`,
    html: `
      <h1>Welcome, ${vars.userName}!</h1>
      <p>Your account has been created successfully.</p>
      <p><strong>Email:</strong> ${vars.email}</p>
      <p><strong>Role:</strong> ${vars.role}</p>
      <p>Please log in to access your dashboard.</p>
      <a href="${vars.loginUrl}">Login Now</a>
    `,
  }),

  passwordReset: (vars) => ({
    subject: 'Password Reset Request',
    html: `
      <h1>Password Reset</h1>
      <p>Hi ${vars.userName},</p>
      <p>You requested a password reset. Click the link below to reset your password:</p>
      <a href="${vars.resetUrl}">Reset Password</a>
      <p>This link will expire in ${vars.expiryMinutes} minutes.</p>
      <p>If you didn't request this, please ignore this email.</p>
    `,
  }),

  gradePublished: (vars) => ({
    subject: `New Grades Published - ${vars.courseName}`,
    html: `
      <h1>Grades Published</h1>
      <p>Hi ${vars.parentName || vars.studentName},</p>
      <p>New grades have been published for <strong>${vars.courseName}</strong>.</p>
      <p><strong>Student:</strong> ${vars.studentName}</p>
      <p><strong>Grade:</strong> ${vars.grade}</p>
      <p><strong>Teacher:</strong> ${vars.teacherName}</p>
      <p>Log in to view the full report card.</p>
      <a href="${vars.dashboardUrl}">View Dashboard</a>
    `,
  }),

  attendanceAlert: (vars) => ({
    subject: `Attendance Alert - ${vars.studentName}`,
    html: `
      <h1>Attendance Alert</h1>
      <p>Hi ${vars.parentName},</p>
      <p>This is to inform you that <strong>${vars.studentName}</strong> has been marked absent for ${vars.absenceCount} consecutive days.</p>
      <p><strong>Last Attendance Date:</strong> ${vars.lastAttendanceDate}</p>
      <p><strong>Total Absences This Month:</strong> ${vars.monthlyAbsences}</p>
      <p>Please contact the school if you have any questions.</p>
    `,
  }),

  paymentReminder: (vars) => ({
    subject: `Payment Reminder - ${vars.feeType}`,
    html: `
      <h1>Payment Reminder</h1>
      <p>Hi ${vars.parentName},</p>
      <p>This is a reminder that payment for <strong>${vars.feeType}</strong> is due soon.</p>
      <p><strong>Amount Due:</strong> ${vars.currency}${vars.amount}</p>
      <p><strong>Due Date:</strong> ${vars.dueDate}</p>
      <p>Please make your payment before the due date to avoid late fees.</p>
      <a href="${vars.paymentUrl}">Pay Now</a>
    `,
  }),

  paymentConfirmation: (vars) => ({
    subject: 'Payment Confirmation',
    html: `
      <h1>Payment Confirmation</h1>
      <p>Hi ${vars.parentName},</p>
      <p>Thank you! Your payment has been received.</p>
      <p><strong>Payment ID:</strong> ${vars.paymentId}</p>
      <p><strong>Amount:</strong> ${vars.currency}${vars.amount}</p>
      <p><strong>Fee Type:</strong> ${vars.feeType}</p>
      <p><strong>Date:</strong> ${vars.paymentDate}</p>
      <p>A receipt has been attached to this email.</p>
    `,
  }),

  atRiskAlert: (vars) => ({
    subject: `At-Risk Student Alert - ${vars.studentName}`,
    html: `
      <h1>At-Risk Student Alert</h1>
      <p>Hi ${vars.counselorName},</p>
      <p>Our AI system has identified <strong>${vars.studentName}</strong> as at-risk based on recent data:</p>
      <ul>
        <li><strong>Risk Score:</strong> ${vars.riskScore}/100</li>
        <li><strong>Attendance Rate:</strong> ${vars.attendanceRate}%</li>
        <li><strong>Grade Average:</strong> ${vars.gradeAverage}</li>
        <li><strong>Behavior Incidents:</strong> ${vars.behaviorIncidents}</li>
      </ul>
      <p><strong>Recommended Actions:</strong></p>
      <ul>
        ${vars.recommendations.map((r: string) => `<li>${r}</li>`).join('')}
      </ul>
      <p>Please schedule an intervention meeting with the student and parents.</p>
      <a href="${vars.interventionUrl}">View Full Report</a>
    `,
  }),

  reportReady: (vars) => ({
    subject: `Report Ready - ${vars.reportName}`,
    html: `
      <h1>Report Ready</h1>
      <p>Hi ${vars.userName},</p>
      <p>Your requested report <strong>${vars.reportName}</strong> is ready.</p>
      <p><strong>Generated:</strong> ${vars.generatedAt}</p>
      <p><strong>Report Type:</strong> ${vars.reportType}</p>
      <p>Download the report using the link below:</p>
      <a href="${vars.downloadUrl}">Download Report</a>
      <p>This link will expire in 7 days.</p>
    `,
  }),

  emergencyAlert: (vars) => ({
    subject: `EMERGENCY ALERT - ${vars.schoolName}`,
    html: `
      <h1 style="color: red;">EMERGENCY ALERT</h1>
      <p><strong>Alert Type:</strong> ${vars.alertType}</p>
      <p><strong>Message:</strong> ${vars.message}</p>
      <p><strong>Time:</strong> ${vars.timestamp}</p>
      <p><strong>Location:</strong> ${vars.location || 'School Campus'}</p>
      ${vars.instructions ? `<p><strong>Instructions:</strong> ${vars.instructions}</p>` : ''}
      <p>Please follow school protocols and stay safe.</p>
    `,
  }),
};

export class EmailService {
  private fromEmail: string;
  private fromName: string;

  constructor() {
    this.fromEmail = process.env.FROM_EMAIL || 'noreply@smartbase.com';
    this.fromName = process.env.FROM_NAME || 'SmartBase';
  }

  // Send email using template
  async sendTemplateEmail(
    templateName: string,
    to: string | string[],
    variables: Record<string, any>,
    options?: Partial<SendEmailOptions>
  ): Promise<void> {
    const template = EMAIL_TEMPLATES[templateName];
    if (!template) {
      throw new Error(`Email template '${templateName}' not found`);
    }

    const { subject, html, text } = template(variables);

    await this.sendEmail({
      to,
      subject,
      html,
      text,
      ...options,
    });
  }

  // Send custom email
  async sendEmail(options: SendEmailOptions): Promise<void> {
    const emailJob: EmailJob = {
      to: Array.isArray(options.to) ? options.to : [options.to],
      subject: options.subject,
      html: options.html || '',
      attachments: options.attachments,
    };

    // Add priority to queue
    const priority = options.priority === 'high' ? 1 : options.priority === 'low' ? 10 : 5;

    await queueManager.sendEmail(emailJob, priority);
  }

  // Send welcome email with temporary credentials
  async sendWelcomeEmail(email: string, firstName: string, temporaryPassword: string): Promise<void> {
    const subject = 'Welcome to SmartBase - Your Account Details';
    const html = `
      <h1>Welcome to SmartBase, ${firstName}!</h1>
      <p>Your account has been created by your administrator.</p>
      <p><strong>Login Email:</strong> ${email}</p>
      <p><strong>Temporary Password:</strong> ${temporaryPassword}</p>
      <p>Please login and change your password immediately for security purposes.</p>
      <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/login">Login Now</a>
      <p>If you have any questions, please contact your administrator.</p>
    `;

    await this.sendEmail({ to: email, subject, html });
  }

  // Send password reset by admin email
  async sendPasswordResetByAdminEmail(email: string, firstName: string, temporaryPassword: string): Promise<void> {
    const subject = 'Your Password Has Been Reset';
    const html = `
      <h1>Password Reset, ${firstName}</h1>
      <p>Your password has been reset by an administrator.</p>
      <p><strong>New Temporary Password:</strong> ${temporaryPassword}</p>
      <p>Please login and change your password immediately for security purposes.</p>
      <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/login">Login Now</a>
      <p>If you didn't request this, please contact your administrator immediately.</p>
    `;

    await this.sendEmail({ to: email, subject, html });
  }

  // Send verification email
  async sendVerificationEmail(email: string, token: string): Promise<void> {
    const subject = 'Verify Your Email';
    const verifyUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-email?token=${token}`;
    const html = `
      <h1>Email Verification</h1>
      <p>Please verify your email address by clicking the link below:</p>
      <a href="${verifyUrl}">Verify Email</a>
      <p>This link will expire in 24 hours.</p>
      <p>If you didn't create this account, please ignore this email.</p>
    `;

    await this.sendEmail({ to: email, subject, html });
  }

  // Send password reset email
  async sendPasswordResetEmail(email: string, token: string): Promise<void> {
    const subject = 'Password Reset Request';
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${token}`;
    const html = `
      <h1>Password Reset</h1>
      <p>You requested a password reset. Click the link below to reset your password:</p>
      <a href="${resetUrl}">Reset Password</a>
      <p>This link will expire in 1 hour.</p>
      <p>If you didn't request this, please ignore this email.</p>
    `;

    await this.sendEmail({ to: email, subject, html });
  }

  // Send bulk emails (e.g., newsletters, announcements)
  async sendBulkEmail(
    recipients: Array<{ email: string; variables?: Record<string, any> }>,
    template: string,
    commonVariables?: Record<string, any>
  ): Promise<void> {
    const promises = recipients.map((recipient) =>
      this.sendTemplateEmail(template, recipient.email, {
        ...commonVariables,
        ...recipient.variables,
      })
    );

    await Promise.all(promises);
  }

  // Send welcome email
  async sendWelcomeEmail(
    email: string,
    userName: string,
    role: string,
    schoolName: string,
    loginUrl: string
  ): Promise<void> {
    await this.sendTemplateEmail('welcome', email, {
      userName,
      email,
      role,
      schoolName,
      loginUrl,
    });
  }

  // Send password reset email
  async sendPasswordResetEmail(
    email: string,
    userName: string,
    resetUrl: string,
    expiryMinutes: number = 60
  ): Promise<void> {
    await this.sendTemplateEmail('passwordReset', email, {
      userName,
      resetUrl,
      expiryMinutes,
    }, { priority: 'high' });
  }

  // Send grade published notification
  async sendGradePublishedEmail(
    recipientEmail: string,
    studentName: string,
    courseName: string,
    grade: string,
    teacherName: string,
    dashboardUrl: string,
    parentName?: string
  ): Promise<void> {
    await this.sendTemplateEmail('gradePublished', recipientEmail, {
      studentName,
      courseName,
      grade,
      teacherName,
      dashboardUrl,
      parentName,
    });
  }

  // Send attendance alert
  async sendAttendanceAlertEmail(
    parentEmail: string,
    parentName: string,
    studentName: string,
    absenceCount: number,
    lastAttendanceDate: string,
    monthlyAbsences: number
  ): Promise<void> {
    await this.sendTemplateEmail('attendanceAlert', parentEmail, {
      parentName,
      studentName,
      absenceCount,
      lastAttendanceDate,
      monthlyAbsences,
    }, { priority: 'high' });
  }

  // Send payment reminder
  async sendPaymentReminderEmail(
    parentEmail: string,
    parentName: string,
    feeType: string,
    amount: number,
    currency: string,
    dueDate: string,
    paymentUrl: string
  ): Promise<void> {
    await this.sendTemplateEmail('paymentReminder', parentEmail, {
      parentName,
      feeType,
      amount,
      currency,
      dueDate,
      paymentUrl,
    });
  }

  // Send payment confirmation
  async sendPaymentConfirmationEmail(
    parentEmail: string,
    parentName: string,
    paymentId: string,
    amount: number,
    currency: string,
    feeType: string,
    paymentDate: string
  ): Promise<void> {
    await this.sendTemplateEmail('paymentConfirmation', parentEmail, {
      parentName,
      paymentId,
      amount,
      currency,
      feeType,
      paymentDate,
    });
  }

  // Send at-risk student alert
  async sendAtRiskAlertEmail(
    counselorEmail: string,
    counselorName: string,
    studentName: string,
    riskScore: number,
    attendanceRate: number,
    gradeAverage: number,
    behaviorIncidents: number,
    recommendations: string[],
    interventionUrl: string
  ): Promise<void> {
    await this.sendTemplateEmail('atRiskAlert', counselorEmail, {
      counselorName,
      studentName,
      riskScore,
      attendanceRate,
      gradeAverage,
      behaviorIncidents,
      recommendations,
      interventionUrl,
    }, { priority: 'high' });
  }

  // Send report ready notification
  async sendReportReadyEmail(
    userEmail: string,
    userName: string,
    reportName: string,
    reportType: string,
    downloadUrl: string,
    generatedAt: string
  ): Promise<void> {
    await this.sendTemplateEmail('reportReady', userEmail, {
      userName,
      reportName,
      reportType,
      downloadUrl,
      generatedAt,
    });
  }

  // Send emergency alert
  async sendEmergencyAlertEmail(
    recipients: string[],
    schoolName: string,
    alertType: string,
    message: string,
    location?: string,
    instructions?: string
  ): Promise<void> {
    const timestamp = new Date().toLocaleString();

    const promises = recipients.map((email) =>
      this.sendTemplateEmail('emergencyAlert', email, {
        schoolName,
        alertType,
        message,
        timestamp,
        location,
        instructions,
      }, { priority: 'high' })
    );

    await Promise.all(promises);
  }

  // Get email statistics (from queue)
  async getEmailStats(): Promise<any> {
    return await queueManager.getQueueStats('email' as any);
  }
}

export const emailService = new EmailService();
