import { Injectable, NotFoundException } from '@nestjs/common';
import { Task } from './task.model';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  // Temporary in-memory storage (replaced by the database next)
  private tasks: Task[] = [
    { id: 1, title: 'Design landing page', description: 'Hero + pricing', status: 'todo' },
    { id: 2, title: 'Write blog post', description: 'NestJS basics', status: 'in_progress' },
  ];
  private nextId = 3;

  findAll(): Task[] {
    return this.tasks;
  }

  findOne(id: number): Task {
    const task = this.tasks.find((t) => t.id === id);
    if (!task) {
      throw new NotFoundException(`Task ${id} not found`);
    }
    return task;
  }

  create(dto: CreateTaskDto): Task {
    const task: Task = {
      id: this.nextId++,
      title: dto.title,
      description: dto.description ?? '',
      status: 'todo',
    };
    this.tasks.push(task);
    return task;
  }

  update(id: number, dto: UpdateTaskDto): Task {
    const task = this.findOne(id); // throws 404 if missing
    // Copy only the fields that were actually sent. The DTO instance also holds
    // the other fields as undefined, and copying those would erase the old values.
    const changes = Object.fromEntries(
      Object.entries(dto).filter(([, value]) => value !== undefined),
    );
    Object.assign(task, changes);
    return task;
  }

  remove(id: number): void {
    this.findOne(id); // throws 404 if missing
    this.tasks = this.tasks.filter((t) => t.id !== id);
  }
}
