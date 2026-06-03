import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { INSPECTION_PATTERNS } from '../../../libs/shared/src/patterns';
import { InspectionService } from '../../../src/inspection/inspection.service';

@Controller()
export class InspectionMicroController {
  constructor(private service: InspectionService) {}

  @MessagePattern(INSPECTION_PATTERNS.FIND_ALL)
  findAll(@Payload() params: any) { return this.service.findAll(params); }

  @MessagePattern(INSPECTION_PATTERNS.FIND_ONE)
  findOne(@Payload() data: { id: number; role?: string; userId?: number }) {
    return this.service.findOne(data.id, data.role, data.userId);
  }

  @MessagePattern(INSPECTION_PATTERNS.SCHEDULE)
  schedule(@Payload() dto: any) { return this.service.schedule(dto); }

  @MessagePattern(INSPECTION_PATTERNS.UPDATE)
  update(@Payload() data: { id: number; dto: any; role?: string }) {
    return this.service.update(data.id, data.dto, data.role);
  }

  @MessagePattern(INSPECTION_PATTERNS.UPDATE_STATUS)
  updateStatus(@Payload() data: { id: number; status: string; notes?: string }) {
    return this.service.updateStatus(data.id, data.status, data.notes);
  }

  @MessagePattern(INSPECTION_PATTERNS.CANCEL)
  cancel(@Payload() data: { id: number; role?: string; userId?: number }) {
    return this.service.cancel(data.id, data.role, data.userId);
  }
}
