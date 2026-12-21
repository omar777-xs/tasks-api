import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PasswordHasher, RefreshTokenError, TokenService } from '@nestjs/authentication';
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

  // -> { accessToken (15 min), expiresIn, refreshToken }
  async login(email: string, password: string) {
    // Suspended and deleted users are not found, so they get the same 401 as a wrong password
    const found = await this.users.findCredentials(email.toLowerCase());
    // Always run verify(), even for an unknown email (it checks a dummy hash),
    // so the response time does not reveal which emails exist.
    const valid = await this.hasher.verify(password, found?.passwordHash);
    if (!valid || !found) {
      throw new UnauthorizedException('Invalid email or password'); // same answer for both cases
    }
    return this.tokens.issue(String(found.user.id), { method: 'password' });
  }

  // Swaps a refresh token for a new pair. The old one stops working (rotation); using it again
  // later means someone copied it, and the library then ends that whole sign-in.
  async refresh(refreshToken: string) {
    try {
      return await this.tokens.refresh(refreshToken, {
        // Runs before the token is spent: a suspended or deleted user gets no new tokens
        claims: async (claims, userId) => {
          if (!(await this.users.findActiveById(Number(userId)))) {
            throw new UnauthorizedException('Invalid refresh token');
          }
          return claims;
        },
      });
    } catch (error) {
      if (error instanceof RefreshTokenError) {
        throw new UnauthorizedException('Invalid refresh token'); // invalid, expired or reused
      }
      throw error;
    }
  }

  // Signs this device out. Unknown tokens get the same answer (RFC 7009).
  async logout(refreshToken: string) {
    await this.tokens.revoke(refreshToken);
  }

  // Signs the user out of every device
  async logoutAll(userId: number) {
    await this.tokens.revokeAll(String(userId));
  }
}
