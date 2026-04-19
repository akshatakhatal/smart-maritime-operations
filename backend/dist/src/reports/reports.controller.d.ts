import { ReportsService } from './reports.service';
export declare class ReportsController {
    private readonly reportsService;
    constructor(reportsService: ReportsService);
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
}
