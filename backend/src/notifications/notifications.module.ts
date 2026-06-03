import { Module } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { MailService } from 'src/mail/mail.service';

@Module({
  providers: [NotificationsService, MailService],
})
export class NotificationsModule {}
