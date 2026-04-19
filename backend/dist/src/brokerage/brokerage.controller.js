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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BrokerageController = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const brokerage_service_1 = require("./brokerage.service");
const create_brokerage_dto_1 = require("./dto/create-brokerage.dto");
const update_brokerage_dto_1 = require("./dto/update-brokerage.dto");
let BrokerageController = class BrokerageController {
    brokerageService;
    constructor(brokerageService) {
        this.brokerageService = brokerageService;
    }
    create(dto) {
        return this.brokerageService.create(dto);
    }
    findAll() {
        return this.brokerageService.findAll();
    }
    update(id, dto) {
        return this.brokerageService.update(id, dto);
    }
    remove(id) {
        return this.brokerageService.remove(id);
    }
};
exports.BrokerageController = BrokerageController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_brokerage_dto_1.CreateBrokerageDto]),
    __metadata("design:returntype", void 0)
], BrokerageController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], BrokerageController.prototype, "findAll", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_brokerage_dto_1.UpdateBrokerageDto]),
    __metadata("design:returntype", void 0)
], BrokerageController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BrokerageController.prototype, "remove", null);
exports.BrokerageController = BrokerageController = __decorate([
    (0, common_1.Controller)('api/brokerage'),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.BROKER),
    __metadata("design:paramtypes", [brokerage_service_1.BrokerageService])
], BrokerageController);
//# sourceMappingURL=brokerage.controller.js.map