import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { isForeignKeyViolation } from '../common/prisma-errors';
import type { AuthUser } from '../users/user.types';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { ListTasksQuery } from './dto/list-tasks.query';

// The fields every task response contains (select = only fetch what we need)
const taskSelect = {
  id: true,
  title: true,
  description: true,
  status: true,
  priority: true,
  dueDate: true,
  createdAt: true,
  updatedAt: true,
  project: { select: { id: true, name: true } },
  assignees: { select: { user: { select: { id: true, name: true } } } },
} satisfies Prisma.TaskSelect;

type TaskRow = Prisma.TaskGetPayload<{ select: typeof taskSelect }>;

// Rules 1-3, as a database filter:
// owner -> everything; admin -> no sensitive projects; employee -> only assigned tasks, no sensitive projects
export function visibleTasksWhere(user: AuthUser): Prisma.TaskWhereInput {
  if (user.role === 'owner') return {};
  const notSensitive: Prisma.TaskWhereInput = { project: { sensitive: false } };
  if (user.role === 'admin') return notSensitive;
  return { ...notSensitive, assignees: { some: { userId: user.id } } };
}

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  // Cursor paging: fetch limit + 1 rows; the extra row only tells us there is a next page
  async findAll(user: AuthUser, query: ListTasksQuery) {
    const rows = await this.prisma.task.findMany({
      where: {
        ...visibleTasksWhere(user),
        ...(query.status && { status: query.status }),
        ...(query.cursor && { id: { gt: query.cursor } }),
      },
      orderBy: { id: 'asc' },
      take: query.limit + 1,
      select: taskSelect,
    });
    const items = rows.slice(0, query.limit).map(toResponse);
    const nextCursor = rows.length > query.limit ? items[items.length - 1].id : null;
    return { items, nextCursor };
  }

  // A task the user may not see is answered exactly like a missing one: 404
  async findOne(user: AuthUser, id: number) {
    const task = await this.prisma.task.findFirst({
      where: { id, ...visibleTasksWhere(user) },
      select: taskSelect,
    });
    if (!task) throw new NotFoundException(`Task ${id} not found`);
    return toResponse(task);
  }

  async create(dto: CreateTaskDto) {
    const { assigneeIds = [], ...data } = dto;
    try {
      const task = await this.prisma.task.create({
        data: {
          ...data,
          assignees: { create: [...new Set(assigneeIds)].map((userId) => ({ userId })) },
        },
        select: taskSelect,
      });
      return toResponse(task);
    } catch (error) {
      // the projectId or an assignee id does not exist
      if (isForeignKeyViolation(error)) {
        throw new BadRequestException('projectId or assigneeIds refer to a missing record');
      }
      throw error;
    }
  }

  async update(user: AuthUser, id: number, dto: UpdateTaskDto) {
    await this.findOne(user, id); // 404 if missing or not visible to this user
    // Copy only the fields that were sent (the DTO holds the others as undefined)
    const changes = Object.fromEntries(
      Object.entries(dto).filter(([, value]) => value !== undefined),
    );
    const task = await this.prisma.task.update({ where: { id }, data: changes, select: taskSelect });
    return toResponse(task);
  }

  async remove(user: AuthUser, id: number) {
    await this.findOne(user, id); // 404 if missing or not visible to this user
    await this.prisma.task.delete({ where: { id } });
  }
}

// Flatten assignees: [{ user: { id, name } }] -> [{ id, name }]
function toResponse({ assignees, ...task }: TaskRow) {
  return { ...task, assignees: assignees.map((a) => a.user) };
}
