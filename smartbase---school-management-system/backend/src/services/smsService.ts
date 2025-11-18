import { queueManager, SMSJob } from './queueManager';

interface SendSMSOptions {
  to: string | string[];
  message: string;
  priority?: 'high' | 'normal' | 'low';
  scheduledAt?: Date;
}

export class SMSService {
  private fromNumber: string;
  private maxLength: number = 160; // Standard SMS length

  constructor() {
    this.fromNumber = process.env.TWILIO_PHONE_NUMBER || '+1234567890';
  }

  // Send SMS
  async sendSMS(options: SendSMSOptions): Promise<void> {
    const { to, message, priority = 'normal' } = options;

    // Validate message length
    if (message.length > this.maxLength) {
      console.warn(`SMS message truncated from ${message.length} to ${this.maxLength} characters`);
    }

    const truncatedMessage = message.substring(0, this.maxLength);

    const smsJob: SMSJob = {
      to: Array.isArray(to) ? to : [to],
      message: truncatedMessage,
    };

    const priorityLevel = priority === 'high' ? 1 : priority === 'low' ? 10 : 5;

    await queueManager.sendSMS(smsJob, priorityLevel);
  }

  // Send bulk SMS
  async sendBulkSMS(recipients: string[], message: string): Promise<void> {
    const promises = recipients.map((phone) =>
      this.sendSMS({ to: phone, message })
    );

    await Promise.all(promises);
  }

  // Send attendance alert SMS
  async sendAttendanceAlertSMS(
    parentPhone: string,
    studentName: string,
    absenceCount: number
  ): Promise<void> {
    const message = `Alert: ${studentName} has been absent for ${absenceCount} days. Please contact the school.`;
    await this.sendSMS({ to: parentPhone, message, priority: 'high' });
  }

  // Send payment reminder SMS
  async sendPaymentReminderSMS(
    parentPhone: string,
    feeType: string,
    amount: number,
    currency: string,
    dueDate: string
  ): Promise<void> {
    const message = `Payment Reminder: ${feeType} - ${currency}${amount} due on ${dueDate}. Pay at: [LINK]`;
    await this.sendSMS({ to: parentPhone, message });
  }

  // Send emergency alert SMS
  async sendEmergencyAlertSMS(
    recipients: string[],
    alertType: string,
    message: string
  ): Promise<void> {
    const smsMessage = `EMERGENCY: ${alertType} - ${message}`;
    await this.sendBulkSMS(recipients, smsMessage);
  }

  // Send verification code SMS
  async sendVerificationCodeSMS(phone: string, code: string): Promise<void> {
    const message = `Your verification code is: ${code}. Valid for 10 minutes.`;
    await this.sendSMS({ to: phone, message, priority: 'high' });
  }

  // Send password reset code SMS
  async sendPasswordResetCodeSMS(phone: string, code: string): Promise<void> {
    const message = `Your password reset code is: ${code}. Do not share this code.`;
    await this.sendSMS({ to: phone, message, priority: 'high' });
  }

  // Send grade published SMS
  async sendGradePublishedSMS(
    parentPhone: string,
    studentName: string,
    courseName: string,
    grade: string
  ): Promise<void> {
    const message = `${studentName}'s ${courseName} grade: ${grade}. Login to view full report.`;
    await this.sendSMS({ to: parentPhone, message });
  }

  // Send appointment reminder SMS
  async sendAppointmentReminderSMS(
    phone: string,
    appointmentType: string,
    date: string,
    time: string
  ): Promise<void> {
    const message = `Reminder: ${appointmentType} on ${date} at ${time}. Please confirm or reschedule.`;
    await this.sendSMS({ to: phone, message });
  }

  // Get SMS statistics
  async getSMSStats(): Promise<any> {
    return await queueManager.getQueueStats('sms' as any);
  }

  // Format phone number (E.164 format)
  formatPhoneNumber(phone: string, countryCode: string = '+1'): string {
    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, '');

    // Add country code if not present
    if (!cleaned.startsWith(countryCode.replace('+', ''))) {
      return `${countryCode}${cleaned}`;
    }

    return `+${cleaned}`;
  }

  // Validate phone number
  isValidPhoneNumber(phone: string): boolean {
    // Basic validation for E.164 format
    const cleaned = phone.replace(/\D/g, '');
    return cleaned.length >= 10 && cleaned.length <= 15;
  }
}

export const smsService = new SMSService();
