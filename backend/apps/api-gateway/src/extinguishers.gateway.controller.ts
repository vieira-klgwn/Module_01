import {
  Body, Controller, Delete, Get, Inject, Param, ParseIntPipe, Post, Put, Query, UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { firstValueFrom } from 'rxjs';
import { EXTINGUISHER_PATTERNS } from '../../../libs/shared/src/patterns';
import { SERVICE_TOKENS } from '../../../libs/shared/src/ports';
import { JwtAuthGuard } from '../../../src/auth/jwt-auth.guard';
import { RolesGuard } from '../../../src/auth/roles.guard';
import { Roles } from '../../../src/auth/roles.decorator';

@ApiTags('Extinguishers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('extinguishers')
export class ExtinguishersGatewayController {
  constructor(@Inject(SERVICE_TOKENS.FIRE_EXTINGUISHER) private client: ClientProxy) {}

  @Get()
  findAll(
    @Query('page') page?: string, @Query('limit') limit?: string,
    @Query('search') search?: string, @Query('status') status?: string,
    @Query('fromDate') fromDate?: string, @Query('toDate') toDate?: string,
  ) {
    return firstValueFrom(this.client.send(EXTINGUISHER_PATTERNS.FIND_ALL, {
      page: page ? +page : undefined, limit: limit ? +limit : undefined,
      search, status, fromDate, toDate,
    }));
  }

  @Get('stats')
  stats() {
    return firstValueFrom(this.client.send(EXTINGUISHER_PATTERNS.STATS, {}));
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return firstValueFrom(this.client.send(EXTINGUISHER_PATTERNS.FIND_ONE, id));
  }

  @Post()
  @Roles('ADMIN')
  create(@Body() dto: any) {
    return firstValueFrom(this.client.send(EXTINGUISHER_PATTERNS.CREATE, dto));
  }

  @Put(':id')
  @Roles('ADMIN')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: any) {
    return firstValueFrom(this.client.send(EXTINGUISHER_PATTERNS.UPDATE, { id, dto }));
  }

  @Delete(':id')
  @Roles('ADMIN')
  remove(@Param('id', ParseIntPipe) id: number) {
    return firstValueFrom(this.client.send(EXTINGUISHER_PATTERNS.REMOVE, id));
  }
}
