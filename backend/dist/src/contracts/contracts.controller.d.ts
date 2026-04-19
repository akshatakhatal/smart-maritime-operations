import { ContractsService } from './contracts.service';
import { CreateContractDto } from './dto/create-contract.dto';
import { UpdateContractDto } from './dto/update-contract.dto';
export declare class ContractsController {
    private readonly contractsService;
    constructor(contractsService: ContractsService);
    create(dto: CreateContractDto): import("@prisma/client").Prisma.Prisma__ContractClient<{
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
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
        cargo: {
            id: string;
            status: import("@prisma/client").$Enums.CargoStatus;
            createdAt: Date;
            updatedAt: Date;
            cargoCode: string;
            description: string;
            weightTons: import("@prisma/client-runtime-utils").Decimal;
            shipId: string | null;
            originPortId: string;
            destinationPortId: string;
            clientId: string | null;
        } | null;
        brokerage: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            brokerId: string;
            contractId: string;
            percentage: import("@prisma/client-runtime-utils").Decimal;
            serviceFee: import("@prisma/client-runtime-utils").Decimal;
            taxAmount: import("@prisma/client-runtime-utils").Decimal;
            totalAmount: import("@prisma/client-runtime-utils").Decimal;
        } | null;
        client: {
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
        shipOwner: {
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
    })[]>;
    update(id: string, dto: UpdateContractDto): Promise<{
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
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
