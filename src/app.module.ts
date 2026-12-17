import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthenticationModule } from '@nestjs/authentication';
import { AuthorizationModule } from '@nestjs/authorization';
import { envSchema } from './config/env';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { TasksModule } from './tasks/tasks.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    // Reads .env and checks it with envSchema: the app won't start with a missing or short value
    ConfigModule.forRoot({ isGlobal: true, validationSchema: envSchema }),
    // Global guard: every route answers 401 without a valid token, unless marked @Public()
    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        accessToken: { key: config.getOrThrow<string>('JWT_SECRET'), ttl: '1h' },
        refreshToken: false,
      }),
    }),
    // Second global guard (must come after authentication): deny by default,
    // so every route must declare who may call it (@Can / @Can.Anyone / @Public)
    AuthorizationModule.forRoot(),
    PrismaModule,
    AuthModule,
    TasksModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
