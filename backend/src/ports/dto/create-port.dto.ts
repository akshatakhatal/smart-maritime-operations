import { PortStatus } from '@prisma/client';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreatePortDto {
  @IsString()
  @IsNotEmpty()
  portCode: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  country: string;

  @IsEnum(PortStatus)
  @IsOptional()
  status?: PortStatus;
}
