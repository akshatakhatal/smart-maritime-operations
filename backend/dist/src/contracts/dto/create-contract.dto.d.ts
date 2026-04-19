import { ContractStatus } from '@prisma/client';
export declare class CreateContractDto {
    contractNumber: string;
    brokerId: string;
    clientId: string;
    shipOwnerId: string;
    cargoId?: string;
    freightAmount: number;
    currency?: string;
    status?: ContractStatus;
    signedAt?: string;
}
