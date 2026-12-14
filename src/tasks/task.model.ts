// The list exists at run time, so the validation can use it too (a plain type cannot)
export const TASK_STATUSES = [
  'todo',
  'in_progress',
  'in_review',
  'changes_requested',
  'done',
] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export interface Task {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
}
