import {
  Body, Controller, Delete, Get, Inject, Param, ParseIntPipe, Post, Put, Query, UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { firstValueFrom } from 'rxjs';
import { INSPECTION_PATTERNS, NOTIFICATION_PATTERNS } from '../../../libs/shared/src/patterns';
import { SERVICE_TOKENS } from '../../../libs/shared/src/ports';
import { JwtAuthGuard } from '../../../src/auth/jwt-auth.guard';
import { RolesGuard } from '../../../src/auth/roles.guard';
import { Roles } from '../../../src/auth/roles.decorator';
import { CurrentUser } from '../../../src/auth/current-user.decorator';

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
    return firstValueFrom(this.client.send(INSPECTION_PATTERNS.FIND_ALL, {
      page: page ? +page : undefined, limit: limit ? +limit : undefined,
      search, status, userId: user.userId, role: user.role,
    }));
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return firstValueFrom(this.client.send(INSPECTION_PATTERNS.FIND_ONE, id));
  }

  /** Schedule inspection — USER, INSPECTOR, or ADMIN can schedule */
  @Post()
  async schedule(@Body() dto: any, @CurrentUser() user: any) {
    const inspection: any = await firstValueFrom(
      this.client.send(INSPECTION_PATTERNS.SCHEDULE, {
        ...dto,
        scheduledById: user.userId,
      }),
    );

    // Notify inspector and scheduler via Notification Service
    const recipients = [inspection.scheduledBy, inspection.inspector].filter(Boolean);
    for (const r of recipients) {
      if (r?.email) {
        await firstValueFrom(
          this.notificationClient.send(NOTIFICATION_PATTERNS.SEND_INSPECTION, {
            to: r.email,
            serialNumber: inspection.extinguisher?.serialNumber || 'N/A',
            date: new Date(inspection.date).toDateString(),
            time: inspection.time,
          }),
        );
      }
    }

    return inspection;
  }

  @Put(':id')
  @Roles('ADMIN', 'INSPECTOR')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: any) {
    return firstValueFrom(this.client.send(INSPECTION_PATTERNS.UPDATE, { id, dto }));
  }

  @Delete(':id')
  cancel(@Param('id', ParseIntPipe) id: number) {
    return firstValueFrom(this.client.send(INSPECTION_PATTERNS.CANCEL, id));
  }
}
