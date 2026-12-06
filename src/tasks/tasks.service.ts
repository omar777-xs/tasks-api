import { Injectable } from '@nestjs/common';
import { Task } from './task.model';

@Injectable()
export class TasksService {
  // Temporary in-memory storage (replaced by the database on Day 5)
  private tasks: Task[] = [
    { id: 1, title: 'Design landing page', description: 'Hero + pricing', status: 'todo' },
    { id: 2, title: 'Write blog post', description: 'NestJS basics', status: 'in_progress' },
  ];
  private nextId = 3;

  findAll(): Task[] {
    return this.tasks;
  }

  findOne(id: number): Task | undefined {
    return this.tasks.find((task) => task.id === id);
  }

  create(data: { title: string; description?: string }): Task {
    const task: Task = {
      id: this.nextId++,
      title: data.title,
      description: data.description ?? '',
      status: 'todo',
    };
    this.tasks.push(task);
    return task;
  }

  update(id: number, changes: Partial<Omit<Task, 'id'>>): Task | undefined {
    const task = this.findOne(id);
    if (!task) return undefined;
    Object.assign(task, changes);
    return task;
  }

  remove(id: number): boolean {
    const before = this.tasks.length;
    this.tasks = this.tasks.filter((task) => task.id !== id);
    return this.tasks.length < before;
  }
}
