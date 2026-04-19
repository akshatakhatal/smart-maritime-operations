import { ShipStatus } from '@prisma/client';
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateShipDto {
  @IsString()
  @IsNotEmpty()
  shipCode: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  imoNumber: string;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsNumber()
  @Min(0)
  capacityTons: number;

  @IsEnum(ShipStatus)
  @IsOptional()
  status?: ShipStatus;

  @IsString()
  @IsOptional()
  currentPort?: string;

  @IsString()
  @IsOptional()
  ownerId?: string;
}
