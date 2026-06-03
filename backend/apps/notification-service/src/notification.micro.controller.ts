import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { NOTIFICATION_PATTERNS } from '../../../libs/shared/src/patterns';
import { NotificationsService } from '../../../src/notifications/notifications.service';

@Controller()
export class NotificationMicroController {
  constructor(private service: NotificationsService) {}

  @MessagePattern(NOTIFICATION_PATTERNS.SEND_EMAIL)
  sendEmail(@Payload() data: { to: string; subject: string; html: string }) {
    return this.service.sendEmail(data.to, data.subject, data.html);
  }

  @MessagePattern(NOTIFICATION_PATTERNS.SEND_PASSWORD_RESET)
  sendPasswordReset(@Payload() data: { to: string; name: string; resetUrl: string }) {
    return this.service.sendPasswordReset(data.to, data.name, data.resetUrl);
  }

  @MessagePattern(NOTIFICATION_PATTERNS.SEND_INSPECTION)
  sendInspection(@Payload() data: { to: string; serialNumber: string; date: string; time: string }) {
    return this.service.sendInspectionNotification(data.to, data.serialNumber, data.date, data.time);
  }

  @MessagePattern(NOTIFICATION_PATTERNS.SEND_MAINTENANCE)
  sendMaintenance(@Payload() data: { to: string; serialNumber: string; action: string }) {
    return this.service.sendMaintenanceNotification(data.to, data.serialNumber, data.action);
  }

  @MessagePattern(NOTIFICATION_PATTERNS.SEND_REMINDER)
  sendReminder(@Payload() data: { to: string; serialNumber: string; daysRemaining: number }) {
    return this.service.sendReminder(data.to, data.serialNumber, data.daysRemaining);
  }

  @MessagePattern(NOTIFICATION_PATTERNS.SEND_TEST)
  sendTest(@Payload() email: string) {
    return this.service.sendTestEmail(email);
  }

  @MessagePattern(NOTIFICATION_PATTERNS.SEND_POLICE_EXPIRED)
  sendPoliceExpired(@Payload() data: any) {
    return this.service.sendPoliceExpiredAlert(data);
  }
}
