import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { UserMicroController } from './user.micro.controller';
import { PrismaModule } from '../../../src/prisma/prisma.module';
import { UserService } from '../../../src/user/user.service';
import { AuthService } from '../../../src/auth/auth.service';
import { jwtConstants } from '../../../src/auth/constants';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    JwtModule.register({
      secret: jwtConstants.accessSecret,
      signOptions: { expiresIn: jwtConstants.accessExpiresIn as any },
    }),
  ],
  controllers: [UserMicroController],
  providers: [UserService, AuthService],
})
export class UserServiceModule {}
