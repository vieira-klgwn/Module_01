import { ApiProperty } from '@nestjs/swagger';
import { IsInt } from 'class-validator';

export class AssignUserDto {
  @ApiProperty({ description: 'User ID to assign this extinguisher to' })
  @IsInt()
  userId!: number;
}
