import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBrokerageDto } from './dto/create-brokerage.dto';
import { UpdateBrokerageDto } from './dto/update-brokerage.dto';

@Injectable()
export class BrokerageService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateBrokerageDto) {
    return this.prisma.brokerage.create({ data: dto });
  }

  findAll() {
    return this.prisma.brokerage.findMany({
      include: { contract: true, broker: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: string, dto: UpdateBrokerageDto) {
    const existing = await this.prisma.brokerage.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Brokerage record not found');
    return this.prisma.brokerage.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    const existing = await this.prisma.brokerage.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Brokerage record not found');
    await this.prisma.brokerage.delete({ where: { id } });
    return { message: 'Brokerage deleted' };
  }
}
