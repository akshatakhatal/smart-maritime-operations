import { VoyageStatus } from '@prisma/client';
export declare class CreateVoyageDto {
    voyageCode: string;
    shipId: string;
    departurePortId: string;
    arrivalPortId: string;
    departureDate: string;
    arrivalDate?: string;
    earningsAmount?: number;
    status?: VoyageStatus;
}
