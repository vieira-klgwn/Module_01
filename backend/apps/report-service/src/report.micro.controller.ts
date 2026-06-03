import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { REPORT_PATTERNS } from '../../../libs/shared/src/patterns';
import { ReportsService } from '../../../src/reports/reports.service';

@Controller()
export class ReportMicroController {
  constructor(private service: ReportsService) {}

  @MessagePattern(REPORT_PATTERNS.DASHBOARD)
  dashboard() { return this.service.dashboard(); }

  @MessagePattern(REPORT_PATTERNS.DAILY)
  daily(@Payload() date: string) { return this.service.daily(date); }

  @MessagePattern(REPORT_PATTERNS.MONTHLY)
  monthly(@Payload() data: { year: number; month: number }) {
    return this.service.monthly(data.year, data.month);
  }

  @MessagePattern(REPORT_PATTERNS.YEARLY)
  yearly(@Payload() year: number) { return this.service.yearly(year); }

  @MessagePattern(REPORT_PATTERNS.INSPECTION_STATUS)
  inspectionStatus() { return this.service.inspectionStatus(); }

  @MessagePattern(REPORT_PATTERNS.EXPIRED)
  expired(@Payload() params: any) { return this.service.expiredExtinguishers(params); }

  @MessagePattern(REPORT_PATTERNS.MAINTENANCE_HISTORY)
  maintenanceHistory(@Payload() params: any) { return this.service.maintenanceHistory(params); }

  @MessagePattern(REPORT_PATTERNS.BETWEEN)
  between(@Payload() data: { from: string; to: string }) {
    return this.service.between(data.from, data.to);
  }

  @MessagePattern(REPORT_PATTERNS.EXPORT_PDF)
  exportPdf(@Payload() data: { from: string; to: string }) {
    return this.service.exportPdf(data.from, data.to);
  }

  @MessagePattern(REPORT_PATTERNS.EXPORT_CSV)
  exportCsv(@Payload() data: { from: string; to: string }) {
    return this.service.exportCsv(data.from, data.to);
  }
}
