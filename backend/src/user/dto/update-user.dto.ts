import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { Role } from '../../generated/prisma/enums';
import { IsRwandaPhone } from '../../common/validators/is-rwanda-phone.decorator';

export class UpdateUserDto {
  @ApiProperty({ required: false }) @IsOptional() @IsEmail() email?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() firstName?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() lastName?: string;
  @ApiProperty({ required: false, example: '+250788600099' })
  @IsOptional() @IsString() @IsRwandaPhone() phoneNumber?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MinLength(6) password?: string;
  @ApiProperty({ required: false, enum: ['ADMIN', 'INSPECTOR', 'USER'] })
  @IsOptional()
  @IsEnum({ ADMIN: 'ADMIN', INSPECTOR: 'INSPECTOR', USER: 'USER' } as any)
  role?: Role;
}
