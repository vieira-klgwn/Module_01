import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { Role } from '../../generated/prisma/enums';
import { IsRwandaPhone } from '../../common/validators/is-rwanda-phone.decorator';

export class CreateUserDto {
  @ApiProperty() @IsEmail() email!: string;
  @ApiProperty() @IsString() firstName!: string;
  @ApiProperty() @IsString() lastName!: string;
  @ApiProperty({ required: false, example: '+250788600099' })
  @IsOptional()
  @IsString()
  @IsRwandaPhone()
  phoneNumber?: string;
  @ApiProperty() @IsString() @MinLength(6) password!: string;

  @ApiProperty({ enum: ['ADMIN', 'INSPECTOR', 'USER'], required: false })
  @IsOptional()
  @IsEnum({ ADMIN: 'ADMIN', INSPECTOR: 'INSPECTOR', USER: 'USER' } as any)
  role?: Role;
}
