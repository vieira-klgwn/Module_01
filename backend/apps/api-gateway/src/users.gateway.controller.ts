import {
  Body, Controller, Delete, Get, Inject, Param, ParseIntPipe, Post, Put, Query, UseGuards, ForbiddenException,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { USER_PATTERNS, EXTINGUISHER_PATTERNS } from '../../../libs/shared/src/patterns';
import { SERVICE_TOKENS } from '../../../libs/shared/src/ports';
import { sendRpc } from './send-rpc';
import { JwtAuthGuard } from '../../../src/auth/jwt-auth.guard';
import { RolesGuard } from '../../../src/auth/roles.guard';
import { Roles } from '../../../src/auth/roles.decorator';
import { CurrentUser } from '../../../src/auth/current-user.decorator';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersGatewayController {
  constructor(
    @Inject(SERVICE_TOKENS.USER) private client: ClientProxy,
    @Inject(SERVICE_TOKENS.FIRE_EXTINGUISHER) private extClient: ClientProxy,
  ) {}

  @Get()
  @Roles('ADMIN')
  findAll(@Query('page') page?: string, @Query('limit') limit?: string, @Query('search') search?: string) {
    return sendRpc(this.client, USER_PATTERNS.FIND_ALL, {
      page: page ? +page : undefined, limit: limit ? +limit : undefined, search,
    });
  }

  @Get('me')
  getMe(@CurrentUser() user: any) {
    return sendRpc(this.client, USER_PATTERNS.FIND_ONE, user.userId);
  }

  @Get(':id/extinguishers')
  @Roles('ADMIN')
  findExtinguishers(
    @Param('id', ParseIntPipe) id: number,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return sendRpc(this.extClient, EXTINGUISHER_PATTERNS.FIND_BY_USER, {
      userId: id, page: page ? +page : undefined, limit: limit ? +limit : undefined,
    });
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    if (user.role !== 'ADMIN' && user.userId !== id) {
      throw new ForbiddenException('You can only view your own profile');
    }
    return sendRpc(this.client, USER_PATTERNS.FIND_ONE, id);
  }

  @Post()
  @Roles('ADMIN')
  create(@Body() dto: any) {
    return sendRpc(this.client, USER_PATTERNS.CREATE, dto);
  }

  @Put(':id')
  @Roles('ADMIN')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: any) {
    return sendRpc(this.client, USER_PATTERNS.UPDATE, { id, dto });
  }

  @Delete(':id')
  @Roles('ADMIN')
  remove(@Param('id', ParseIntPipe) id: number) {
    return sendRpc(this.client, USER_PATTERNS.REMOVE, id);
  }
}
