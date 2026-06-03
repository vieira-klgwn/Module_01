// ============================================================================
// EXTINGUISHER SERVICE — Fire Extinguisher microservice business logic
// ============================================================================
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateExtinguisherDto } from './dto/create-extinguisher.dto';
import { UpdateExtinguisherDto } from './dto/update-extinguisher.dto';

@Injectable()
export class ExtinguisherService {
  constructor(private prisma: PrismaService) {}

  async findAll(params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    fromDate?: string;
    toDate?: string;
  }) {
    const page = Number(params.page) || 1;
    const limit = Number(params.limit) || 10;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (params.search) {
      where.OR = [
        { serialNumber: { contains: params.search, mode: 'insensitive' } },
        { location: { contains: params.search, mode: 'insensitive' } },
        { type: { contains: params.search, mode: 'insensitive' } },
      ];
    }
    if (params.status) where.status = params.status;
    if (params.fromDate || params.toDate) {
      where.createdAt = {};
      if (params.fromDate) where.createdAt.gte = new Date(params.fromDate);
      if (params.toDate) where.createdAt.lte = new Date(params.toDate);
    }

    const [data, total] = await Promise.all([
      this.prisma.extinguisher.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } },
      }),
      this.prisma.extinguisher.count({ where }),
    ]);

    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: number) {
    const extinguisher = await this.prisma.extinguisher.findUnique({
      where: { id },
      include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } },
    });
    if (!extinguisher) throw new NotFoundException('Extinguisher not found');
    return extinguisher;
  }

  create(dto: CreateExtinguisherDto) {
    return this.prisma.extinguisher.create({
      data: {
        serialNumber: dto.serialNumber,
        location: dto.location,
        type: dto.type,
        size: dto.size,
        installationDate: dto.installationDate ? new Date(dto.installationDate) : undefined,
        status: dto.status,
        expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : undefined,
        userId: dto.userId,
      },
    });
  }

  async update(id: number, dto: UpdateExtinguisherDto) {
    await this.findOne(id);
    return this.prisma.extinguisher.update({
      where: { id },
      data: {
        ...dto,
        installationDate: dto.installationDate ? new Date(dto.installationDate) : undefined,
        expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : undefined,
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.extinguisher.delete({ where: { id } });
    return { message: 'Extinguisher deleted' };
  }

  /** Dashboard stats for the report service */
  async stats() {
    const [total, active, expired, underInspection, maintenanceRequired] = await Promise.all([
      this.prisma.extinguisher.count(),
      this.prisma.extinguisher.count({ where: { status: 'ACTIVE' } }),
      this.prisma.extinguisher.count({ where: { status: 'EXPIRED' } }),
      this.prisma.extinguisher.count({ where: { status: 'UNDER_INSPECTION' } }),
      this.prisma.extinguisher.count({ where: { status: 'MAINTENANCE_REQUIRED' } }),
    ]);
    return { total, active, expired, underInspection, maintenanceRequired };
  }

  /** Cron job helper — find extinguishers past expiry date */
  async findExpired() {
    return this.prisma.extinguisher.findMany({
      where: {
        expiryDate: { lt: new Date() },
        status: { not: 'EXPIRED' },
      },
      include: { user: { select: { email: true, firstName: true, lastName: true } } },
    });
  }

  /** Mark extinguishers as EXPIRED (called by notification cron) */
  async markExpired(ids: number[]) {
    if (!ids.length) return { updated: 0 };
    const result = await this.prisma.extinguisher.updateMany({
      where: { id: { in: ids } },
      data: { status: 'EXPIRED' },
    });
    return { updated: result.count };
  }
}
