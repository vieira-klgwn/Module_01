import { Module } from '@nestjs/common';
import { ExtinguisherController} from './extinguisher.controller';
import { ExtinguisherService} from './extinguisher.service';

@Module({
  controllers: [ExtinguisherController],
  providers: [ExtinguisherService],
  exports: [ExtinguisherService],
})
export class ProductModule {}
