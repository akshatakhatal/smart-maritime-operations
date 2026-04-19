import { PortStatus } from '@prisma/client';
export declare class UpdatePortDto {
    portCode?: string;
    name?: string;
    country?: string;
    status?: PortStatus;
}
