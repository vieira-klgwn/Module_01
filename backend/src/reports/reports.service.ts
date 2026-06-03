// ============================================================================
// REPORTS SERVICE — generates reports and exports PDF/CSV
// ============================================================================
import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  /** Dashboard overview stats */
  async dashboard() {
    const [users, extinguishers, inspections, maintenance, expired] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.extinguisher.count(),
      this.prisma.inspection.count(),
      this.prisma.maintenance.count(),
      this.prisma.extinguisher.count({ where: { status: 'EXPIRED' } }),
    ]);

    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [newUsers, newInspections, newMaintenance] = await Promise.all([
      this.prisma.user.count({ where: { createdAt: { gte: since } } }),
      this.prisma.inspection.count({ where: { createdAt: { gte: since } } }),
      this.prisma.maintenance.count({ where: { createdAt: { gte: since } } }),
    ]);

    return { users, extinguishers, inspections, maintenance, expired, newUsers, newInspections, newMaintenance };
  }

  /** Daily report for a specific date */
  async daily(dateStr: string) {
    const start = new Date(dateStr);
    start.setHours(0, 0, 0, 0);
    const end = new Date(dateStr);
    end.setHours(23, 59, 59, 999);

    const where = { createdAt: { gte: start, lte: end } };
    const [inspections, maintenance, extinguishers] = await Promise.all([
      this.prisma.inspection.findMany({ where, include: { extinguisher: true } }),
      this.prisma.maintenance.findMany({ where, include: { extinguisher: true } }),
      this.prisma.extinguisher.findMany({ where }),
    ]);

    return { date: dateStr, inspections, maintenance, extinguishers };
  }

  /** Monthly report */
  async monthly(year: number, month: number) {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59, 999);
    return this.between(start.toISOString(), end.toISOString());
  }

  /** Yearly report */
  async yearly(year: number) {
    const start = new Date(year, 0, 1);
    const end = new Date(year, 11, 31, 23, 59, 59, 999);
    return this.between(start.toISOString(), end.toISOString());
  }

  /** Inspection status breakdown */
  async inspectionStatus() {
    const statuses = ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const;
    const counts: Record<string, number> = {};
    for (const s of statuses) {
      counts[s] = await this.prisma.inspection.count({ where: { status: s } });
    }
    return { total: Object.values(counts).reduce((a, b) => a + b, 0), byStatus: counts };
  }

  /** List expired extinguishers */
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

  /** Maintenance history with pagination */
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
        where,
        skip,
        take: limit,
        orderBy: { actionDate: 'desc' },
        include: {
          extinguisher: { select: { serialNumber: true, location: true } },
          inspector: { select: { firstName: true, lastName: true } },
        },
      }),
      this.prisma.maintenance.count({ where }),
    ]);

    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  /** Generic date-range report */
  async between(fromDate: string, toDate: string) {
    const from = new Date(fromDate);
    const to = new Date(toDate);
    const where = { createdAt: { gte: from, lte: to } };

    const [inspections, maintenance, extinguishers] = await Promise.all([
      this.prisma.inspection.findMany({ where, include: { extinguisher: true }, orderBy: { createdAt: 'desc' } }),
      this.prisma.maintenance.findMany({ where, include: { extinguisher: true }, orderBy: { createdAt: 'desc' } }),
      this.prisma.extinguisher.findMany({ where, orderBy: { createdAt: 'desc' } }),
    ]);

    return { from, to, inspections, maintenance, extinguishers };
  }

  /** Export report as PDF using pdfkit */
  async exportPdf(fromDate: string, toDate: string): Promise<Buffer> {
    const data = await this.between(fromDate, toDate);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      const chunks: Buffer[] = [];
      doc.on('data', (c) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(20).text('Fire Extinguisher Report', { align: 'center' }).moveDown();
      doc.fontSize(11)
        .text(`Period: ${data.from.toDateString()} — ${data.to.toDateString()}`)
        .text(`Extinguishers: ${data.extinguishers.length} | Inspections: ${data.inspections.length} | Maintenance: ${data.maintenance.length}`)
        .moveDown();

      doc.fontSize(14).text('Extinguishers', { underline: true }).moveDown(0.5);
      data.extinguishers.forEach((e) => {
        doc.fontSize(10).text(`#${e.id} • ${e.serialNumber} • ${e.location} • ${e.status}`).moveDown(0.3);
      });
      doc.moveDown();

      doc.fontSize(14).text('Inspections', { underline: true }).moveDown(0.5);
      data.inspections.forEach((i) => {
        doc.fontSize(10).text(`#${i.id} • ${i.status} • ${i.date.toDateString()} ${i.time}`).moveDown(0.3);
      });
      doc.moveDown();

      doc.fontSize(14).text('Maintenance', { underline: true }).moveDown(0.5);
      data.maintenance.forEach((m) => {
        doc.fontSize(10).text(`#${m.id} • ${m.actionTaken} • ${m.actionDate.toDateString()}`).moveDown(0.3);
      });

      doc.end();
    });
  }

  /** Export report as CSV — simple comma-separated format */
  async exportCsv(fromDate: string, toDate: string): Promise<string> {
    const data = await this.between(fromDate, toDate);
    const lines: string[] = [];

    lines.push('FIRE EXTINGUISHER MANAGEMENT REPORT');
    lines.push(`Period,${data.from.toISOString()},${data.to.toISOString()}`);
    lines.push('');

    lines.push('EXTINGUISHERS');
    lines.push('ID,Serial Number,Location,Type,Size,Status,Installation Date,Expiry Date');
    data.extinguishers.forEach((e) => {
      lines.push([
        e.id, e.serialNumber, e.location, e.type, e.size, e.status,
        e.installationDate?.toISOString() || '', e.expiryDate?.toISOString() || '',
      ].join(','));
    });
    lines.push('');

    lines.push('INSPECTIONS');
    lines.push('ID,Extinguisher ID,Date,Time,Status');
    data.inspections.forEach((i) => {
      lines.push([i.id, i.extinguisherId, i.date.toISOString(), i.time, i.status].join(','));
    });
    lines.push('');

    lines.push('MAINTENANCE');
    lines.push('ID,Extinguisher ID,Action,Date,Condition');
    data.maintenance.forEach((m) => {
      lines.push([m.id, m.extinguisherId, `"${m.actionTaken}"`, m.actionDate.toISOString(), `"${m.conditionObserved}"`].join(','));
    });

    return lines.join('\n');
  }
}
