import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateContractDto } from './dto/create-contract.dto';
import { UpdateContractDto } from './dto/update-contract.dto';

@Injectable()
export class ContractsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateContractDto) {
    return this.prisma.contract.create({
      data: {
        ...dto,
        signedAt: dto.signedAt ? new Date(dto.signedAt) : null,
      },
    });
  }

  findAll() {
    return this.prisma.contract.findMany({
      include: {
        broker: true,
        client: true,
        shipOwner: true,
        cargo: true,
        brokerage: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: string, dto: UpdateContractDto) {
    const existing = await this.prisma.contract.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Contract not found');

    return this.prisma.contract.update({
      where: { id },
      data: {
        ...dto,
        signedAt: dto.signedAt ? new Date(dto.signedAt) : undefined,
      },
    });
  }

  async remove(id: string) {
    const existing = await this.prisma.contract.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Contract not found');
    await this.prisma.contract.delete({ where: { id } });
    return { message: 'Contract deleted' };
  }
}
