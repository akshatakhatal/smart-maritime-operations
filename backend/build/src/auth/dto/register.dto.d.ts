import { UserRole } from '@prisma/client';
export declare class RegisterDto {
    fullName: string;
    email: string;
    username: string;
    password: string;
    role: UserRole;
}
