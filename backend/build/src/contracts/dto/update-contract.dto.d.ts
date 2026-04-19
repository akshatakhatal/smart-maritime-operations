import { ContractStatus } from '@prisma/client';
export declare class UpdateContractDto {
    contractNumber?: string;
    brokerId?: string;
    clientId?: string;
    shipOwnerId?: string;
    cargoId?: string;
    freightAmount?: number;
    currency?: string;
    status?: ContractStatus;
    signedAt?: string;
}
