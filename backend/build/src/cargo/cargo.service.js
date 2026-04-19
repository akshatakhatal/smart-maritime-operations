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
exports.CargoService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let CargoService = class CargoService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    create(dto) {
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
    async update(id, dto) {
        const existing = await this.prisma.cargo.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Cargo not found');
        return this.prisma.cargo.update({ where: { id }, data: dto });
    }
    async remove(id) {
        const existing = await this.prisma.cargo.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Cargo not found');
        await this.prisma.cargo.delete({ where: { id } });
        return { message: 'Cargo deleted' };
    }
};
exports.CargoService = CargoService;
exports.CargoService = CargoService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CargoService);
//# sourceMappingURL=cargo.service.js.map