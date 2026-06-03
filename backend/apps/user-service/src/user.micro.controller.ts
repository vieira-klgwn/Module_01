// ============================================================================
// USER MICROSERVICE — TCP controller
// Handles user CRUD + authentication via @MessagePattern
// ============================================================================
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { USER_PATTERNS } from '../../../libs/shared/src/patterns';
import { UserService } from '../../../src/user/user.service';
import { AuthService } from '../../../src/auth/auth.service';

@Controller()
export class UserMicroController {
  constructor(
    private userService: UserService,
    private authService: AuthService,
  ) {}

  @MessagePattern(USER_PATTERNS.FIND_ALL)
  findAll(@Payload() params: any) {
    return this.userService.findAll(params);
  }

  @MessagePattern(USER_PATTERNS.FIND_ONE)
  findOne(@Payload() id: number) {
    return this.userService.findOne(id);
  }

  @MessagePattern(USER_PATTERNS.CREATE)
  create(@Payload() dto: any) {
    return this.userService.create(dto);
  }

  @MessagePattern(USER_PATTERNS.UPDATE)
  update(@Payload() data: { id: number; dto: any }) {
    return this.userService.update(data.id, data.dto);
  }

  @MessagePattern(USER_PATTERNS.REMOVE)
  remove(@Payload() id: number) {
    return this.userService.remove(id);
  }

  @MessagePattern(USER_PATTERNS.VALIDATE)
  validate(@Payload() data: { email: string; password: string }) {
    return this.authService.validateUser(data.email, data.password);
  }

  @MessagePattern(USER_PATTERNS.REGISTER)
  register(@Payload() dto: any) {
    return this.authService.register(dto);
  }

  @MessagePattern(USER_PATTERNS.LOGIN)
  login(@Payload() user: { id: number; email: string; role: string }) {
    return this.authService.login(user);
  }

  @MessagePattern(USER_PATTERNS.LOGOUT)
  logout(@Payload() userId: number) {
    return this.authService.logout(userId);
  }

  @MessagePattern(USER_PATTERNS.REFRESH)
  refresh(@Payload() data: { userId: number; refreshToken: string }) {
    return this.authService.refreshTokens(data.userId, data.refreshToken);
  }

  @MessagePattern(USER_PATTERNS.FORGOT_PASSWORD)
  forgotPassword(@Payload() dto: any) {
    return this.authService.forgotPassword(dto);
  }

  @MessagePattern(USER_PATTERNS.RESET_PASSWORD)
  resetPassword(@Payload() dto: any) {
    return this.authService.resetPassword(dto);
  }

  @MessagePattern(USER_PATTERNS.CHANGE_PASSWORD)
  changePassword(@Payload() data: { userId: number; dto: any }) {
    return this.authService.changePassword(data.userId, data.dto);
  }

  @MessagePattern(USER_PATTERNS.FIND_BY_EMAIL)
  findByEmail(@Payload() email: string) {
    return this.userService.findByEmail(email);
  }
}
