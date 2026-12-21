import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthenticationModule } from '@nestjs/authentication';
import { AuthorizationModule } from '@nestjs/authorization';
import { envSchema } from './config/env';
import { ACCESS_TOKEN_TTL, REFRESH_TOKEN_TTL, SIGN_IN_MAX_AGE } from './auth/auth.constants';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { TasksModule } from './tasks/tasks.module';
import { UsersModule } from './users/users.module';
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
        accessToken: { key: config.getOrThrow<string>('JWT_SECRET'), ttl: ACCESS_TOKEN_TTL },
        // Refresh tokens live in Postgres (auth/refresh-token.store.ts)
        refreshToken: { ttl: REFRESH_TOKEN_TTL, absoluteTtl: SIGN_IN_MAX_AGE },
      }),
    }),
    // Second global guard (must come after authentication): deny by default,
    // so every route must declare who may call it (@Can / @Can.Anyone / @Public)
    AuthorizationModule.forRoot(),
    // Rate limit: 100 requests a minute per IP on every route; login, register and refresh
    // set stricter limits with @Throttle(). Over the limit -> 429 Too Many Requests.
    ThrottlerModule.forRoot({ throttlers: [{ name: 'default', ttl: 60_000, limit: 100 }] }),
    PrismaModule,
    AuthModule,
    TasksModule,
    UsersModule,
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
