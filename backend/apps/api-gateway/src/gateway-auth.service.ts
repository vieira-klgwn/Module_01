// ============================================================================
// GATEWAY AUTH SERVICE — validates login via User microservice (TCP)
// Used by LocalStrategy in the API Gateway
// ============================================================================
import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { USER_PATTERNS } from '../../../libs/shared/src/patterns';
import { SERVICE_TOKENS } from '../../../libs/shared/src/ports';

@Injectable()
export class GatewayAuthService {
  constructor(@Inject(SERVICE_TOKENS.USER) private userClient: ClientProxy) {}

  async validateUser(email: string, password: string) {
    const user = await firstValueFrom(
      this.userClient.send(USER_PATTERNS.VALIDATE, { email, password }),
    );
    if (!user) throw new UnauthorizedException('Invalid email or password');
    return user;
  }
}
