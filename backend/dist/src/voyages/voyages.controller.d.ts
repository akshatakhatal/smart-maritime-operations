import { VoyagesService } from './voyages.service';
import { CreateVoyageDto } from './dto/create-voyage.dto';
import { UpdateVoyageDto } from './dto/update-voyage.dto';
export declare class VoyagesController {
    private readonly voyagesService;
    constructor(voyagesService: VoyagesService);
    create(dto: CreateVoyageDto): import("@prisma/client").Prisma.Prisma__VoyageClient<{
        id: string;
        status: import("@prisma/client").$Enums.VoyageStatus;
        createdAt: Date;
        updatedAt: Date;
        shipId: string;
        voyageCode: string;
        departurePortId: string;
        arrivalPortId: string;
        departureDate: Date;
        arrivalDate: Date | null;
        earningsAmount: import("@prisma/client-runtime-utils").Decimal | null;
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
        };
        departurePort: {
            id: string;
            status: import("@prisma/client").$Enums.PortStatus;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            portCode: string;
            country: string;
        };
        arrivalPort: {
            id: string;
            status: import("@prisma/client").$Enums.PortStatus;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            portCode: string;
            country: string;
        };
    } & {
        id: string;
        status: import("@prisma/client").$Enums.VoyageStatus;
        createdAt: Date;
        updatedAt: Date;
        shipId: string;
        voyageCode: string;
        departurePortId: string;
        arrivalPortId: string;
        departureDate: Date;
        arrivalDate: Date | null;
        earningsAmount: import("@prisma/client-runtime-utils").Decimal | null;
    })[]>;
    update(id: string, dto: UpdateVoyageDto): Promise<{
        id: string;
        status: import("@prisma/client").$Enums.VoyageStatus;
        createdAt: Date;
        updatedAt: Date;
        shipId: string;
        voyageCode: string;
        departurePortId: string;
        arrivalPortId: string;
        departureDate: Date;
        arrivalDate: Date | null;
        earningsAmount: import("@prisma/client-runtime-utils").Decimal | null;
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
