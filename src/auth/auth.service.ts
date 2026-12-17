import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  async register(email: string, name: string, password: string) {
    return this.users.create(email.toLowerCase(), name, await this.hasher.hash(password));
  }

  async login(email: string, password: string) {
    const found = await this.users.findCredentials(email.toLowerCase());
    // Always run verify(), even for an unknown email (it checks a dummy hash),
    // so the response time does not reveal which emails exist.
    const valid = await this.hasher.verify(password, found?.passwordHash);
    if (!valid || !found) {
      throw new UnauthorizedException('Invalid email or password'); // same answer for both cases
    }
    return this.tokens.issue(String(found.user.id), { method: 'password' });
  }
}
