import { VoyageStatus } from '@prisma/client';
import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class UpdateVoyageDto {
  @IsString()
  @IsOptional()
  voyageCode?: string;

  @IsString()
  @IsOptional()
  shipId?: string;

  @IsString()
  @IsOptional()
  departurePortId?: string;

  @IsString()
  @IsOptional()
  arrivalPortId?: string;

  @IsDateString()
  @IsOptional()
  departureDate?: string;

  @IsDateString()
  @IsOptional()
  arrivalDate?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  earningsAmount?: number;

  @IsEnum(VoyageStatus)
  @IsOptional()
  status?: VoyageStatus;
}
