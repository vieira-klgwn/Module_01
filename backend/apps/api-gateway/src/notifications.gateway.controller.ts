import { Controller, Get, Inject, Query } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiTags } from '@nestjs/swagger';
import { firstValueFrom } from 'rxjs';
import { NOTIFICATION_PATTERNS } from '../../../libs/shared/src/patterns';
import { SERVICE_TOKENS } from '../../../libs/shared/src/ports';

@ApiTags('Notifications')
@Controller('notifications')
export class NotificationsGatewayController {
  constructor(@Inject(SERVICE_TOKENS.NOTIFICATION) private client: ClientProxy) {}

  /** Test email endpoint — forwards to Notification Service */
  @Get('test')
  sendTest(@Query('email') email: string) {
    const to = email || process.env.SMTP_USER || 'test@example.com';
    return firstValueFrom(this.client.send(NOTIFICATION_PATTERNS.SEND_TEST, to));
  }
}

/** Keep /mail/test working for backward compatibility */
@ApiTags('Mail')
@Controller('mail')
export class MailGatewayController {
  constructor(@Inject(SERVICE_TOKENS.NOTIFICATION) private client: ClientProxy) {}

  @Get('test')
  sendTest(@Query('email') email: string) {
    const to = email || process.env.SMTP_USER || 'test@example.com';
    return firstValueFrom(this.client.send(NOTIFICATION_PATTERNS.SEND_TEST, to));
  }
}
