import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TokenService } from '@nestjs/authentication';
import { PrismaService } from '../prisma/prisma.service';
import { isUniqueViolation } from '../common/prisma-errors';
import type { AuthUser } from './user.types';

// Only these columns ever leave this service: never passwordHash
const publicFields = { id: true, email: true, name: true, role: true } as const;

// A user who may use the API: switched on and not deleted
const usable = { isActive: true, deletedAt: null } as const;

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tokens: TokenService,
  ) {}

  // Called on every request (jwt-auth.provider.ts): a suspended or deleted user is refused at once
  findActiveById(id: number): Promise<AuthUser | null> {
    return this.prisma.user.findFirst({ where: { id, ...usable }, select: publicFields });
  }

  // Used only by login: the one place that reads the hash. Suspended and deleted users are not found.
  async findCredentials(email: string) {
    const row = await this.prisma.user.findFirst({
      where: { email, ...usable },
      select: { ...publicFields, passwordHash: true },
    });
    if (!row) return null;
    const { passwordHash, ...user } = row;
    return { user, passwordHash };
  }

  // New accounts are always employees; only the database seed creates owners/admins
  async create(email: string, name: string, passwordHash: string): Promise<AuthUser> {
    try {
      return await this.prisma.user.create({
        data: { email, name, passwordHash, role: 'employee' },
        select: publicFields,
      });
    } catch (error) {
      if (isUniqueViolation(error)) throw new ConflictException('Email already registered');
      throw error;
    }
  }

  // GET /users: everyone who has not been deleted, with their state
  list() {
    return this.prisma.user.findMany({
      where: { deletedAt: null },
      select: { ...publicFields, isActive: true },
      orderBy: { id: 'asc' },
    });
  }

  // Suspend (active = false) or switch back on. Suspending also signs them out of every device.
  async setActive(actor: AuthUser, id: number, active: boolean) {
    await this.findManageable(actor, id);
    const user = await this.prisma.user.update({
      where: { id },
      data: { isActive: active },
      select: { ...publicFields, isActive: true },
    });
    if (!active) await this.tokens.revokeAll(String(id));
    return user;
  }

  // Soft delete: the row and its task history stay, the person can never sign in again
  async softDelete(actor: AuthUser, id: number) {
    await this.findManageable(actor, id);
    await this.prisma.user.update({ where: { id }, data: { deletedAt: new Date() } });
    await this.tokens.revokeAll(String(id));
  }

  // Who may change whom: nobody changes themselves, an owner changes anyone else,
  // an admin changes employees only. A deleted user answers 404, like a missing one.
  private async findManageable(actor: AuthUser, id: number) {
    if (actor.id === id) throw new ForbiddenException('You cannot change your own account');
    const target = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
      select: { role: true },
    });
    if (!target) throw new NotFoundException(`User ${id} not found`);
    if (actor.role !== 'owner' && target.role !== 'employee') {
      throw new ForbiddenException('Only an owner can change an owner or an admin');
    }
  }
}
