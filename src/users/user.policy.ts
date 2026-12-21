import { Policy } from '@nestjs/authorization';
import type { AuthUser } from './user.types';

// Only owners and admins manage accounts. Which account each may change is checked in
// UsersService.findManageable (an admin cannot touch an owner or another admin).
@Policy()
export class UserPolicy {
  manage(user: AuthUser | null) {
    return user?.role === 'owner' || user?.role === 'admin';
  }
}
