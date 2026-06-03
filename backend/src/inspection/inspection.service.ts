// ============================================================================
// INSPECTION SERVICE — schedules and manages fire extinguisher inspections
// ============================================================================
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInspectionDto } from './dto/create-inspection.dto';
import { UpdateInspectionDto } from './dto/update-inspection.dto';

@Injectable()
export class InspectionService {
  constructor(private prisma: PrismaService) {}

  /** List inspections with pagination — supports filters by status and search */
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

    // Inspectors only see inspections assigned to them; users see what they scheduled
    if (params.role === 'INSPECTOR' && params.userId) {
      where.inspectorId = params.userId;
    } else if (params.role === 'USER' && params.userId) {
      where.scheduledById = params.userId;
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
          extinguisher: { select: { id: true, serialNumber: true, location: true, type: true } },
          scheduledBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          inspector: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
      }),
      this.prisma.inspection.count({ where }),
    ]);

    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: number) {
    const inspection = await this.prisma.inspection.findUnique({
      where: { id },
      include: {
        extinguisher: true,
        scheduledBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        inspector: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
    if (!inspection) throw new NotFoundException('Inspection not found');
    return inspection;
  }

  /** Schedule a new inspection — sets extinguisher status to UNDER_INSPECTION */
  async schedule(dto: CreateInspectionDto) {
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

  async update(id: number, dto: UpdateInspectionDto) {
    await this.findOne(id);
    return this.prisma.inspection.update({
      where: { id },
      data: {
        ...dto,
        date: dto.date ? new Date(dto.date) : undefined,
      },
      include: {
        extinguisher: true,
        scheduledBy: { select: { email: true, firstName: true } },
        inspector: { select: { email: true, firstName: true } },
      },
    });
  }

  /** Cancel an inspection — sets status to CANCELLED and restores extinguisher to ACTIVE */
  async cancel(id: number) {
    const inspection = await this.findOne(id);
    const updated = await this.prisma.inspection.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });

    await this.prisma.extinguisher.update({
      where: { id: inspection.extinguisherId },
      data: { status: 'ACTIVE' },
    });

    return updated;
  }
}
