import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';
import type { AuthUser } from '../users/user.types';

const MINUTE = 60_000;

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  // POST /auth/register -> 201 + the new user (never the hash)
  // 5 accounts per hour per IP: stops scripts filling the users table
  @Public()
  @Throttle({ default: { limit: 5, ttl: 60 * MINUTE } })
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto.email, dto.name, dto.password);
  }

  // POST /auth/login -> 200 + { accessToken, expiresIn, refreshToken }
  // 5 tries per minute per IP: stops password guessing, and every try costs CPU (scrypt)
  @Public()
  @Throttle({ default: { limit: 5, ttl: MINUTE } })
  @Post('login')
  @HttpCode(200) // logging in creates nothing, so 200 not 201
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto.email, dto.password);
  }

  // POST /auth/refresh  body: { refreshToken } -> a new pair; the old refresh token is spent
  @Public()
  @Throttle({ default: { limit: 20, ttl: MINUTE } })
  @Post('refresh')
  @HttpCode(200)
  refresh(@Body() dto: RefreshDto) {
    return this.auth.refresh(dto.refreshToken);
  }

  // POST /auth/logout  body: { refreshToken } -> 204, this device is signed out
  @Public()
  @Throttle({ default: { limit: 20, ttl: MINUTE } })
  @Post('logout')
  @HttpCode(204)
  async logout(@Body() dto: RefreshDto) {
    await this.auth.logout(dto.refreshToken);
  }

  // POST /auth/logout-all -> 204, every device of this user is signed out
  @Can.Anyone()
  @Post('logout-all')
  @HttpCode(204)
  async logoutAll(@CurrentUser() user: AuthUser) {
    await this.auth.logoutAll(user.id);
  }

  // GET /auth/me -> who am I (needs a token)
  @Get('me')
  @Can.Anyone()
  me(@CurrentUser() user: AuthUser) {
    return user;
  }
}
