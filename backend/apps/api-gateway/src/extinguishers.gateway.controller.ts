import {
  Body, Controller, Delete, Get, Inject, Param, ParseIntPipe, Patch, Post, Put, Query, UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { EXTINGUISHER_PATTERNS, NOTIFICATION_PATTERNS } from '../../../libs/shared/src/patterns';
import { SERVICE_TOKENS } from '../../../libs/shared/src/ports';
import { JwtAuthGuard } from '../../../src/auth/jwt-auth.guard';
import { RolesGuard } from '../../../src/auth/roles.guard';
import { Roles } from '../../../src/auth/roles.decorator';
import { CurrentUser } from '../../../src/auth/current-user.decorator';
import { AssignUserDto } from '../../../src/extinguisher/dto/assign-user.dto';
import { sendRpc } from './send-rpc';

@ApiTags('Extinguishers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('extinguishers')
export class ExtinguishersGatewayController {
  constructor(
    @Inject(SERVICE_TOKENS.FIRE_EXTINGUISHER) private client: ClientProxy,
    @Inject(SERVICE_TOKENS.NOTIFICATION) private notificationClient: ClientProxy,
  ) {}

  @Get()
  findAll(
    @CurrentUser() user: any,
    @Query('page') page?: string, @Query('limit') limit?: string,
    @Query('search') search?: string, @Query('status') status?: string,
  ) {
    return sendRpc(this.client, EXTINGUISHER_PATTERNS.FIND_ALL, {
      page: page ? +page : undefined, limit: limit ? +limit : undefined,
      search, status, role: user.role, userId: user.userId,
    });
  }

  @Get('stats')
  stats(@CurrentUser() user: any) {
    return sendRpc(this.client, EXTINGUISHER_PATTERNS.STATS, { role: user.role, userId: user.userId });
  }

  @Get(':id/details')
  findDetailed(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return sendRpc(this.client, EXTINGUISHER_PATTERNS.FIND_ONE_DETAILED, { id, role: user.role, userId: user.userId });
  }

  @Get(':id/assignee')
  getAssignee(@Param('id', ParseIntPipe) id: number) {
    return sendRpc(this.client, EXTINGUISHER_PATTERNS.GET_ASSIGNEE, id);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return sendRpc(this.client, EXTINGUISHER_PATTERNS.FIND_ONE, { id, role: user.role, userId: user.userId });
  }

  @Post()
  @Roles('ADMIN')
  create(@Body() dto: any) {
    return sendRpc(this.client, EXTINGUISHER_PATTERNS.CREATE, dto);
  }

  @Put(':id')
  @Roles('ADMIN')
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: any) {
    const result: any = await sendRpc(this.client, EXTINGUISHER_PATTERNS.UPDATE, { id, dto });

    if (result?.notifyPolice) {
      await sendRpc(this.notificationClient, NOTIFICATION_PATTERNS.SEND_POLICE_EXPIRED, {
        serialNumber: result.serialNumber,
        location: result.location,
        type: result.type,
        assignedUser: result.user
          ? `${result.user.firstName} ${result.user.lastName} (${result.user.email})`
          : 'Unassigned',
        expiryDate: result.expiryDate,
      });
      delete result.notifyPolice;
    }

    return result;
  }

  @Delete(':id')
  @Roles('ADMIN')
  remove(@Param('id', ParseIntPipe) id: number) {
    return sendRpc(this.client, EXTINGUISHER_PATTERNS.REMOVE, id);
  }

  @Post(':id/assign-user')
  @Roles('ADMIN')
  assignUser(@Param('id', ParseIntPipe) id: number, @Body() dto: AssignUserDto) {
    return sendRpc(this.client, EXTINGUISHER_PATTERNS.ASSIGN_USER, { id, userId: dto.userId });
  }

  @Patch(':id/assign-user')
  @Roles('ADMIN')
  patchAssignUser(@Param('id', ParseIntPipe) id: number, @Body() dto: AssignUserDto) {
    return sendRpc(this.client, EXTINGUISHER_PATTERNS.ASSIGN_USER, { id, userId: dto.userId });
  }

  @Delete(':id/assign-user')
  @Roles('ADMIN')
  removeAssignment(@Param('id', ParseIntPipe) id: number) {
    return sendRpc(this.client, EXTINGUISHER_PATTERNS.REMOVE_ASSIGNMENT, id);
  }
}
