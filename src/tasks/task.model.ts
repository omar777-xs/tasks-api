export type TaskStatus =
  | 'todo'
  | 'in_progress'
  | 'in_review'
  | 'changes_requested'
  | 'done';

export interface Task {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
}
