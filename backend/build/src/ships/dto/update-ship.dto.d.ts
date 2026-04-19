import { ShipStatus } from '@prisma/client';
export declare class UpdateShipDto {
    shipCode?: string;
    name?: string;
    imoNumber?: string;
    type?: string;
    capacityTons?: number;
    status?: ShipStatus;
    currentPort?: string;
    ownerId?: string;
}
