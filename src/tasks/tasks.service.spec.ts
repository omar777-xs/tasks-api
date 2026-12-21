import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import type { PrismaService } from '../prisma/prisma.service';
import type { AuthUser } from '../users/user.types';
import { TasksService, visibleTasksWhere } from './tasks.service';

const user = (role: AuthUser['role'], id = 1): AuthUser => ({
  id,
  role,
  email: `${role}@example.com`,
  name: role,
});

describe('visibleTasksWhere', () => {
  it('owner: no filter', () => {
    expect(visibleTasksWhere(user('owner'))).toEqual({});
  });

  it('admin: no sensitive projects', () => {
    expect(visibleTasksWhere(user('admin'))).toEqual({ project: { sensitive: false } });
  });

  it('employee: only assigned tasks, never sensitive', () => {
    expect(visibleTasksWhere(user('employee', 7))).toEqual({
      project: { sensitive: false },
      assignees: { some: { userId: 7 } },
    });
  });
});

describe('TasksService', () => {
  const row = { id: 1, title: 'x', assignees: [{ user: { id: 3, name: 'Nour' } }] };
  const prisma = {
    project: { findFirst: jest.fn() },
    user: { count: jest.fn() },
    task: { create: jest.fn(), findFirst: jest.fn(), update: jest.fn() },
  };
  const service = new TasksService(prisma as unknown as PrismaService);

  beforeEach(() => {
    jest.resetAllMocks();
    prisma.project.findFirst.mockResolvedValue({ id: 1 });
    prisma.task.create.mockResolvedValue(row);
    prisma.task.findFirst.mockResolvedValue(row);
  });

  it('create: an admin only matches projects that are not sensitive', async () => {
    prisma.project.findFirst.mockResolvedValue(null);
    await expect(service.create(user('admin'), { title: 'x', projectId: 3 })).rejects.toThrow(
      BadRequestException,
    );
    expect(prisma.project.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 3, sensitive: false } }),
    );
    expect(prisma.task.create).not.toHaveBeenCalled();
  });

  it('create: an owner may use a sensitive project', async () => {
    await service.create(user('owner'), { title: 'x', projectId: 3 });
    expect(prisma.project.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 3 } }),
    );
    expect(prisma.task.create).toHaveBeenCalled();
  });

  it('create: refuses a suspended or deleted assignee', async () => {
    prisma.user.count.mockResolvedValue(1); // two asked for, one usable
    await expect(
      service.create(user('owner'), { title: 'x', projectId: 1, assigneeIds: [3, 4] }),
    ).rejects.toThrow(BadRequestException);
    expect(prisma.task.create).not.toHaveBeenCalled();
  });

  it('findOne: 404 for a task the user may not see', async () => {
    prisma.task.findFirst.mockResolvedValue(null);
    await expect(service.findOne(user('employee'), 9)).rejects.toThrow(NotFoundException);
  });

  it('update: writes only the fields that were sent', async () => {
    prisma.task.update.mockResolvedValue(row);
    await service.update(user('owner'), 1, { status: 'done', title: undefined });
    expect(prisma.task.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { status: 'done' } }),
    );
  });

  it('update: 404 when the task was deleted in the meantime', async () => {
    prisma.task.update.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('gone', { code: 'P2025', clientVersion: '7' }),
    );
    await expect(service.update(user('owner'), 1, { status: 'done' })).rejects.toThrow(
      NotFoundException,
    );
  });
});
