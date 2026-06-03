// ============================================================================
// AUTH GATEWAY — HTTP auth endpoints that forward to User + Notification services
// ============================================================================
import {
  Body, Controller, Get, HttpCode, HttpStatus, Inject, Post, Request, UnauthorizedException, UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { USER_PATTERNS, NOTIFICATION_PATTERNS } from '../../../libs/shared/src/patterns';
import { SERVICE_TOKENS } from '../../../libs/shared/src/ports';
import { sendRpc } from './send-rpc';
import { LocalAuthGuard } from '../../../src/auth/local-auth.guard';
import { JwtAuthGuard } from '../../../src/auth/jwt-auth.guard';
import { JwtRefreshGuard } from '../../../src/auth/jwt-refresh.guard';
import { CurrentUser } from '../../../src/auth/current-user.decorator';
import { RegisterDto } from '../../../src/auth/dto/register.dto';
import { LoginDto } from '../../../src/auth/dto/login.dto';
import { ForgotPasswordDto } from '../../../src/auth/dto/forgot-password.dto';
import { ResetPasswordDto } from '../../../src/auth/dto/reset-password.dto';
import { ChangePasswordDto } from '../../../src/auth/dto/change-password.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthGatewayController {
  constructor(
    @Inject(SERVICE_TOKENS.USER) private userClient: ClientProxy,
    @Inject(SERVICE_TOKENS.NOTIFICATION) private notificationClient: ClientProxy,
  ) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new USER account' })
  register(@Body() dto: RegisterDto) {
    return sendRpc(this.userClient, USER_PATTERNS.REGISTER, dto);
  }

  @UseGuards(LocalAuthGuard)
  @HttpCode(HttpStatus.OK)
  @Post('login')
  @ApiOperation({ summary: 'Login with email + password' })
  async login(@Request() req: any, @Body() _dto: LoginDto) {
    return sendRpc(this.userClient, USER_PATTERNS.LOGIN, req.user);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  logout(@CurrentUser() user: { userId: number }) {
    return sendRpc(this.userClient, USER_PATTERNS.LOGOUT, user.userId);
  }

  @UseGuards(JwtRefreshGuard)
  @ApiBearerAuth()
  @Post('refresh')
  refresh(@CurrentUser() user: { userId: number; refreshToken: string }) {
    return sendRpc(this.userClient, USER_PATTERNS.REFRESH, {
      userId: user.userId,
      refreshToken: user.refreshToken,
    });
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  async forgot(@Body() dto: ForgotPasswordDto) {
    const result: any = await sendRpc(this.userClient, USER_PATTERNS.FORGOT_PASSWORD, dto);
    if (result.emailData) {
      await sendRpc(this.notificationClient, NOTIFICATION_PATTERNS.SEND_PASSWORD_RESET, {
          to: result.emailData.to,
          name: result.emailData.name,
          resetUrl: result.emailData.resetUrl,
      });
    }
    return { message: result.message };
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  reset(@Body() dto: ResetPasswordDto) {
    return sendRpc(this.userClient, USER_PATTERNS.RESET_PASSWORD, dto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get('profile')
  profile(@CurrentUser() user: any) {
    return user;
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  changePassword(@CurrentUser() user: { userId: number }, @Body() dto: ChangePasswordDto) {
    return sendRpc(this.userClient, USER_PATTERNS.CHANGE_PASSWORD, { userId: user.userId, dto });
  }
}
