import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { isUniqueViolation } from '../common/prisma-errors';
import type { AuthUser } from './user.types';

// Only these columns ever leave this service: never passwordHash
const publicFields = { id: true, email: true, name: true, role: true } as const;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: number): Promise<AuthUser | null> {
    return this.prisma.user.findUnique({ where: { id }, select: publicFields });
  }

  // Used only by login: the one place that reads the hash
  async findCredentials(email: string) {
    const row = await this.prisma.user.findUnique({
      where: { email },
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
}
