import {
  Body, Controller, Delete, Get, Inject, Param, ParseIntPipe, Post, Put, Query, UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { firstValueFrom } from 'rxjs';
import { USER_PATTERNS } from '../../../libs/shared/src/patterns';
import { SERVICE_TOKENS } from '../../../libs/shared/src/ports';
import { JwtAuthGuard } from '../../../src/auth/jwt-auth.guard';
import { RolesGuard } from '../../../src/auth/roles.guard';
import { Roles } from '../../../src/auth/roles.decorator';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersGatewayController {
  constructor(@Inject(SERVICE_TOKENS.USER) private client: ClientProxy) {}

  @Get()
  @Roles('ADMIN')
  findAll(@Query('page') page?: string, @Query('limit') limit?: string, @Query('search') search?: string) {
    return firstValueFrom(this.client.send(USER_PATTERNS.FIND_ALL, {
      page: page ? +page : undefined, limit: limit ? +limit : undefined, search,
    }));
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return firstValueFrom(this.client.send(USER_PATTERNS.FIND_ONE, id));
  }

  @Post()
  @Roles('ADMIN')
  create(@Body() dto: any) {
    return firstValueFrom(this.client.send(USER_PATTERNS.CREATE, dto));
  }

  @Put(':id')
  @Roles('ADMIN')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: any) {
    return firstValueFrom(this.client.send(USER_PATTERNS.UPDATE, { id, dto }));
  }

  @Delete(':id')
  @Roles('ADMIN')
  remove(@Param('id', ParseIntPipe) id: number) {
    return firstValueFrom(this.client.send(USER_PATTERNS.REMOVE, id));
  }
}
