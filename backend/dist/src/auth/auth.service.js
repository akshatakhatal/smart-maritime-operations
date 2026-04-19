"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const bcrypt = __importStar(require("bcryptjs"));
const prisma_service_1 = require("../prisma/prisma.service");
let AuthService = class AuthService {
    prisma;
    jwtService;
    configService;
    constructor(prisma, jwtService, configService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
        this.configService = configService;
    }
    async register(dto) {
        const normalizedUsername = dto.username.trim().toLowerCase();
        const normalizedEmail = dto.email.trim().toLowerCase();
        const normalizedFullName = dto.fullName.trim();
        if (dto.role === client_1.UserRole.ADMIN) {
            throw new common_1.BadRequestException('Admin users must be created internally');
        }
        const existing = await this.prisma.user.findFirst({
            where: {
                OR: [{ email: normalizedEmail }, { username: normalizedUsername }],
            },
        });
        if (existing) {
            throw new common_1.BadRequestException('Email or username already exists');
        }
        const passwordHash = await bcrypt.hash(dto.password, 10);
        const user = await this.prisma.user.create({
            data: {
                fullName: normalizedFullName,
                email: normalizedEmail,
                username: normalizedUsername,
                passwordHash,
                role: dto.role,
                status: client_1.UserStatus.PENDING,
            },
            select: {
                id: true,
                fullName: true,
                email: true,
                username: true,
                role: true,
                status: true,
            },
        });
        return {
            message: 'Registration submitted. Await admin approval.',
            user,
        };
    }
    async login(dto) {
        const normalizedUsername = dto.username.trim().toLowerCase();
        const user = await this.prisma.user.findUnique({
            where: { username: normalizedUsername },
        });
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid username or password');
        }
        const passwordMatches = await bcrypt.compare(dto.password, user.passwordHash);
        if (!passwordMatches) {
            throw new common_1.UnauthorizedException('Invalid username or password');
        }
        if (user.status !== client_1.UserStatus.ACTIVE && user.role !== client_1.UserRole.ADMIN) {
            throw new common_1.UnauthorizedException('User is not active. Contact admin.');
        }
        const tokens = await this.issueTokens(user.id, user.username, user.role);
        const refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
        await this.prisma.user.update({
            where: { id: user.id },
            data: { refreshTokenHash },
        });
        return {
            message: 'Login successful',
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
                status: user.status,
            },
            ...tokens,
        };
    }
    async refresh(userId, refreshToken) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user || !user.refreshTokenHash) {
            throw new common_1.UnauthorizedException('Invalid refresh request');
        }
        const valid = await bcrypt.compare(refreshToken, user.refreshTokenHash);
        if (!valid) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        const tokens = await this.issueTokens(user.id, user.username, user.role);
        const refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
        await this.prisma.user.update({
            where: { id: user.id },
            data: { refreshTokenHash },
        });
        return tokens;
    }
    async logout(userId) {
        await this.prisma.user.update({
            where: { id: userId },
            data: { refreshTokenHash: null },
        });
        return { message: 'Logged out successfully' };
    }
    async issueTokens(userId, username, role) {
        const accessSecret = this.configService.get('JWT_ACCESS_SECRET', 'dev_access_secret');
        const refreshSecret = this.configService.get('JWT_REFRESH_SECRET', 'dev_refresh_secret');
        const accessExpiresIn = this.configService.get('JWT_ACCESS_EXPIRES', '15m');
        const refreshExpiresIn = this.configService.get('JWT_REFRESH_EXPIRES', '7d');
        const payload = { sub: userId, username, role };
        const accessToken = await this.jwtService.signAsync(payload, {
            secret: accessSecret,
            expiresIn: accessExpiresIn,
        });
        const refreshToken = await this.jwtService.signAsync(payload, {
            secret: refreshSecret,
            expiresIn: refreshExpiresIn,
        });
        return { accessToken, refreshToken };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService,
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map