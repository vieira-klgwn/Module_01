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

@ApiTags('Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportsGatewayController {
  constructor(@Inject(SERVICE_TOKENS.REPORT) private client: ClientProxy) {}

  @Get('dashboard')
  dashboard() {
    return firstValueFrom(this.client.send(REPORT_PATTERNS.DASHBOARD, {}));
  }

  @Get('daily')
  daily(@Query('date') date: string) {
    return firstValueFrom(this.client.send(REPORT_PATTERNS.DAILY, date || new Date().toISOString().split('T')[0]));
  }

  @Get('monthly')
  monthly(@Query('year') year: string, @Query('month') month: string) {
    return firstValueFrom(this.client.send(REPORT_PATTERNS.MONTHLY, {
      year: +year || new Date().getFullYear(),
      month: +month || new Date().getMonth() + 1,
    }));
  }

  @Get('yearly')
  yearly(@Query('year') year: string) {
    return firstValueFrom(this.client.send(REPORT_PATTERNS.YEARLY, +year || new Date().getFullYear()));
  }

  @Get('inspection-status')
  inspectionStatus() {
    return firstValueFrom(this.client.send(REPORT_PATTERNS.INSPECTION_STATUS, {}));
  }

  @Get('expired')
  expired(@Query('page') page?: string, @Query('limit') limit?: string) {
    return firstValueFrom(this.client.send(REPORT_PATTERNS.EXPIRED, {
      page: page ? +page : undefined, limit: limit ? +limit : undefined,
    }));
  }

  @Get('maintenance-history')
  maintenanceHistory(
    @Query('page') page?: string, @Query('limit') limit?: string,
    @Query('from') from?: string, @Query('to') to?: string,
  ) {
    return firstValueFrom(this.client.send(REPORT_PATTERNS.MAINTENANCE_HISTORY, {
      page: page ? +page : undefined, limit: limit ? +limit : undefined, from, to,
    }));
  }

  @Get('between')
  between(@Query('from') from: string, @Query('to') to: string) {
    return firstValueFrom(this.client.send(REPORT_PATTERNS.BETWEEN, { from, to }));
  }

  /** Download PDF report */
  @Get('pdf')
  async exportPdf(@Query('from') from: string, @Query('to') to: string, @Res() res: Response) {
    const buffer: any = await firstValueFrom(
      this.client.send(REPORT_PATTERNS.EXPORT_PDF, { from, to }),
    );
    // TCP serializes Buffer as { type: 'Buffer', data: [...] } — reconstruct it
    const pdf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer.data || buffer);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=report.pdf');
    res.send(pdf);
  }

  /** Download CSV report */
  @Get('csv')
  async exportCsv(@Query('from') from: string, @Query('to') to: string, @Res() res: Response) {
    const csv: string = await firstValueFrom(
      this.client.send(REPORT_PATTERNS.EXPORT_CSV, { from, to }),
    );
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=report.csv');
    res.send(csv);
  }
}
