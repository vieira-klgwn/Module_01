import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsInt, IsOptional, IsString } from 'class-validator';

export class CreateInspectionDto {
  @ApiProperty({ description: 'ID of the fire extinguisher to inspect' })
  @IsInt()
  extinguisherId!: number;

  @ApiProperty({ description: 'ID of the user scheduling the inspection' })
  @IsInt()
  scheduledById!: number;

  @ApiPropertyOptional({ description: 'ID of the inspector assigned (optional)' })
  @IsOptional()
  @IsInt()
  inspectorId?: number;

  @ApiProperty({ example: '2026-06-15', description: 'Inspection date (ISO string)' })
  @IsDateString()
  date!: string;

  @ApiProperty({ example: '10:30', description: 'Inspection time (HH:mm)' })
  @IsString()
  time!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}
