import { Injectable } from '@nestjs/common';
import { AuthenticationRegistry, JwtBearerProvider } from '@nestjs/authentication';
import { UsersService } from '../users/users.service';
import type { AuthUser } from '../users/user.types';
import './auth.types';

// Reads "Authorization: Bearer <token>" on every request.
// The package checks the signature and expiry; validate() loads the user from the database,
// so a suspended or deleted user, or a changed role, takes effect on the very next request
// (the role is not in the token).
@Injectable()
export class JwtAuth extends JwtBearerProvider<AuthUser> {
  constructor(
    private readonly users: UsersService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this, { order: 1 });
  }

  validate({ sub }: { sub?: string }) {
    const id = Number(sub);
    return Number.isInteger(id) && id > 0 ? this.users.findActiveById(id) : null;
  }
}
