import type { AuthUser } from '../users/user.types';

// Tells @nestjs/authentication what a "user" is, so @CurrentUser() is typed
declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: AuthUser;
    refreshTokens: false;
  }
}
