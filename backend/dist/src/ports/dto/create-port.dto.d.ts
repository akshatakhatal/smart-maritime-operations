import { PortStatus } from '@prisma/client';
export declare class CreatePortDto {
    portCode: string;
    name: string;
    country: string;
    status?: PortStatus;
}
