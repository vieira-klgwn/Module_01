import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateExtinguisherDto } from 'src/extinguisher/dto/create-extinguisher.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateRefillDto } from './dto/update-refill.dto';
import { CreateRefillDto } from './dto/create-refill.dto';

@Injectable()
export class RefillService {
    constructor(private readonly prisma: PrismaService
    ) {}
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
        { name: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
      ];
    }
    if (params.status) where.status = params.status;
    if (params.fromDate || params.toDate) {
      where.refill_date = {};
      if (params.fromDate) where.refill_date.gte = new Date(params.fromDate);
      if (params.toDate) where.refill_date.lte = new Date(params.toDate);
    }

    const [data, total] = await Promise.all([
      this.prisma.refill.findMany({
        where,
        skip,
        take: limit,
        orderBy: { refill_date: 'desc' },
      }),
      this.prisma.refill.count({ where }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

    async findOne(id: number) {
      const refill = await this.prisma.refill.findUnique({ where: { id } });
      if (!refill) throw new NotFoundException('Refill not found');
      return refill;
    }
  
    create(dto: CreateRefillDto) {
      return this.prisma.refill.create({ data: dto });
    }
  
    async update(id: number, dto: UpdateRefillDto) {
      await this.findOne(id); // 404 if not found
      return this.prisma.refill.update({ where: { id }, data: dto });
    }
  
    async remove(id: number) {
      await this.findOne(id);
      await this.prisma.refill.delete({ where: { id } });
      return { message: 'Refill deleted' };
    }
  
    // ----------------------------------------------------------------------
    // Bonus: stats used by the dashboard cards (totalextinguishers, totalValue...).
    // ----------------------------------------------------------------------
    async stats() {
      const [totalRefills] = await Promise.all([
        this.prisma.refill.count(),
        
      ]);
      const all = await this.prisma.refill.findMany({
        select: { price: true },
      });

      return { totalRefills, totalValue: all.reduce((sum, r) => sum + (r.price || 0), 0)  };
    }


}






