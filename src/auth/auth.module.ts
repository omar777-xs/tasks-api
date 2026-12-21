import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuth } from './jwt-auth.provider';
import { PrismaRefreshTokenStore } from './refresh-token.store';

@Module({
  imports: [UsersModule],
  controllers: [AuthController],
  providers: [AuthService, JwtAuth, PrismaRefreshTokenStore],
})
export class AuthModule {}
