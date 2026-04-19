import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary() {
    const [users, ships, ports, cargo, voyages, contracts, brokerage] =
      await Promise.all([
        this.prisma.user.count(),
        this.prisma.ship.count(),
        this.prisma.port.count(),
        this.prisma.cargo.count(),
        this.prisma.voyage.count(),
        this.prisma.contract.count(),
        this.prisma.brokerage.count(),
      ]);

    return { users, ships, ports, cargo, voyages, contracts, brokerage };
  }

  async exportCsv(entity: string): Promise<string> {
    switch (entity) {
      case 'users': {
        const rows = await this.prisma.user.findMany({
          select: { id: true, fullName: true, email: true, username: true, role: true, status: true },
        });
        return this.toCsv(['id', 'fullName', 'email', 'username', 'role', 'status'], rows);
      }
      case 'ships': {
        const rows = await this.prisma.ship.findMany({
          select: { id: true, shipCode: true, name: true, imoNumber: true, type: true, capacityTons: true, status: true },
        });
        return this.toCsv(['id', 'shipCode', 'name', 'imoNumber', 'type', 'capacityTons', 'status'], rows);
      }
      case 'ports': {
        const rows = await this.prisma.port.findMany({
          select: { id: true, portCode: true, name: true, country: true, status: true },
        });
        return this.toCsv(['id', 'portCode', 'name', 'country', 'status'], rows);
      }
      case 'cargo': {
        const rows = await this.prisma.cargo.findMany({
          select: { id: true, cargoCode: true, description: true, weightTons: true, status: true },
        });
        return this.toCsv(['id', 'cargoCode', 'description', 'weightTons', 'status'], rows);
      }
      default:
        throw new Error('Unsupported report entity');
    }
  }

  private toCsv(headers: string[], rows: Record<string, unknown>[]) {
    const escape = (value: unknown) => {
      const str = value === null || value === undefined ? '' : String(value);
      return `"${str.replace(/"/g, '""')}"`;
    };

    const lines = [headers.join(',')];
    for (const row of rows) {
      lines.push(headers.map((header) => escape(row[header])).join(','));
    }

    return lines.join('\n');
  }
}
