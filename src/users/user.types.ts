import type { Role } from '../generated/prisma/client';

// What the rest of the app knows about a user. The password hash is never part of it.
export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: Role;
}
