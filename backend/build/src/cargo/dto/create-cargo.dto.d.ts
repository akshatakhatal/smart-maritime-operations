import { CargoStatus } from '@prisma/client';
export declare class CreateCargoDto {
    cargoCode: string;
    description: string;
    weightTons: number;
    status?: CargoStatus;
    shipId?: string;
    originPortId: string;
    destinationPortId: string;
    clientId?: string;
}
