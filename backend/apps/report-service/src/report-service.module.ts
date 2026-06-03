import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ReportMicroController } from './report.micro.controller';
import { PrismaModule } from '../../../src/prisma/prisma.module';
import { ReportsService } from '../../../src/reports/reports.service';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), PrismaModule],
  controllers: [ReportMicroController],
  providers: [ReportsService],
})
export class ReportServiceModule {}
