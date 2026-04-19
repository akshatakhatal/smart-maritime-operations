import { ContractStatus } from '@prisma/client';
import { IsDateString, IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class UpdateContractDto {
  @IsString()
  @IsOptional()
  contractNumber?: string;

  @IsString()
  @IsOptional()
  brokerId?: string;

  @IsString()
  @IsOptional()
  clientId?: string;

  @IsString()
  @IsOptional()
  shipOwnerId?: string;

  @IsString()
  @IsOptional()
  cargoId?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  freightAmount?: number;

  @IsString()
  @IsOptional()
  currency?: string;

  @IsEnum(ContractStatus)
  @IsOptional()
  status?: ContractStatus;

  @IsDateString()
  @IsOptional()
  signedAt?: string;
}
