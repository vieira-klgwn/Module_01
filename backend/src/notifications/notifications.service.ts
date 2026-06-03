// ============================================================================
// NOTIFICATIONS SERVICE — email sending + scheduled cron jobs
// ============================================================================
import { Injectable, Logger } from '@nestjs/common';
import { MailService } from '../mail/mail.service';
import { PrismaService } from '../prisma/prisma.service';
import { Cron } from '@nestjs/schedule';
import dayjs from 'dayjs';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private prisma: PrismaService,
    private mailService: MailService,
  ) {}

  /** Generic email sender — called by other microservices via TCP */
  async sendEmail(to: string, subject: string, html: string) {
    await this.mailService.send(to, subject, html);
    return { sent: true, to, subject };
  }

  async sendPasswordReset(to: string, name: string, resetUrl: string) {
    await this.mailService.sendPasswordReset(to, name, resetUrl);
    return { sent: true, to };
  }

  async sendInspectionNotification(to: string, serialNumber: string, date: string, time: string) {
    await this.mailService.send(
      to,
      'Inspection Scheduled',
      `<h2>Inspection Scheduled</h2>
       <p>A fire extinguisher inspection has been scheduled.</p>
       <p><strong>Extinguisher:</strong> ${serialNumber}</p>
       <p><strong>Date:</strong> ${date}</p>
       <p><strong>Time:</strong> ${time}</p>`,
    );
    return { sent: true, to };
  }

  async sendMaintenanceNotification(to: string, serialNumber: string, action: string) {
    await this.mailService.send(
      to,
      'Maintenance Recorded',
      `<h2>Maintenance Completed</h2>
       <p>Maintenance has been logged for extinguisher <strong>${serialNumber}</strong>.</p>
       <p><strong>Action:</strong> ${action}</p>`,
    );
    return { sent: true, to };
  }

  async sendReminder(to: string, serialNumber: string, daysRemaining: number) {
    await this.mailService.send(
      to,
      'Fire Extinguisher Expiry Reminder',
      `<h2>Expiry Reminder</h2>
       <p>Your extinguisher <strong>${serialNumber}</strong> will expire in ${daysRemaining} days.</p>
       <p>Please schedule an inspection or maintenance.</p>`,
    );
    return { sent: true, to };
  }

  async sendTestEmail(email: string) {
    await this.mailService.sendTestEmail(email);
    return { sent: true, to: email };
  }

  /** Notify police when admin marks an extinguisher as EXPIRED */
  async sendPoliceExpiredAlert(data: {
    serialNumber: string;
    location: string;
    type: string;
    assignedUser: string;
    expiryDate?: string | null;
  }) {
    const policeEmail = process.env.POLICE_EMAIL || 'klgwnboy@gmail.com';
    await this.mailService.send(
      policeEmail,
      'Non-Compliant Fire Extinguisher — Police Alert',
      `<h2>Expired Fire Extinguisher Report</h2>
       <p>An extinguisher has been marked <strong>EXPIRED</strong> and requires monitoring for non-compliance with fire safety maintenance.</p>
       <ul>
         <li><strong>Serial:</strong> ${data.serialNumber}</li>
         <li><strong>Location:</strong> ${data.location}</li>
         <li><strong>Type:</strong> ${data.type}</li>
         <li><strong>Assigned user:</strong> ${data.assignedUser}</li>
         <li><strong>Expiry date:</strong> ${data.expiryDate ? new Date(data.expiryDate).toLocaleDateString() : 'Not set'}</li>
       </ul>
       <p>Please follow up with the responsible party to ensure compliance.</p>`,
    );
    return { sent: true, to: policeEmail };
  }

  /**
   * CRON JOB — runs every day at 8:00 AM
   * Checks for expired extinguishers and sends reminder emails
   */
  @Cron('0 8 * * *')
  async checkExpirations() {
    this.logger.log('Running expiry check cron job...');

    const extinguishers = await this.prisma.extinguisher.findMany({
      include: { user: true },
    });

    const today = dayjs();

    for (const ext of extinguishers) {
      if (!ext.expiryDate) continue;
      const expiry = dayjs(ext.expiryDate);
      const daysRemaining = expiry.diff(today, 'day');

      // 7-day reminder email
      if (daysRemaining === 7 && !ext.reminderSent && ext.user) {
        await this.sendReminder(ext.user.email, ext.serialNumber, 7);
        await this.prisma.extinguisher.update({
          where: { id: ext.id },
          data: { reminderSent: true },
        });
      }

      // Mark as expired and notify admin
      if (daysRemaining < 0 && ext.status !== 'EXPIRED') {
        await this.prisma.extinguisher.update({
          where: { id: ext.id },
          data: { status: 'EXPIRED' },
        });

        const adminEmail = process.env.ADMIN_EMAIL || process.env.SMTP_USER;
        if (adminEmail) {
          await this.mailService.send(
            adminEmail,
            'Expired Fire Extinguisher Alert',
            `<h2>Expired Extinguisher</h2>
             <p>Serial: ${ext.serialNumber}</p>
             <p>Location: ${ext.location}</p>
             <p>Expired: ${expiry.format('YYYY-MM-DD')}</p>`,
          );
        }
      }
    }

    this.logger.log('Expiry check complete.');
  }

  /**
   * CRON JOB — runs every Monday at 9:00 AM
   * Generates a weekly summary report email to admin
   */
  @Cron('0 9 * * 1')
  async weeklySummary() {
    this.logger.log('Generating weekly summary...');

    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [inspections, maintenance, expired] = await Promise.all([
      this.prisma.inspection.count({ where: { createdAt: { gte: since } } }),
      this.prisma.maintenance.count({ where: { createdAt: { gte: since } } }),
      this.prisma.extinguisher.count({ where: { status: 'EXPIRED' } }),
    ]);

    const adminEmail = process.env.ADMIN_EMAIL || process.env.SMTP_USER;
    if (adminEmail) {
      await this.mailService.send(
        adminEmail,
        'Weekly FEMS Summary',
        `<h2>Weekly Summary</h2>
         <p>Inspections this week: ${inspections}</p>
         <p>Maintenance records: ${maintenance}</p>
         <p>Total expired extinguishers: ${expired}</p>`,
      );
    }
  }
}
