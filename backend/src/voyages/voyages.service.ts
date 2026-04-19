import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVoyageDto } from './dto/create-voyage.dto';
import { UpdateVoyageDto } from './dto/update-voyage.dto';

@Injectable()
export class VoyagesService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateVoyageDto) {
    return this.prisma.voyage.create({
      data: {
        ...dto,
        departureDate: new Date(dto.departureDate),
        arrivalDate: dto.arrivalDate ? new Date(dto.arrivalDate) : null,
      },
    });
  }

  findAll() {
    return this.prisma.voyage.findMany({
      include: {
        ship: true,
        departurePort: true,
        arrivalPort: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: string, dto: UpdateVoyageDto) {
    const existing = await this.prisma.voyage.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Voyage not found');

    return this.prisma.voyage.update({
      where: { id },
      data: {
        ...dto,
        departureDate: dto.departureDate ? new Date(dto.departureDate) : undefined,
        arrivalDate: dto.arrivalDate ? new Date(dto.arrivalDate) : undefined,
      },
    });
  }

  async remove(id: string) {
    const existing = await this.prisma.voyage.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Voyage not found');
    await this.prisma.voyage.delete({ where: { id } });
    return { message: 'Voyage deleted' };
  }
}
