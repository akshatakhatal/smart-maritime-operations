import { PrismaService } from '../prisma/prisma.service';
export declare class ReportsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getSummary(): Promise<{
        users: number;
        ships: number;
        ports: number;
        cargo: number;
        voyages: number;
        contracts: number;
        brokerage: number;
    }>;
    exportCsv(entity: string): Promise<string>;
    private toCsv;
}
