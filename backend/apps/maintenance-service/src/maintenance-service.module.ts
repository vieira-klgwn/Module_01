import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MaintenanceMicroController } from './maintenance.micro.controller';
import { PrismaModule } from '../../../src/prisma/prisma.module';
import { MaintenanceService } from '../../../src/maintenance/maintenance.service';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), PrismaModule],
  controllers: [MaintenanceMicroController],
  providers: [MaintenanceService],
})
export class MaintenanceServiceModule {}
