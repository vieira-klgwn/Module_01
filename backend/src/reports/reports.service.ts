// ============================================================================
// REPORTS SERVICE — stock reports, charts, PDF/CSV exports
// ============================================================================
// STOCK REPORT LOGIC:
// "Extinguishers in stock" = all extinguishers registered (created) on or before
// the report date. We count them grouped by their CURRENT status.
// This is a practical snapshot: "how many extinguishers existed on this day
// and what status are they in now?"
// ============================================================================
import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  /** Start of calendar day (local) */
  private dayStart(dateStr: string): Date {
    return new Date(`${dateStr}T00:00:00`);
  }

  /** End of calendar day (local) */
  private dayEnd(dateStr: string): Date {
    return new Date(`${dateStr}T23:59:59.999`);
  }

  /** Last day of calendar month */
  private monthEnd(year: number, month: number): Date {
    return new Date(year, month, 0, 23, 59, 59, 999);
  }

  private lastSixMonths() {
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - (5 - i));
      return { year: d.getFullYear(), month: d.getMonth() + 1, label: d.toLocaleString('default', { month: 'short', year: '2-digit' }) };
    });
  }

  /** Count extinguishers registered by a date, grouped by status */
  private async stockSnapshot(asOf: Date) {
    const where = { createdAt: { lte: asOf } };
    const [total, active, expired, underInspection, maintenanceRequired, serviced] = await Promise.all([
      this.prisma.extinguisher.count({ where }),
      this.prisma.extinguisher.count({ where: { ...where, status: 'ACTIVE' } }),
      this.prisma.extinguisher.count({ where: { ...where, status: 'EXPIRED' } }),
      this.prisma.extinguisher.count({ where: { ...where, status: 'UNDER_INSPECTION' } }),
      this.prisma.extinguisher.count({ where: { ...where, status: 'MAINTENANCE_REQUIRED' } }),
      this.prisma.extinguisher.count({ where: { ...where, status: 'SERVICED' } }),
    ]);
    return { total, active, expired, underInspection, maintenanceRequired, serviced };
  }

  /** Admin dashboard overview */
  async dashboard() {
    const stock = await this.stockSnapshot(new Date());
    const [users, inspections, maintenance] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.inspection.count(),
      this.prisma.maintenance.count(),
    ]);

    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [newUsers, newInspections, newMaintenance] = await Promise.all([
      this.prisma.user.count({ where: { createdAt: { gte: since } } }),
      this.prisma.inspection.count({ where: { createdAt: { gte: since } } }),
      this.prisma.maintenance.count({ where: { createdAt: { gte: since } } }),
    ]);

    return { users, ...stock, extinguishers: stock.total, inspections, maintenance, expired: stock.expired, newUsers, newInspections, newMaintenance };
  }

  /** User-scoped dashboard — only their assigned extinguishers */
  async dashboardForUser(userId: number) {
    const where = { userId };
    const [total, active, expired, underInspection, maintenanceRequired, serviced] = await Promise.all([
      this.prisma.extinguisher.count({ where }),
      this.prisma.extinguisher.count({ where: { ...where, status: 'ACTIVE' } }),
      this.prisma.extinguisher.count({ where: { ...where, status: 'EXPIRED' } }),
      this.prisma.extinguisher.count({ where: { ...where, status: 'UNDER_INSPECTION' } }),
      this.prisma.extinguisher.count({ where: { ...where, status: 'MAINTENANCE_REQUIRED' } }),
      this.prisma.extinguisher.count({ where: { ...where, status: 'SERVICED' } }),
    ]);

    const extIds = (await this.prisma.extinguisher.findMany({ where, select: { id: true } })).map((e) => e.id);
    const inspectionWhere = extIds.length ? { extinguisherId: { in: extIds } } : { extinguisherId: -1 };

    const [inspections, upcoming] = await Promise.all([
      this.prisma.inspection.count({ where: inspectionWhere }),
      this.prisma.inspection.count({ where: { ...inspectionWhere, status: 'SCHEDULED', date: { gte: new Date() } } }),
    ]);

    return { total, active, expired, underInspection, maintenanceRequired, serviced, extinguishers: total, inspections, upcomingInspections: upcoming };
  }

  /** Chart data for dashboards */
  async dashboardCharts(role?: string, userId?: number) {
    if (role === 'USER' && userId) return this.userCharts(userId);
    if (role === 'INSPECTOR' && userId) return this.inspectorCharts(userId);
    return this.adminCharts();
  }

  private async adminCharts() {
    const statuses = ['ACTIVE', 'EXPIRED', 'UNDER_INSPECTION', 'MAINTENANCE_REQUIRED', 'SERVICED'] as const;
    const statusDistribution: Record<string, number> = {};
    for (const s of statuses) {
      statusDistribution[s] = await this.prisma.extinguisher.count({ where: { status: s } });
    }

    const months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - (5 - i));
      return { year: d.getFullYear(), month: d.getMonth() + 1, label: d.toLocaleString('default', { month: 'short' }) };
    });

    const inspectionTrends = await Promise.all(months.map(async (m) => {
      const start = new Date(m.year, m.month - 1, 1);
      const end = new Date(m.year, m.month, 0, 23, 59, 59, 999);
      const count = await this.prisma.inspection.count({ where: { createdAt: { gte: start, lte: end } } });
      return { label: m.label, count };
    }));

    const maintenanceActivity = await Promise.all(months.map(async (m) => {
      const start = new Date(m.year, m.month - 1, 1);
      const end = new Date(m.year, m.month, 0, 23, 59, 59, 999);
      const count = await this.prisma.maintenance.count({ where: { createdAt: { gte: start, lte: end } } });
      return { label: m.label, count };
    }));

    return { statusDistribution, inspectionTrends, maintenanceActivity };
  }

  private async inspectorCharts(userId: number) {
    const where = { inspectorId: userId };
    const [assigned, completed, pending] = await Promise.all([
      this.prisma.inspection.count({ where }),
      this.prisma.inspection.count({ where: { ...where, status: 'COMPLETED' } }),
      this.prisma.inspection.count({ where: { ...where, status: { in: ['SCHEDULED', 'IN_PROGRESS'] } } }),
    ]);
    const maintenanceCount = await this.prisma.maintenance.count({ where: { inspectorId: userId } });

    const inspectionStatuses = ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'MISSED', 'CANCELLED'] as const;
    const statusDistribution: Record<string, number> = {};
    for (const s of inspectionStatuses) {
      statusDistribution[s] = await this.prisma.inspection.count({ where: { ...where, status: s } });
    }

    const months = this.lastSixMonths();
    const inspectionTrends = await Promise.all(months.map(async (m) => {
      const start = new Date(m.year, m.month - 1, 1);
      const end = this.monthEnd(m.year, m.month);
      const count = await this.prisma.inspection.count({
        where: { inspectorId: userId, createdAt: { gte: start, lte: end } },
      });
      return { label: m.label, count };
    }));

    const maintenanceActivity = await Promise.all(months.map(async (m) => {
      const start = new Date(m.year, m.month - 1, 1);
      const end = this.monthEnd(m.year, m.month);
      const count = await this.prisma.maintenance.count({
        where: { inspectorId: userId, createdAt: { gte: start, lte: end } },
      });
      return { label: m.label, count };
    }));

    return { assigned, completed, pending, maintenanceCount, statusDistribution, inspectionTrends, maintenanceActivity };
  }

  private async userCharts(userId: number) {
    const extIds = (await this.prisma.extinguisher.findMany({ where: { userId }, select: { id: true } })).map((e) => e.id);
    const where = extIds.length ? { extinguisherId: { in: extIds } } : { extinguisherId: -1 };

    const statuses = ['ACTIVE', 'EXPIRED', 'UNDER_INSPECTION', 'MAINTENANCE_REQUIRED', 'SERVICED'] as const;
    const statusDistribution: Record<string, number> = {};
    for (const s of statuses) {
      statusDistribution[s] = await this.prisma.extinguisher.count({ where: { userId, status: s } });
    }

    const [totalInspections, upcoming] = await Promise.all([
      this.prisma.inspection.count({ where }),
      this.prisma.inspection.findMany({ where: { ...where, status: 'SCHEDULED', date: { gte: new Date() } }, take: 5, orderBy: { date: 'asc' }, include: { extinguisher: { select: { serialNumber: true } } } }),
    ]);

    return { statusDistribution, totalInspections, upcomingInspections: upcoming, assignedExtinguishers: extIds.length };
  }

  /** Daily stock report — extinguishers in stock as of end of day */
  async stockDaily(dateStr: string) {
    const start = this.dayStart(dateStr);
    const end = this.dayEnd(dateStr);
    const stock = await this.stockSnapshot(end);
    const registeredToday = await this.prisma.extinguisher.count({
      where: { createdAt: { gte: start, lte: end } },
    });
    return {
      reportType: 'daily',
      periodLabel: dateStr,
      date: dateStr,
      stock,
      ...stock,
      registeredToday,
    };
  }

  /** Monthly stock report */
  async stockMonthly(year: number, month: number) {
    const start = new Date(year, month - 1, 1);
    const end = this.monthEnd(year, month);
    const stock = await this.stockSnapshot(end);
    const registeredInMonth = await this.prisma.extinguisher.count({
      where: { createdAt: { gte: start, lte: end } },
    });
    return {
      reportType: 'monthly',
      periodLabel: `${year}-${String(month).padStart(2, '0')}`,
      year,
      month,
      stock,
      ...stock,
      registeredInMonth,
    };
  }

  /** Yearly stock report */
  async stockYearly(year: number) {
    const start = new Date(year, 0, 1);
    const end = new Date(year, 11, 31, 23, 59, 59, 999);
    const stock = await this.stockSnapshot(end);
    const registeredInYear = await this.prisma.extinguisher.count({
      where: { createdAt: { gte: start, lte: end } },
    });
    return {
      reportType: 'yearly',
      periodLabel: String(year),
      year,
      stock,
      ...stock,
      registeredInYear,
    };
  }

  async daily(dateStr: string) { return this.stockDaily(dateStr); }
  async monthly(year: number, month: number) { return this.stockMonthly(year, month); }
  async yearly(year: number) { return this.stockYearly(year); }

  async inspectionStatus() {
    const statuses = ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'MISSED', 'CANCELLED'] as const;
    const counts: Record<string, number> = {};
    for (const s of statuses) counts[s] = await this.prisma.inspection.count({ where: { status: s } });
    return { total: Object.values(counts).reduce((a, b) => a + b, 0), byStatus: counts };
  }

  async expiredExtinguishers(params: { page?: number; limit?: number }) {
    const page = Number(params.page) || 1;
    const limit = Number(params.limit) || 10;
    const skip = (page - 1) * limit;
    const where = { status: 'EXPIRED' as const };
    const [data, total] = await Promise.all([
      this.prisma.extinguisher.findMany({ where, skip, take: limit, orderBy: { expiryDate: 'desc' } }),
      this.prisma.extinguisher.count({ where }),
    ]);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async maintenanceHistory(params: { page?: number; limit?: number; from?: string; to?: string }) {
    const page = Number(params.page) || 1;
    const limit = Number(params.limit) || 10;
    const skip = (page - 1) * limit;
    const where: any = {};
    if (params.from || params.to) {
      where.actionDate = {};
      if (params.from) where.actionDate.gte = new Date(params.from);
      if (params.to) where.actionDate.lte = new Date(params.to);
    }
    const [data, total] = await Promise.all([
      this.prisma.maintenance.findMany({
        where, skip, take: limit, orderBy: { actionDate: 'desc' },
        include: { extinguisher: { select: { serialNumber: true, location: true } }, inspector: { select: { firstName: true, lastName: true } } },
      }),
      this.prisma.maintenance.count({ where }),
    ]);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async between(fromDate: string, toDate: string) {
    const from = this.dayStart(fromDate);
    const to = this.dayEnd(toDate);
    const stock = await this.stockSnapshot(to);
    const where = { createdAt: { gte: from, lte: to } };
    const [inspections, maintenance, extinguishers] = await Promise.all([
      this.prisma.inspection.findMany({ where, include: { extinguisher: true }, orderBy: { createdAt: 'desc' } }),
      this.prisma.maintenance.findMany({ where, include: { extinguisher: true }, orderBy: { createdAt: 'desc' } }),
      this.prisma.extinguisher.findMany({ where, orderBy: { createdAt: 'desc' } }),
    ]);
    return {
      reportType: 'range',
      periodLabel: `${fromDate} to ${toDate}`,
      from: fromDate,
      to: toDate,
      stock,
      ...stock,
      inspections,
      maintenance,
      extinguishers,
    };
  }

  /** Build export payload from report type */
  async buildExportData(params: { from: string; to: string; type?: string }) {
    const { from, to, type } = params;
    if (type === 'daily') return this.stockDaily(from);
    if (type === 'monthly') {
      const [y, m] = from.split('-').map(Number);
      return this.stockMonthly(y, m || 1);
    }
    if (type === 'yearly') return this.stockYearly(Number(from.slice(0, 4)));
    return this.between(from, to);
  }

  async exportPdf(fromDate: string, toDate: string, type?: string): Promise<Buffer> {
    const data: any = await this.buildExportData({ from: fromDate, to: toDate, type });
    const s = data.stock || data;

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      const chunks: Buffer[] = [];
      doc.on('data', (c) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(20).text('Fire Extinguisher Stock Report', { align: 'center' }).moveDown();
      doc.fontSize(11).text(`Period: ${data.periodLabel || `${fromDate} — ${toDate}`}`).moveDown();
      doc.fontSize(14).text('Stock Summary (as of end of period)', { underline: true }).moveDown(0.5);
      doc.fontSize(10)
        .text(`Total: ${s.total}`)
        .text(`Active: ${s.active} | Expired: ${s.expired}`)
        .text(`Under Inspection: ${s.underInspection} | Maintenance Required: ${s.maintenanceRequired} | Serviced: ${s.serviced}`)
        .moveDown();
      if (data.registeredToday !== undefined) {
        doc.text(`Registered on this day: ${data.registeredToday}`).moveDown();
      }
      if (data.registeredInMonth !== undefined) {
        doc.text(`Registered in month: ${data.registeredInMonth}`).moveDown();
      }
      if (data.registeredInYear !== undefined) {
        doc.text(`Registered in year: ${data.registeredInYear}`).moveDown();
      }
      const list = data.extinguishers || [];
      if (list.length) {
        doc.fontSize(14).text(`Extinguishers registered in period (${list.length})`, { underline: true }).moveDown(0.5);
        list.forEach((e: any) => doc.fontSize(10).text(`#${e.id} • ${e.serialNumber} • ${e.location} • ${e.status}`).moveDown(0.2));
      }
      doc.end();
    });
  }

  async exportCsv(fromDate: string, toDate: string, type?: string): Promise<string> {
    const data: any = await this.buildExportData({ from: fromDate, to: toDate, type });
    const s = data.stock || data;
    const lines = [
      'FIRE EXTINGUISHER STOCK REPORT',
      `Period,${data.periodLabel || `${fromDate},${toDate}`}`,
      '',
      'STOCK SUMMARY (as of end of period)',
      'Metric,Count',
      `Total,${s.total}`,
      `Active,${s.active}`,
      `Expired,${s.expired}`,
      `Under Inspection,${s.underInspection}`,
      `Maintenance Required,${s.maintenanceRequired}`,
      `Serviced,${s.serviced}`,
    ];
    if (data.registeredToday !== undefined) lines.push(`Registered Today,${data.registeredToday}`);
    if (data.registeredInMonth !== undefined) lines.push(`Registered In Month,${data.registeredInMonth}`);
    if (data.registeredInYear !== undefined) lines.push(`Registered In Year,${data.registeredInYear}`);
    const list = data.extinguishers || [];
    if (list.length) {
      lines.push('', 'EXTINGUISHERS REGISTERED IN PERIOD', 'ID,Serial Number,Location,Status,Type');
      list.forEach((e: any) => lines.push(`${e.id},${e.serialNumber},${e.location},${e.status},${e.type}`));
    }
    return lines.join('\n');
  }
}
