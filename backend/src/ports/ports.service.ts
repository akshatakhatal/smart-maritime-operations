import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePortDto } from './dto/create-port.dto';
import { UpdatePortDto } from './dto/update-port.dto';

@Injectable()
export class PortsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreatePortDto) {
    return this.prisma.port.create({ data: dto });
  }

  findAll() {
    return this.prisma.port.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async update(id: string, dto: UpdatePortDto) {
    const existing = await this.prisma.port.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Port not found');
    return this.prisma.port.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    const existing = await this.prisma.port.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Port not found');
    await this.prisma.port.delete({ where: { id } });
    return { message: 'Port deleted' };
  }
}
