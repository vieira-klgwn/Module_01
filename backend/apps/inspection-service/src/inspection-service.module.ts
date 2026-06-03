import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { InspectionMicroController } from './inspection.micro.controller';
import { PrismaModule } from '../../../src/prisma/prisma.module';
import { InspectionService } from '../../../src/inspection/inspection.service';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), PrismaModule],
  controllers: [InspectionMicroController],
  providers: [InspectionService],
})
export class InspectionServiceModule {}
