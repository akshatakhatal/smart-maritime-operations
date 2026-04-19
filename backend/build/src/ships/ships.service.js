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
exports.ShipsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ShipsService = class ShipsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    create(dto) {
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
    async update(id, dto) {
        const existing = await this.prisma.ship.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Ship not found');
        return this.prisma.ship.update({ where: { id }, data: dto });
    }
    async remove(id) {
        const existing = await this.prisma.ship.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Ship not found');
        await this.prisma.ship.delete({ where: { id } });
        return { message: 'Ship deleted' };
    }
};
exports.ShipsService = ShipsService;
exports.ShipsService = ShipsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ShipsService);
//# sourceMappingURL=ships.service.js.map