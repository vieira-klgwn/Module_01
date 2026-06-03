// ============================================================================
// INSPECTION SERVICE — scheduling, workflow, role-based access
// ============================================================================
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInspectionDto } from './dto/create-inspection.dto';
import { UpdateInspectionDto } from './dto/update-inspection.dto';

/** Valid status transitions — prevents invalid workflow jumps */
const TRANSITIONS: Record<string, string[]> = {
  SCHEDULED: ['IN_PROGRESS', 'MISSED', 'CANCELLED'],
  IN_PROGRESS: ['COMPLETED', 'MISSED'],
  COMPLETED: [],
  MISSED: [],
  CANCELLED: [],
};

@Injectable()
export class InspectionService {
  constructor(private prisma: PrismaService) {}

  /** USER sees inspections for their assigned extinguishers only */
  private async userExtinguisherIds(userId: number): Promise<number[]> {
    const exts = await this.prisma.extinguisher.findMany({
      where: { userId },
      select: { id: true },
    });
    return exts.map((e) => e.id);
  }

  async findAll(params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    userId?: number;
    role?: string;
  }) {
    const page = Number(params.page) || 1;
    const limit = Number(params.limit) || 10;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (params.status) where.status = params.status;

    if (params.role === 'INSPECTOR' && params.userId) {
      where.inspectorId = params.userId;
    } else if (params.role === 'USER' && params.userId) {
      const ids = await this.userExtinguisherIds(params.userId);
      where.extinguisherId = { in: ids.length ? ids : [-1] };
    }

    if (params.search) {
      where.OR = [
        { notes: { contains: params.search, mode: 'insensitive' } },
        { extinguisher: { serialNumber: { contains: params.search, mode: 'insensitive' } } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.inspection.findMany({
        where,
        skip,
        take: limit,
        orderBy: { date: 'desc' },
        include: {
          extinguisher: { select: { id: true, serialNumber: true, location: true, type: true, userId: true } },
          scheduledBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          inspector: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
      }),
      this.prisma.inspection.count({ where }),
    ]);

    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: number, role?: string, userId?: number) {
    const inspection = await this.prisma.inspection.findUnique({
      where: { id },
      include: {
        extinguisher: true,
        scheduledBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        inspector: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
    if (!inspection) throw new NotFoundException('Inspection not found');
    await this.assertAccess(inspection, role, userId);
    return inspection;
  }

  private async assertAccess(inspection: { extinguisher: { userId?: number | null } }, role?: string, userId?: number) {
    if (role === 'USER' && userId && inspection.extinguisher.userId !== userId) {
      throw new ForbiddenException('You can only view inspections for your assigned extinguishers');
    }
  }

  async schedule(dto: CreateInspectionDto & { role?: string; userId?: number }) {
    const ext = await this.prisma.extinguisher.findUnique({ where: { id: dto.extinguisherId } });
    if (!ext) throw new NotFoundException('Extinguisher not found');

    if (dto.role === 'USER' && dto.userId && ext.userId !== dto.userId) {
      throw new ForbiddenException('You can only schedule inspections for extinguishers assigned to you');
    }

    const inspection = await this.prisma.inspection.create({
      data: {
        extinguisherId: dto.extinguisherId,
        scheduledById: dto.scheduledById,
        inspectorId: dto.inspectorId,
        date: new Date(dto.date),
        time: dto.time,
        notes: dto.notes,
      },
      include: {
        extinguisher: true,
        scheduledBy: { select: { email: true, firstName: true } },
        inspector: { select: { email: true, firstName: true } },
      },
    });

    await this.prisma.extinguisher.update({
      where: { id: dto.extinguisherId },
      data: { status: 'UNDER_INSPECTION' },
    });

    return inspection;
  }

  /** General update — notes, date, time (NOT status — use updateStatus) */
  async update(id: number, dto: UpdateInspectionDto, role?: string) {
    const inspection = await this.findOne(id);
    if (dto.status) {
      throw new BadRequestException('Use the status endpoint to change inspection status');
    }
    if (role === 'USER') {
      throw new ForbiddenException('Users cannot modify inspection records');
    }
    return this.prisma.inspection.update({
      where: { id },
      data: { ...dto, date: dto.date ? new Date(dto.date) : undefined },
      include: { extinguisher: true, inspector: { select: { firstName: true, lastName: true } } },
    });
  }

  /** Only INSPECTOR may change status — validates workflow transitions */
  async updateStatus(id: number, status: string, notes?: string) {
    const inspection = await this.findOne(id);
    const current = inspection.status as string;
    const allowed = TRANSITIONS[current] || [];

    if (!allowed.includes(status)) {
      throw new BadRequestException(
        `Cannot transition from ${current} to ${status}. Allowed: ${allowed.join(', ') || 'none'}`,
      );
    }

    const updated = await this.prisma.inspection.update({
      where: { id },
      data: { status: status as any, notes: notes ?? inspection.notes },
      include: { extinguisher: true },
    });

    // Restore extinguisher status after completion/miss/cancel
    if (status === 'COMPLETED') {
      await this.prisma.extinguisher.update({
        where: { id: inspection.extinguisherId },
        data: { status: 'SERVICED' },
      });
    } else if (status === 'MISSED' || status === 'CANCELLED') {
      await this.prisma.extinguisher.update({
        where: { id: inspection.extinguisherId },
        data: { status: 'ACTIVE' },
      });
    } else if (status === 'IN_PROGRESS') {
      await this.prisma.extinguisher.update({
        where: { id: inspection.extinguisherId },
        data: { status: 'UNDER_INSPECTION' },
      });
    }

    return updated;
  }

  async cancel(id: number, role?: string, userId?: number) {
    const inspection = await this.findOne(id, role, userId);
    if (role === 'USER') {
      throw new ForbiddenException('Users cannot cancel inspections directly');
    }
    return this.updateStatus(id, 'CANCELLED');
  }
}
