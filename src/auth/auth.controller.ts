import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import type { AuthUser } from '../users/user.types';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  // POST /auth/register -> 201 + the new user (never the hash)
  @Public()
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto.email, dto.name, dto.password);
  }

  // POST /auth/login -> 200 + { accessToken, expiresIn }
  @Public()
  @Post('login')
  @HttpCode(200) // logging in creates nothing, so 200 not 201
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto.email, dto.password);
  }

  // GET /auth/me -> who am I (needs a token)
  @Get('me')
  @Can.Anyone()
  me(@CurrentUser() user: AuthUser) {
    return user;
  }
}
