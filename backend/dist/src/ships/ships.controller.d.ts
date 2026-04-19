import { ShipsService } from './ships.service';
import { CreateShipDto } from './dto/create-ship.dto';
import { UpdateShipDto } from './dto/update-ship.dto';
export declare class ShipsController {
    private readonly shipsService;
    constructor(shipsService: ShipsService);
    create(dto: CreateShipDto): import("@prisma/client").Prisma.Prisma__ShipClient<{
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
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<{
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
    }[]>;
    update(id: string, dto: UpdateShipDto): Promise<{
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
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
