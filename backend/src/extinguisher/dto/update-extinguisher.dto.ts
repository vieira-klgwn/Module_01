import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsInt, IsOptional, IsString } from 'class-validator';

enum ExtinguisherStatusDto {
  ACTIVE = 'ACTIVE',
  EXPIRED = 'EXPIRED',
  UNDER_INSPECTION = 'UNDER_INSPECTION',
  MAINTENANCE_REQUIRED = 'MAINTENANCE_REQUIRED',
  SERVICED = 'SERVICED',
}

export class UpdateExtinguisherDto {
  @ApiPropertyOptional() @IsOptional() @IsString() serialNumber?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() location?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() type?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() size?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() installationDate?: string;
  @ApiPropertyOptional({ enum: ExtinguisherStatusDto }) @IsOptional() @IsEnum(ExtinguisherStatusDto) status?: ExtinguisherStatusDto;
  @ApiPropertyOptional() @IsOptional() @IsDateString() expiryDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsInt() userId?: number;
}
