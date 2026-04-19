"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ReportsService = class ReportsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getSummary() {
        const [users, ships, ports, cargo, voyages, contracts, brokerage] = await Promise.all([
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
    async exportCsv(entity) {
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
    toCsv(headers, rows) {
        const escape = (value) => {
            const str = value === null || value === undefined ? '' : String(value);
            return `"${str.replace(/"/g, '""')}"`;
        };
        const lines = [headers.join(',')];
        for (const row of rows) {
            lines.push(headers.map((header) => escape(row[header])).join(','));
        }
        return lines.join('\n');
    }
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReportsService);
//# sourceMappingURL=reports.service.js.map