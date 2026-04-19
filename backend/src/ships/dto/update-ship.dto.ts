import { ShipStatus } from '@prisma/client';
import { IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class UpdateShipDto {
  @IsString()
  @IsOptional()
  shipCode?: string;

  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  imoNumber?: string;

  @IsString()
  @IsOptional()
  type?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  capacityTons?: number;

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
