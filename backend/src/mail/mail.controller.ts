import { Controller, Get } from '@nestjs/common';
import { MailService } from './mail.service';

@Controller('mail')
export class MailController {
  constructor(
    private readonly mailService: MailService,
  ) {}

  @Get('test')
  async test() {
    await this.mailService.sendTestEmail(
      'klgwngon@gmail.com',
    );

    return {
      message: 'Email sent',
    };
  }
}
