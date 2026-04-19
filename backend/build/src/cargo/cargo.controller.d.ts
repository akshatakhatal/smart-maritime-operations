import { CargoService } from './cargo.service';
import { CreateCargoDto } from './dto/create-cargo.dto';
import { UpdateCargoDto } from './dto/update-cargo.dto';
export declare class CargoController {
    private readonly cargoService;
    constructor(cargoService: CargoService);
    create(dto: CreateCargoDto): import("@prisma/client").Prisma.Prisma__CargoClient<{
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
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
        ship: {
            id: string;
            status: import("@prisma/client").$Enums.ShipStatus;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            shipCode: string;
            imoNumber: string;
            type: string;
            capacityTons: import("@prisma/client-runtime-utils").Decimal;
            currentPort: string | null;
            ownerId: string | null;
        } | null;
        originPort: {
            id: string;
            status: import("@prisma/client").$Enums.PortStatus;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            portCode: string;
            country: string;
        };
        destinationPort: {
            id: string;
            status: import("@prisma/client").$Enums.PortStatus;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            portCode: string;
            country: string;
        };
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
        } | null;
    } & {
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
    })[]>;
    update(id: string, dto: UpdateCargoDto): Promise<{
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
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
