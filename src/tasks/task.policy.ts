import { Policy } from '@nestjs/authorization';
import type { AuthUser } from '../users/user.types';

const isManager = (user: AuthUser | null) => user?.role === 'owner' || user?.role === 'admin';

// Rule 4: only an owner or an admin can create, edit or delete tasks.
// (Who can SEE which task is decided in TasksService, inside the database query.)
@Policy()
export class TaskPolicy {
  create(user: AuthUser | null) {
    return isManager(user);
  }

  update(user: AuthUser | null) {
    return isManager(user);
  }

  delete(user: AuthUser | null) {
    return isManager(user);
  }
}
