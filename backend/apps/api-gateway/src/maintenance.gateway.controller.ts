import {
  Body, Controller, Get, Inject, Param, ParseIntPipe, Post, Put, Query, UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { firstValueFrom } from 'rxjs';
import { MAINTENANCE_PATTERNS, NOTIFICATION_PATTERNS } from '../../../libs/shared/src/patterns';
import { SERVICE_TOKENS } from '../../../libs/shared/src/ports';
import { JwtAuthGuard } from '../../../src/auth/jwt-auth.guard';
import { RolesGuard } from '../../../src/auth/roles.guard';
import { Roles } from '../../../src/auth/roles.decorator';
import { CurrentUser } from '../../../src/auth/current-user.decorator';

@ApiTags('Maintenance')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'INSPECTOR')
@Controller('maintenance')
export class MaintenanceGatewayController {
  constructor(
    @Inject(SERVICE_TOKENS.MAINTENANCE) private client: ClientProxy,
    @Inject(SERVICE_TOKENS.NOTIFICATION) private notificationClient: ClientProxy,
  ) {}

  @Get()
  findAll(
    @Query('page') page?: string, @Query('limit') limit?: string,
    @Query('search') search?: string, @Query('extinguisherId') extinguisherId?: string,
  ) {
    return firstValueFrom(this.client.send(MAINTENANCE_PATTERNS.FIND_ALL, {
      page: page ? +page : undefined, limit: limit ? +limit : undefined,
      search, extinguisherId: extinguisherId ? +extinguisherId : undefined,
    }));
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return firstValueFrom(this.client.send(MAINTENANCE_PATTERNS.FIND_ONE, id));
  }

  /** Log maintenance — INSPECTOR or ADMIN only */
  @Post()
  @Roles('ADMIN', 'INSPECTOR')
  async create(@Body() dto: any, @CurrentUser() user: any) {
    const record: any = await firstValueFrom(
      this.client.send(MAINTENANCE_PATTERNS.CREATE, {
        ...dto,
        inspectorId: user.userId,
      }),
    );

    // Notify admin about maintenance
    const adminEmail = process.env.ADMIN_EMAIL || process.env.SMTP_USER;
    if (adminEmail) {
      await firstValueFrom(
        this.notificationClient.send(NOTIFICATION_PATTERNS.SEND_MAINTENANCE, {
          to: adminEmail,
          serialNumber: record.extinguisher?.serialNumber || 'N/A',
          action: record.actionTaken,
        }),
      );
    }

    return record;
  }

  @Put(':id')
  @Roles('ADMIN', 'INSPECTOR')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: any) {
    return firstValueFrom(this.client.send(MAINTENANCE_PATTERNS.UPDATE, { id, dto }));
  }
}
