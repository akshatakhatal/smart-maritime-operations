import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class UpdateBrokerageDto {
  @IsString()
  @IsOptional()
  contractId?: string;

  @IsString()
  @IsOptional()
  brokerId?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  percentage?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  serviceFee?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  taxAmount?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  totalAmount?: number;
}
