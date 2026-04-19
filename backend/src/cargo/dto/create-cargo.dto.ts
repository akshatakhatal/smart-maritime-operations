import { CargoStatus } from '@prisma/client';
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateCargoDto {
  @IsString()
  @IsNotEmpty()
  cargoCode: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsNumber()
  @Min(0)
  weightTons: number;

  @IsEnum(CargoStatus)
  @IsOptional()
  status?: CargoStatus;

  @IsString()
  @IsOptional()
  shipId?: string;

  @IsString()
  @IsNotEmpty()
  originPortId: string;

  @IsString()
  @IsNotEmpty()
  destinationPortId: string;

  @IsString()
  @IsOptional()
  clientId?: string;
}
