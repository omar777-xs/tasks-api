import { Injectable } from '@nestjs/common';
import {
  AuthenticationStorage,
  type RefreshTokenRecord,
  type RefreshTokenStore,
} from '@nestjs/authentication';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SIGN_IN_MAX_AGE_MS } from './auth.constants';

// Where TokenService keeps refresh tokens: Postgres, so they survive a restart and work
// across several servers. TokenService does the security logic (hashing, rotation, reuse
// detection); this class only reads and writes rows, following each method's rule in
// RefreshTokenStore.
@Injectable()
export class PrismaRefreshTokenStore implements RefreshTokenStore {
  constructor(
    private readonly prisma: PrismaService,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ refreshTokens: this });
  }

  async getRefreshToken(id: string): Promise<RefreshTokenRecord | undefined> {
    const row = await this.prisma.refreshToken.findUnique({ where: { id } });
    if (!row) return undefined;
    const { usedAt, claims, ...rest } = row;
    // optional fields come back absent, never null (the interface's rule)
    return {
      ...rest,
      ...(usedAt && { usedAt }),
      ...(claims !== null && { claims: claims as Record<string, unknown> }),
    };
  }

  async saveRefreshToken(record: RefreshTokenRecord): Promise<void> {
    const { claims, usedAt, ...rest } = record;
    await this.prisma.$transaction([
      // Keep the tables small: a sign-in past its absolute lifetime can never be used again,
      // and every token of a family revoked that long ago has expired too
      this.prisma.refreshToken.deleteMany({ where: { familyExpiresAt: { lt: record.createdAt } } }),
      this.prisma.revokedTokenFamily.deleteMany({
        where: { revokedAt: { lt: new Date(record.createdAt.getTime() - SIGN_IN_MAX_AGE_MS) } },
      }),
      this.prisma.refreshToken.create({
        data: {
          ...rest,
          usedAt: usedAt ?? null,
          claims: claims === undefined ? Prisma.DbNull : (claims as Prisma.InputJsonValue),
        },
      }),
    ]);
  }

  // One conditional UPDATE: of two requests racing with the same token, exactly one wins
  async markRefreshTokenUsed(id: string, at: Date): Promise<boolean> {
    const { count } = await this.prisma.refreshToken.updateMany({
      where: { id, usedAt: null },
      data: { usedAt: at },
    });
    return count === 1;
  }

  // INSERT ... ON CONFLICT DO NOTHING: safe when two requests revoke the same family at once
  async revokeRefreshTokenFamily(familyId: string): Promise<void> {
    await this.prisma.revokedTokenFamily.createMany({ data: [{ familyId }], skipDuplicates: true });
  }

  async isRefreshTokenFamilyRevoked(familyId: string): Promise<boolean> {
    const row = await this.prisma.revokedTokenFamily.findUnique({ where: { familyId } });
    return row !== null;
  }

  async revokeUserRefreshTokens(userId: string): Promise<void> {
    const families = await this.prisma.refreshToken.findMany({
      where: { userId },
      distinct: ['familyId'],
      select: { familyId: true },
    });
    if (families.length === 0) return;
    await this.prisma.revokedTokenFamily.createMany({
      data: families.map(({ familyId }) => ({ familyId })),
      skipDuplicates: true,
    });
  }
}
