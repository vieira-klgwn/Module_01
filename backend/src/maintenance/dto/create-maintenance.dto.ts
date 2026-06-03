import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsInt, IsString } from 'class-validator';

export class CreateMaintenanceDto {
  @ApiProperty({ description: 'Fire extinguisher ID' })
  @IsInt()
  extinguisherId!: number;

  @ApiProperty({ description: 'Inspector user ID' })
  @IsInt()
  inspectorId!: number;

  @ApiProperty({ example: 'Replaced pressure gauge and recharged' })
  @IsString()
  actionTaken!: string;

  @ApiPropertyOptional({ example: '2026-06-01' })
  @IsDateString()
  actionDate?: string;

  @ApiProperty({ example: 'Good — no visible damage' })
  @IsString()
  conditionObserved!: string;
}
