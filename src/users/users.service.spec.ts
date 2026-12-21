import { ForbiddenException, NotFoundException } from '@nestjs/common';
import type { TokenService } from '@nestjs/authentication';
import type { PrismaService } from '../prisma/prisma.service';
import type { AuthUser } from './user.types';
import { UsersService } from './users.service';

const user = (role: AuthUser['role'], id: number): AuthUser => ({
  id,
  role,
  email: `${role}@example.com`,
  name: role,
});

describe('UsersService', () => {
  const prisma = { user: { findFirst: jest.fn(), update: jest.fn() } };
  const tokens = { revokeAll: jest.fn() };
  const service = new UsersService(
    prisma as unknown as PrismaService,
    tokens as unknown as TokenService,
  );

  beforeEach(() => jest.resetAllMocks());

  it('a signed-in user is looked up only while active and not deleted', async () => {
    await service.findActiveById(3);
    expect(prisma.user.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 3, isActive: true, deletedAt: null } }),
    );
  });

  it('suspending a user also ends all their sessions', async () => {
    prisma.user.findFirst.mockResolvedValue({ role: 'employee' });
    await service.setActive(user('admin', 2), 3, false);
    expect(prisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 3 }, data: { isActive: false } }),
    );
    expect(tokens.revokeAll).toHaveBeenCalledWith('3');
  });

  it('deleting keeps the row and ends all their sessions', async () => {
    prisma.user.findFirst.mockResolvedValue({ role: 'employee' });
    await service.softDelete(user('owner', 1), 3);
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 3 },
      data: { deletedAt: expect.any(Date) },
    });
    expect(tokens.revokeAll).toHaveBeenCalledWith('3');
  });

  it.each(['owner', 'admin'] as const)('an admin cannot change an %s', async (role) => {
    prisma.user.findFirst.mockResolvedValue({ role });
    await expect(service.setActive(user('admin', 2), 9, false)).rejects.toThrow(ForbiddenException);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('nobody can change their own account', async () => {
    await expect(service.softDelete(user('owner', 1), 1)).rejects.toThrow(ForbiddenException);
  });

  it('404 for a missing or already deleted user', async () => {
    prisma.user.findFirst.mockResolvedValue(null);
    await expect(service.softDelete(user('owner', 1), 99)).rejects.toThrow(NotFoundException);
  });
});
