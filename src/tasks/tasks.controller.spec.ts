import type { AuthUser } from '../users/user.types';
import { TaskPolicy } from './task.policy';
import { TasksController } from './tasks.controller';
import type { TasksService } from './tasks.service';

const user = (role: AuthUser['role']): AuthUser => ({ id: 1, role, email: 'a@b.co', name: 'a' });

describe('TasksController', () => {
  it('passes the signed-in user to the service, so visibility rules apply', async () => {
    const service = { create: jest.fn(), remove: jest.fn() };
    const controller = new TasksController(service as unknown as TasksService);
    const admin = user('admin');
    const dto = { title: 'x', projectId: 1 };

    controller.create(admin, dto);
    await controller.remove(admin, 5);

    expect(service.create).toHaveBeenCalledWith(admin, dto);
    expect(service.remove).toHaveBeenCalledWith(admin, 5);
  });
});

describe('TaskPolicy', () => {
  const policy = new TaskPolicy();

  it.each([
    ['owner', true],
    ['admin', true],
    ['employee', false],
  ] as const)('%s may create, update and delete: %s', (role, allowed) => {
    expect(policy.create(user(role))).toBe(allowed);
    expect(policy.update(user(role))).toBe(allowed);
    expect(policy.delete(user(role))).toBe(allowed);
  });

  it('refuses a request without a user', () => {
    expect(policy.create(null)).toBe(false);
  });
});
