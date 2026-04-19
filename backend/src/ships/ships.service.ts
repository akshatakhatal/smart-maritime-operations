import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateShipDto } from './dto/create-ship.dto';
import { UpdateShipDto } from './dto/update-ship.dto';

@Injectable()
export class ShipsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateShipDto) {
    return this.prisma.ship.create({
      data: {
        ...dto,
        capacityTons: dto.capacityTons,
      },
    });
  }

  findAll() {
    return this.prisma.ship.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async update(id: string, dto: UpdateShipDto) {
    const existing = await this.prisma.ship.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Ship not found');
    return this.prisma.ship.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    const existing = await this.prisma.ship.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Ship not found');
    await this.prisma.ship.delete({ where: { id } });
    return { message: 'Ship deleted' };
  }
}
