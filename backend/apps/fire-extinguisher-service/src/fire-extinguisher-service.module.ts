import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ExtinguisherMicroController } from './extinguisher.micro.controller';
import { PrismaModule } from '../../../src/prisma/prisma.module';
import { ExtinguisherService } from '../../../src/extinguisher/extinguisher.service';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), PrismaModule],
  controllers: [ExtinguisherMicroController],
  providers: [ExtinguisherService],
})
export class FireExtinguisherServiceModule {}
