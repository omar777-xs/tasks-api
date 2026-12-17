import { Priority, TaskStatus } from '../generated/prisma/client';

// Real arrays (they exist at run time), so validation can check against them
export const TASK_STATUSES = Object.values(TaskStatus);
export const PRIORITIES = Object.values(Priority);
