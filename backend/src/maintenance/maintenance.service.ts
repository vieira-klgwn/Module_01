// ============================================================================
// MAINTENANCE SERVICE — inspectors log maintenance on fire extinguishers
// ============================================================================
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMaintenanceDto } from './dto/create-maintenance.dto';
import { UpdateMaintenanceDto } from './dto/update-maintenance.dto';

@Injectable()
export class MaintenanceService {
  constructor(private prisma: PrismaService) {}

  async findAll(params: {
    page?: number;
    limit?: number;
    search?: string;
    extinguisherId?: number;
    inspectorId?: number;
  }) {
    const page = Number(params.page) || 1;
    const limit = Number(params.limit) || 10;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (params.extinguisherId) where.extinguisherId = params.extinguisherId;
    if (params.inspectorId) where.inspectorId = params.inspectorId;
    if (params.search) {
      where.OR = [
        { actionTaken: { contains: params.search, mode: 'insensitive' } },
        { conditionObserved: { contains: params.search, mode: 'insensitive' } },
        { extinguisher: { serialNumber: { contains: params.search, mode: 'insensitive' } } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.maintenance.findMany({
        where,
        skip,
        take: limit,
        orderBy: { actionDate: 'desc' },
        include: {
          extinguisher: { select: { id: true, serialNumber: true, location: true, type: true } },
          inspector: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
      }),
      this.prisma.maintenance.count({ where }),
    ]);

    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: number) {
    const record = await this.prisma.maintenance.findUnique({
      where: { id },
      include: {
        extinguisher: true,
        inspector: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
    if (!record) throw new NotFoundException('Maintenance record not found');
    return record;
  }

  async create(dto: CreateMaintenanceDto) {
    const record = await this.prisma.maintenance.create({
      data: {
        extinguisherId: dto.extinguisherId,
        inspectorId: dto.inspectorId,
        actionTaken: dto.actionTaken,
        actionDate: dto.actionDate ? new Date(dto.actionDate) : new Date(),
        conditionObserved: dto.conditionObserved,
      },
      include: {
        extinguisher: true,
        inspector: { select: { email: true, firstName: true, lastName: true } },
      },
    });

    // After maintenance, mark extinguisher as SERVICED
    await this.prisma.extinguisher.update({
      where: { id: dto.extinguisherId },
      data: { status: 'SERVICED' },
    });

    return record;
  }

  async update(id: number, dto: UpdateMaintenanceDto) {
    await this.findOne(id);
    return this.prisma.maintenance.update({
      where: { id },
      data: {
        ...dto,
        actionDate: dto.actionDate ? new Date(dto.actionDate) : undefined,
      },
      include: {
        extinguisher: true,
        inspector: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
  }
}
