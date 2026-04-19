import { ContractStatus } from '@prisma/client';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateContractDto {
  @IsString()
  @IsNotEmpty()
  contractNumber: string;

  @IsString()
  @IsNotEmpty()
  brokerId: string;

  @IsString()
  @IsNotEmpty()
  clientId: string;

  @IsString()
  @IsNotEmpty()
  shipOwnerId: string;

  @IsString()
  @IsOptional()
  cargoId?: string;

  @IsNumber()
  @Min(0)
  freightAmount: number;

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
