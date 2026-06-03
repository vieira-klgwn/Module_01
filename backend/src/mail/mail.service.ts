import {
  Injectable,
  Logger,
} from '@nestjs/common';

import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  private readonly logger =
    new Logger(MailService.name);

  constructor(
    private readonly mailer: MailerService,
  ) {}

  async send(
    to: string,
    subject: string,
    html: string,
  ) {
    try {
      const result =
        await this.mailer.sendMail({
          to,
          subject,
          html,
        });

      this.logger.log(
        `Email sent: ${result.messageId}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed sending email to ${to}`,
      );

      this.logger.error(error);

      throw error;
    }
  }

  async sendPasswordReset(
    to: string,
    name: string,
    resetUrl: string,
  ) {
    await this.send(
      to,
      'Reset your password',
      `
      <h2>Password Reset</h2>

      <p>Hello ${name},</p>

      <p>
        Click below to reset your password:
      </p>

      <p>
        <a href="${resetUrl}">
          Reset Password
        </a>
      </p>

      <p>
        This link expires in 30 minutes.
      </p>
      `,
    );
  }

  async sendNotification(
    to: string,
    subject: string,
    message: string,
  ) {
    await this.send(
      to,
      subject,
      `
      <h2>${subject}</h2>
      <p>${message}</p>
      `,
    );
  }

  async sendBulk(
    recipients: string[],
    subject: string,
    html: string,
  ) {
    await Promise.all(
      recipients.map((email) =>
        this.send(
          email,
          subject,
          html,
        ),
      ),
    );
  }

  async sendTestEmail(
    email: string,
  ) {
    console.log('SMTP_HOST:', process.env.SMTP_HOST);
    console.log('SMTP_PORT:', process.env.SMTP_PORT);
    console.log('SMTP_USER:', process.env.SMTP_USER);
    console.log('SMTP_PASSWORD:', process.env.SMTP_PASSWORD);
    await this.send(
      email,
      'SMTP Test Email',
      `
      <h2>Email Service Working</h2>

      <p>
        Congratulations!
      </p>

      <p>
        Your NestJS email service is working correctly.
      </p>
      `,
    );

      console.log('MAILER INSTANCE:', this.mailer);
  }
  
}