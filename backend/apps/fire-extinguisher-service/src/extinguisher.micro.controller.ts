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
  findOne(@Payload() data: { id: number; role?: string; userId?: number }) {
    return this.service.findOne(data.id, data.role, data.userId);
  }

  @MessagePattern(EXTINGUISHER_PATTERNS.FIND_ONE_DETAILED)
  findOneDetailed(@Payload() data: { id: number; role?: string; userId?: number }) {
    return this.service.findOneDetailed(data.id, data.role, data.userId);
  }

  @MessagePattern(EXTINGUISHER_PATTERNS.CREATE)
  create(@Payload() dto: any) { return this.service.create(dto); }

  @MessagePattern(EXTINGUISHER_PATTERNS.UPDATE)
  update(@Payload() data: { id: number; dto: any }) { return this.service.update(data.id, data.dto); }

  @MessagePattern(EXTINGUISHER_PATTERNS.REMOVE)
  remove(@Payload() id: number) { return this.service.remove(id); }

  @MessagePattern(EXTINGUISHER_PATTERNS.STATS)
  stats(@Payload() data: { role?: string; userId?: number }) {
    return this.service.stats(data?.role, data?.userId);
  }

  @MessagePattern(EXTINGUISHER_PATTERNS.ASSIGN_USER)
  assignUser(@Payload() data: { id: number; userId: number }) {
    return this.service.assignUser(data.id, data.userId);
  }

  @MessagePattern(EXTINGUISHER_PATTERNS.REMOVE_ASSIGNMENT)
  removeAssignment(@Payload() id: number) { return this.service.removeAssignment(id); }

  @MessagePattern(EXTINGUISHER_PATTERNS.GET_ASSIGNEE)
  getAssignee(@Payload() id: number) { return this.service.getAssignee(id); }

  @MessagePattern(EXTINGUISHER_PATTERNS.FIND_BY_USER)
  findByUser(@Payload() data: { userId: number; page?: number; limit?: number }) {
    return this.service.findByUser(data.userId, data);
  }

  @MessagePattern(EXTINGUISHER_PATTERNS.CHECK_EXPIRED)
  checkExpired() { return this.service.findExpired(); }

  @MessagePattern(EXTINGUISHER_PATTERNS.MARK_EXPIRED)
  markExpired(@Payload() ids: number[]) { return this.service.markExpired(ids); }
}
