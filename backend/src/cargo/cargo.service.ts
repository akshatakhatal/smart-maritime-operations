import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCargoDto } from './dto/create-cargo.dto';
import { UpdateCargoDto } from './dto/update-cargo.dto';

@Injectable()
export class CargoService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateCargoDto) {
    return this.prisma.cargo.create({ data: dto });
  }

  findAll() {
    return this.prisma.cargo.findMany({
      include: {
        ship: true,
        originPort: true,
        destinationPort: true,
        client: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: string, dto: UpdateCargoDto) {
    const existing = await this.prisma.cargo.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Cargo not found');
    return this.prisma.cargo.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    const existing = await this.prisma.cargo.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Cargo not found');
    await this.prisma.cargo.delete({ where: { id } });
    return { message: 'Cargo deleted' };
  }
}
