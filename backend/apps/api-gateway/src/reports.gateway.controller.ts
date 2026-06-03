import {
  Controller, Get, Inject, Query, Res, UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { firstValueFrom } from 'rxjs';
import { REPORT_PATTERNS } from '../../../libs/shared/src/patterns';
import { SERVICE_TOKENS } from '../../../libs/shared/src/ports';
import { JwtAuthGuard } from '../../../src/auth/jwt-auth.guard';
import { RolesGuard } from '../../../src/auth/roles.guard';
import { Roles } from '../../../src/auth/roles.decorator';
import { CurrentUser } from '../../../src/auth/current-user.decorator';

@ApiTags('Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reports')
export class ReportsGatewayController {
  constructor(@Inject(SERVICE_TOKENS.REPORT) private client: ClientProxy) {}

  @Get('dashboard')
  dashboard(@CurrentUser() user: any) {
    return firstValueFrom(this.client.send(REPORT_PATTERNS.DASHBOARD, { role: user.role, userId: user.userId }));
  }

  @Get('dashboard/charts')
  dashboardCharts(@CurrentUser() user: any) {
    return firstValueFrom(this.client.send(REPORT_PATTERNS.DASHBOARD_CHARTS, { role: user.role, userId: user.userId }));
  }

  @Get('stock/daily')
  @Roles('ADMIN')
  stockDaily(@Query('date') date: string) {
    return firstValueFrom(this.client.send(REPORT_PATTERNS.STOCK_DAILY, date || new Date().toISOString().split('T')[0]));
  }

  @Get('stock/monthly')
  @Roles('ADMIN')
  stockMonthly(@Query('year') year: string, @Query('month') month: string) {
    return firstValueFrom(this.client.send(REPORT_PATTERNS.STOCK_MONTHLY, {
      year: +year || new Date().getFullYear(),
      month: +month || new Date().getMonth() + 1,
    }));
  }

  @Get('stock/yearly')
  @Roles('ADMIN')
  stockYearly(@Query('year') year: string) {
    return firstValueFrom(this.client.send(REPORT_PATTERNS.STOCK_YEARLY, +year || new Date().getFullYear()));
  }

  @Get('daily')
  @Roles('ADMIN')
  daily(@Query('date') date: string) {
    return firstValueFrom(this.client.send(REPORT_PATTERNS.DAILY, date || new Date().toISOString().split('T')[0]));
  }

  @Get('monthly')
  @Roles('ADMIN')
  monthly(@Query('year') year: string, @Query('month') month: string) {
    return firstValueFrom(this.client.send(REPORT_PATTERNS.MONTHLY, {
      year: +year || new Date().getFullYear(),
      month: +month || new Date().getMonth() + 1,
    }));
  }

  @Get('yearly')
  @Roles('ADMIN')
  yearly(@Query('year') year: string) {
    return firstValueFrom(this.client.send(REPORT_PATTERNS.YEARLY, +year || new Date().getFullYear()));
  }

  @Get('inspection-status')
  @Roles('ADMIN')
  inspectionStatus() {
    return firstValueFrom(this.client.send(REPORT_PATTERNS.INSPECTION_STATUS, {}));
  }

  @Get('expired')
  @Roles('ADMIN')
  expired(@Query('page') page?: string, @Query('limit') limit?: string) {
    return firstValueFrom(this.client.send(REPORT_PATTERNS.EXPIRED, {
      page: page ? +page : undefined, limit: limit ? +limit : undefined,
    }));
  }

  @Get('maintenance-history')
  @Roles('ADMIN')
  maintenanceHistory(
    @Query('page') page?: string, @Query('limit') limit?: string,
    @Query('from') from?: string, @Query('to') to?: string,
  ) {
    return firstValueFrom(this.client.send(REPORT_PATTERNS.MAINTENANCE_HISTORY, {
      page: page ? +page : undefined, limit: limit ? +limit : undefined, from, to,
    }));
  }

  @Get('between')
  @Roles('ADMIN')
  between(@Query('from') from: string, @Query('to') to: string) {
    return firstValueFrom(this.client.send(REPORT_PATTERNS.BETWEEN, { from, to }));
  }

  @Get('pdf')
  @Roles('ADMIN')
  async exportPdf(
    @Query('from') from: string,
    @Query('to') to: string,
    @Query('type') type: string,
    @Res() res: Response,
  ) {
    const buffer: any = await firstValueFrom(this.client.send(REPORT_PATTERNS.EXPORT_PDF, { from, to, type }));
    const pdf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer.data || buffer);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=report.pdf');
    res.send(pdf);
  }

  @Get('csv')
  @Roles('ADMIN')
  async exportCsv(
    @Query('from') from: string,
    @Query('to') to: string,
    @Query('type') type: string,
    @Res() res: Response,
  ) {
    const csv: string = await firstValueFrom(this.client.send(REPORT_PATTERNS.EXPORT_CSV, { from, to, type }));
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=report.csv');
    res.send(csv);
  }
}
