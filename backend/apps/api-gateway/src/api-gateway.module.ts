import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { MicroserviceClientsModule } from './microservice-clients.module';
import { AuthGatewayController } from './auth.gateway.controller';
import { UsersGatewayController } from './users.gateway.controller';
import { ExtinguishersGatewayController } from './extinguishers.gateway.controller';
import { InspectionsGatewayController } from './inspections.gateway.controller';
import { MaintenanceGatewayController } from './maintenance.gateway.controller';
import { ReportsGatewayController } from './reports.gateway.controller';
import { NotificationsGatewayController, MailGatewayController } from './notifications.gateway.controller';
import { HealthGatewayController } from './health.gateway.controller';
import { GatewayAuthService } from './gateway-auth.service';
import { GatewayLocalStrategy } from './gateway-local.strategy';
import { JwtStrategy } from '../../../src/auth/jwt.strategy';
import { JwtRefreshStrategy } from '../../../src/auth/jwt-refresh.strategy';
import { LocalAuthGuard } from '../../../src/auth/local-auth.guard';
import { JwtAuthGuard } from '../../../src/auth/jwt-auth.guard';
import { JwtRefreshGuard } from '../../../src/auth/jwt-refresh.guard';
import { RolesGuard } from '../../../src/auth/roles.guard';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    MicroserviceClientsModule,
  ],
  controllers: [
    HealthGatewayController,
    AuthGatewayController,
    UsersGatewayController,
    ExtinguishersGatewayController,
    InspectionsGatewayController,
    MaintenanceGatewayController,
    ReportsGatewayController,
    NotificationsGatewayController,
    MailGatewayController,
  ],
  providers: [
    GatewayAuthService,
    GatewayLocalStrategy,
    JwtStrategy,
    JwtRefreshStrategy,
    LocalAuthGuard,
    JwtAuthGuard,
    JwtRefreshGuard,
    RolesGuard,
  ],
})
export class ApiGatewayModule {}
