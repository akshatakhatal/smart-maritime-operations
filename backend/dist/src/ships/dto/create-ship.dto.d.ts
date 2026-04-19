import { ShipStatus } from '@prisma/client';
export declare class CreateShipDto {
    shipCode: string;
    name: string;
    imoNumber: string;
    type: string;
    capacityTons: number;
    status?: ShipStatus;
    currentPort?: string;
    ownerId?: string;
}
