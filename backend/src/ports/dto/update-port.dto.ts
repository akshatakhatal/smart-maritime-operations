import { PortStatus } from '@prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class UpdatePortDto {
  @IsString()
  @IsOptional()
  portCode?: string;

  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  country?: string;

  @IsEnum(PortStatus)
  @IsOptional()
  status?: PortStatus;
}
