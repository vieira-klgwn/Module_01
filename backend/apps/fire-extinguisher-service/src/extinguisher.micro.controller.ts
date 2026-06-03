import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { EXTINGUISHER_PATTERNS } from '../../../libs/shared/src/patterns';
import { ExtinguisherService } from '../../../src/extinguisher/extinguisher.service';

@Controller()
export class ExtinguisherMicroController {
  constructor(private service: ExtinguisherService) {}

  @MessagePattern(EXTINGUISHER_PATTERNS.FIND_ALL)
  findAll(@Payload() params: any) { return this.service.findAll(params); }

  @MessagePattern(EXTINGUISHER_PATTERNS.FIND_ONE)
  findOne(@Payload() id: number) { return this.service.findOne(id); }

  @MessagePattern(EXTINGUISHER_PATTERNS.CREATE)
  create(@Payload() dto: any) { return this.service.create(dto); }

  @MessagePattern(EXTINGUISHER_PATTERNS.UPDATE)
  update(@Payload() data: { id: number; dto: any }) { return this.service.update(data.id, data.dto); }

  @MessagePattern(EXTINGUISHER_PATTERNS.REMOVE)
  remove(@Payload() id: number) { return this.service.remove(id); }

  @MessagePattern(EXTINGUISHER_PATTERNS.STATS)
  stats() { return this.service.stats(); }

  @MessagePattern(EXTINGUISHER_PATTERNS.CHECK_EXPIRED)
  checkExpired() { return this.service.findExpired(); }

  @MessagePattern(EXTINGUISHER_PATTERNS.MARK_EXPIRED)
  markExpired(@Payload() ids: number[]) { return this.service.markExpired(ids); }
}
