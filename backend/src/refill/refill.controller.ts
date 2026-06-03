// ============================================================================
// PRODUCT CONTROLLER — REST endpoints for the Product resource.
// ============================================================================
//   GET    /products            any logged-in   list + pagination + search
//   GET    /products/stats      any logged-in   dashboard numbers
//   GET    /products/:id        any logged-in   single record
//   POST   /products            ADMIN only      create
//   PUT    /products/:id        ADMIN only      update
//   DELETE /products/:id        ADMIN only      delete
// ============================================================================
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { RefillScalarFieldEnum } from 'src/generated/prisma/internal/prismaNamespace';
import { RefillService } from './refill.service';
import { CreateRefillDto } from './dto/create-refill.dto';
import { UpdateRefillDto } from './dto/update-refill.dto';

@ApiTags('Refills')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('refills')
export class RefillController {
  constructor(private readonly refillService: RefillService
  ) {}

  @Get()
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('fromDate') fromDate?: string,
    @Query('toDate') toDate?: string,
  ) {
    return this.refillService.findAll({
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
      search,
      status,
      fromDate,
      toDate,
    });
  }

  @Get('stats')
  stats() {
    return this.refillService.stats();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.refillService.findOne(id);
  }

  @Post()
  @Roles('ADMIN')
  create(@Body() dto: CreateRefillDto) {
    return this.refillService.create(dto);
  }

  @Put(':id')
  @Roles('ADMIN')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRefillDto,
  ) {
    return this.refillService.update(id, dto);
  }

  @Delete(':id')
  @Roles('ADMIN')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.refillService.remove(id);
  }
}
