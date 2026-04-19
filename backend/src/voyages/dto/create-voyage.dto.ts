import { VoyageStatus } from '@prisma/client';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateVoyageDto {
  @IsString()
  @IsNotEmpty()
  voyageCode: string;

  @IsString()
  @IsNotEmpty()
  shipId: string;

  @IsString()
  @IsNotEmpty()
  departurePortId: string;

  @IsString()
  @IsNotEmpty()
  arrivalPortId: string;

  @IsDateString()
  departureDate: string;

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
