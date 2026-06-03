import { Strategy } from 'passport-local';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { GatewayAuthService } from './gateway-auth.service';

@Injectable()
export class GatewayLocalStrategy extends PassportStrategy(Strategy) {
  constructor(private authService: GatewayAuthService) {
    super({ usernameField: 'email' });
  }

  async validate(email: string, password: string) {
    const user = await this.authService.validateUser(email, password);
    if (!user) throw new UnauthorizedException('Invalid email or password');
    return user;
  }
}
