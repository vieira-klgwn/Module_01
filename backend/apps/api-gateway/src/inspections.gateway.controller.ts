import {
  Body, Controller, Delete, Get, Inject, Param, ParseIntPipe, Patch, Post, Put, Query, UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { INSPECTION_PATTERNS, NOTIFICATION_PATTERNS } from '../../../libs/shared/src/patterns';
import { SERVICE_TOKENS } from '../../../libs/shared/src/ports';
import { JwtAuthGuard } from '../../../src/auth/jwt-auth.guard';
import { RolesGuard } from '../../../src/auth/roles.guard';
import { Roles } from '../../../src/auth/roles.decorator';
import { CurrentUser } from '../../../src/auth/current-user.decorator';
import { sendRpc } from './send-rpc';

@ApiTags('Inspections')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('inspections')
export class InspectionsGatewayController {
  constructor(
    @Inject(SERVICE_TOKENS.INSPECTION) private client: ClientProxy,
    @Inject(SERVICE_TOKENS.NOTIFICATION) private notificationClient: ClientProxy,
  ) {}

  @Get()
  findAll(
    @CurrentUser() user: any,
    @Query('page') page?: string, @Query('limit') limit?: string,
    @Query('search') search?: string, @Query('status') status?: string,
  ) {
    return sendRpc(this.client, INSPECTION_PATTERNS.FIND_ALL, {
      page: page ? +page : undefined, limit: limit ? +limit : undefined,
      search, status, userId: user.userId, role: user.role,
    });
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return sendRpc(this.client, INSPECTION_PATTERNS.FIND_ONE, { id, role: user.role, userId: user.userId });
  }

  @Post()
  async schedule(@Body() dto: any, @CurrentUser() user: any) {
    const inspection: any = await sendRpc(this.client, INSPECTION_PATTERNS.SCHEDULE, {
      ...dto, scheduledById: user.userId, role: user.role, userId: user.userId,
    });
    const recipients = [inspection.scheduledBy, inspection.inspector].filter(Boolean);
    for (const r of recipients) {
      if (r?.email) {
        await sendRpc(this.notificationClient, NOTIFICATION_PATTERNS.SEND_INSPECTION, {
          to: r.email,
          serialNumber: inspection.extinguisher?.serialNumber || 'N/A',
          date: new Date(inspection.date).toDateString(),
          time: inspection.time,
        });
      }
    }
    return inspection;
  }

  @Put(':id')
  @Roles('ADMIN', 'INSPECTOR')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: any, @CurrentUser() user: any) {
    return sendRpc(this.client, INSPECTION_PATTERNS.UPDATE, { id, dto, role: user.role });
  }

  @Patch(':id/status')
  @Roles('INSPECTOR')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { status: string; notes?: string },
  ) {
    return sendRpc(this.client, INSPECTION_PATTERNS.UPDATE_STATUS, { id, ...body });
  }

  @Delete(':id')
  @Roles('ADMIN', 'INSPECTOR')
  cancel(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return sendRpc(this.client, INSPECTION_PATTERNS.CANCEL, { id, role: user.role, userId: user.userId });
  }
}
