import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsInt, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateRefillDto {


  @ApiProperty({ description: 'Price of the extinguisher refill' })
  @IsNumber()
  @Min(0)
  price!: number;


  @ApiProperty({ required: false, type: String, format: 'date-time' })
  @IsOptional()
  @IsDateString()
  expiryDate!: string;

  @ApiProperty({ required: false, type: String, format: 'date-time' })
  @IsOptional()
  @IsDateString()
  refillDate?: string;

  @ApiProperty({ required: false, description: 'Optional ID of the refilled extinguisher' })
  @IsOptional()
  @IsInt()
  extinguisherId!: number;
}
