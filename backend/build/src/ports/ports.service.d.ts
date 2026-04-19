import { PrismaService } from '../prisma/prisma.service';
import { CreatePortDto } from './dto/create-port.dto';
import { UpdatePortDto } from './dto/update-port.dto';
export declare class PortsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(dto: CreatePortDto): import("@prisma/client").Prisma.Prisma__PortClient<{
        id: string;
        status: import("@prisma/client").$Enums.PortStatus;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        portCode: string;
        country: string;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<{
        id: string;
        status: import("@prisma/client").$Enums.PortStatus;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        portCode: string;
        country: string;
    }[]>;
    update(id: string, dto: UpdatePortDto): Promise<{
        id: string;
        status: import("@prisma/client").$Enums.PortStatus;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        portCode: string;
        country: string;
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
