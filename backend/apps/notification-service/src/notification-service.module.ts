import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { NotificationMicroController } from './notification.micro.controller';
import { PrismaModule } from '../../../src/prisma/prisma.module';
import { MailModule } from '../../../src/mail/mail.module';
import { NotificationsService } from '../../../src/notifications/notifications.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    PrismaModule,
    MailModule,
  ],
  controllers: [NotificationMicroController],
  providers: [NotificationsService],
})
export class NotificationServiceModule {}
