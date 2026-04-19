import { CargoStatus } from '@prisma/client';
import { IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class UpdateCargoDto {
  @IsString()
  @IsOptional()
  cargoCode?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  weightTons?: number;

  @IsEnum(CargoStatus)
  @IsOptional()
  status?: CargoStatus;

  @IsString()
  @IsOptional()
  shipId?: string;

  @IsString()
  @IsOptional()
  originPortId?: string;

  @IsString()
  @IsOptional()
  destinationPortId?: string;

  @IsString()
  @IsOptional()
  clientId?: string;
}
