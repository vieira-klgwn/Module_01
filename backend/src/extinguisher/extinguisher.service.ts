// ============================================================================
// EXTINGUISHER SERVICE — CRUD, assignment, and role-based data access
// ============================================================================
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateExtinguisherDto } from './dto/create-extinguisher.dto';
import { UpdateExtinguisherDto } from './dto/update-extinguisher.dto';

@Injectable()
export class ExtinguisherService {
  constructor(private prisma: PrismaService) {}

  /** Build where clause based on caller role — USER sees only assigned extinguishers */
  private accessFilter(role?: string, userId?: number) {
    if (role === 'USER' && userId) return { userId };
    return {};
  }

  async findAll(params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    fromDate?: string;
    toDate?: string;
    role?: string;
    userId?: number;
  }) {
    const page = Number(params.page) || 1;
    const limit = Number(params.limit) || 10;
    const skip = (page - 1) * limit;

    const where: any = { ...this.accessFilter(params.role, params.userId) };
    if (params.search) {
      where.OR = [
        { serialNumber: { contains: params.search, mode: 'insensitive' } },
        { location: { contains: params.search, mode: 'insensitive' } },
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

  async findOne(id: number, role?: string, userId?: number) {
    const extinguisher = await this.prisma.extinguisher.findUnique({
      where: { id },
      include: { user: { select: { id: true, firstName: true, lastName: true, email: true, phoneNumber: true } } },
    });
    if (!extinguisher) throw new NotFoundException('Extinguisher not found');
    this.assertAccess(extinguisher, role, userId);
    return extinguisher;
  }

  /** Full detail view with inspection + maintenance history */
  async findOneDetailed(id: number, role?: string, userId?: number) {
    const extinguisher = await this.prisma.extinguisher.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true, phoneNumber: true } },
        inspections: { orderBy: { date: 'desc' }, take: 20 },
        maintenanceRecords: { orderBy: { actionDate: 'desc' }, take: 20, include: { inspector: { select: { firstName: true, lastName: true } } } },
      },
    });
    if (!extinguisher) throw new NotFoundException('Extinguisher not found');
    this.assertAccess(extinguisher, role, userId);

    const complianceStatus = this.computeCompliance(extinguisher);
    return { ...extinguisher, complianceStatus };
  }

  private computeCompliance(ext: { status: string; expiryDate?: Date | null }) {
    if (ext.status === 'EXPIRED') return 'NON_COMPLIANT';
    if (ext.expiryDate && ext.expiryDate < new Date()) return 'NON_COMPLIANT';
    if (ext.status === 'MAINTENANCE_REQUIRED') return 'ATTENTION_REQUIRED';
    if (ext.status === 'UNDER_INSPECTION') return 'UNDER_REVIEW';
    return 'COMPLIANT';
  }

  private assertAccess(ext: { userId?: number | null }, role?: string, userId?: number) {
    if (role === 'USER' && userId && ext.userId !== userId) {
      throw new ForbiddenException('You can only access extinguishers assigned to you');
    }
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
      include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } },
    });
  }

  async update(id: number, dto: UpdateExtinguisherDto) {
    const existing = await this.prisma.extinguisher.findUnique({
      where: { id },
      include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } },
    });
    if (!existing) throw new NotFoundException('Extinguisher not found');

    const becameExpired =
      dto.status === 'EXPIRED' &&
      existing.status !== 'EXPIRED' &&
      !existing.policeNotified;

    const updated = await this.prisma.extinguisher.update({
      where: { id },
      data: {
        ...dto,
        installationDate: dto.installationDate ? new Date(dto.installationDate) : undefined,
        expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : undefined,
        policeNotified: becameExpired ? true : dto.status !== 'EXPIRED' ? false : undefined,
      },
      include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } },
    });

    if (becameExpired) {
      return { ...updated, notifyPolice: true };
    }
    return updated;
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.extinguisher.delete({ where: { id } });
    return { message: 'Extinguisher deleted' };
  }

  /** Assign extinguisher to a user — one user per extinguisher */
  async assignUser(extinguisherId: number, userId: number) {
    await this.findOne(extinguisherId);
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    return this.prisma.extinguisher.update({
      where: { id: extinguisherId },
      data: { userId },
      include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } },
    });
  }

  /** Remove assignment from extinguisher */
  async removeAssignment(extinguisherId: number) {
    await this.findOne(extinguisherId);
    return this.prisma.extinguisher.update({
      where: { id: extinguisherId },
      data: { userId: null },
      include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } },
    });
  }

  async getAssignee(extinguisherId: number) {
    const ext = await this.findOne(extinguisherId);
    return ext.user || null;
  }

  async findByUser(userId: number, params: { page?: number; limit?: number }) {
    const page = Number(params.page) || 1;
    const limit = Number(params.limit) || 10;
    const skip = (page - 1) * limit;
    const where = { userId };

    const [data, total] = await Promise.all([
      this.prisma.extinguisher.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.extinguisher.count({ where }),
    ]);

    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async stats(role?: string, userId?: number) {
    const where = this.accessFilter(role, userId);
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

  async findExpired() {
    return this.prisma.extinguisher.findMany({
      where: { expiryDate: { lt: new Date() }, status: { not: 'EXPIRED' } },
      include: { user: { select: { email: true, firstName: true, lastName: true } } },
    });
  }

  async markExpired(ids: number[]) {
    if (!ids.length) return { updated: 0 };
    const result = await this.prisma.extinguisher.updateMany({
      where: { id: { in: ids } },
      data: { status: 'EXPIRED' },
    });
    return { updated: result.count };
  }
}
