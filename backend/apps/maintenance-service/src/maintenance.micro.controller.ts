import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { MAINTENANCE_PATTERNS } from '../../../libs/shared/src/patterns';
import { MaintenanceService } from '../../../src/maintenance/maintenance.service';

@Controller()
export class MaintenanceMicroController {
  constructor(private service: MaintenanceService) {}

  @MessagePattern(MAINTENANCE_PATTERNS.FIND_ALL)
  findAll(@Payload() params: any) { return this.service.findAll(params); }

  @MessagePattern(MAINTENANCE_PATTERNS.FIND_ONE)
  findOne(@Payload() id: number) { return this.service.findOne(id); }

  @MessagePattern(MAINTENANCE_PATTERNS.CREATE)
  create(@Payload() dto: any) { return this.service.create(dto); }

  @MessagePattern(MAINTENANCE_PATTERNS.UPDATE)
  update(@Payload() data: { id: number; dto: any }) { return this.service.update(data.id, data.dto); }
}
