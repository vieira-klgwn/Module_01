import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsInt, IsOptional, IsString } from 'class-validator';

enum ExtinguisherStatusDto {
  ACTIVE = 'ACTIVE',
  EXPIRED = 'EXPIRED',
  UNDER_INSPECTION = 'UNDER_INSPECTION',
  MAINTENANCE_REQUIRED = 'MAINTENANCE_REQUIRED',
  SERVICED = 'SERVICED',
}

enum ExtinguisherTypeDto {
  WATER = 'WATER',
  FOAM = 'FOAM',
  DRY_CHEMICAL = 'DRY_CHEMICAL',
  CO2 = 'CO2',
}

export class CreateExtinguisherDto {
  @ApiProperty({ description: 'Unique serial number' })
  @IsString()
  serialNumber!: string;

  @ApiProperty({ example: 'Building A - Floor 2' })
  @IsString()
  location!: string;

  @ApiProperty({ example: 'CO2', description: 'Extinguisher type' })
  @IsString()
  type!: ExtinguisherTypeDto;



  @ApiProperty({ example: '5kg', description: 'Extinguisher size' })
  @IsString()
  size!: string;

  @ApiPropertyOptional({ type: String, format: 'date-time' })
  @IsOptional()
  @IsDateString()
  installationDate?: string;

  @ApiPropertyOptional({ enum: ExtinguisherStatusDto, default: 'ACTIVE' })
  @IsOptional()
  @IsEnum(ExtinguisherStatusDto)
  status?: ExtinguisherStatusDto;

  @ApiPropertyOptional({ type: String, format: 'date-time', description: 'Expiry date for compliance tracking' })
  @IsOptional()
  @IsDateString()
  expiryDate?: string;

  @ApiPropertyOptional({ description: 'Optional assigned user ID' })
  @IsOptional()
  @IsInt()
  userId?: number;
}
