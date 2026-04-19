import { BrokerageService } from './brokerage.service';
import { CreateBrokerageDto } from './dto/create-brokerage.dto';
import { UpdateBrokerageDto } from './dto/update-brokerage.dto';
export declare class BrokerageController {
    private readonly brokerageService;
    constructor(brokerageService: BrokerageService);
    create(dto: CreateBrokerageDto): import("@prisma/client").Prisma.Prisma__BrokerageClient<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        brokerId: string;
        contractId: string;
        percentage: import("@prisma/client-runtime-utils").Decimal;
        serviceFee: import("@prisma/client-runtime-utils").Decimal;
        taxAmount: import("@prisma/client-runtime-utils").Decimal;
        totalAmount: import("@prisma/client-runtime-utils").Decimal;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
        contract: {
            id: string;
            status: import("@prisma/client").$Enums.ContractStatus;
            createdAt: Date;
            updatedAt: Date;
            clientId: string;
            contractNumber: string;
            brokerId: string;
            shipOwnerId: string;
            cargoId: string | null;
            freightAmount: import("@prisma/client-runtime-utils").Decimal;
            currency: string;
            signedAt: Date | null;
        };
        broker: {
            fullName: string;
            email: string;
            username: string;
            role: import("@prisma/client").$Enums.UserRole;
            id: string;
            passwordHash: string;
            refreshTokenHash: string | null;
            status: import("@prisma/client").$Enums.UserStatus;
            createdAt: Date;
            updatedAt: Date;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        brokerId: string;
        contractId: string;
        percentage: import("@prisma/client-runtime-utils").Decimal;
        serviceFee: import("@prisma/client-runtime-utils").Decimal;
        taxAmount: import("@prisma/client-runtime-utils").Decimal;
        totalAmount: import("@prisma/client-runtime-utils").Decimal;
    })[]>;
    update(id: string, dto: UpdateBrokerageDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        brokerId: string;
        contractId: string;
        percentage: import("@prisma/client-runtime-utils").Decimal;
        serviceFee: import("@prisma/client-runtime-utils").Decimal;
        taxAmount: import("@prisma/client-runtime-utils").Decimal;
        totalAmount: import("@prisma/client-runtime-utils").Decimal;
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
