import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { Task } from './task.model';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  // GET /tasks
  @Get()
  findAll() {
    return this.tasksService.findAll();
  }

  // GET /tasks/1
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tasksService.findOne(id);
  }

  // POST /tasks   body: { "title": "...", "description": "..." }
  @Post()
  create(@Body() body: { title: string; description?: string }) {
    return this.tasksService.create(body);
  }

  // PATCH /tasks/1   body: { "status": "done" }
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Partial<Omit<Task, 'id'>>,
  ) {
    return this.tasksService.update(id, body);
  }

  // DELETE /tasks/1
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return { deleted: this.tasksService.remove(id) };
  }
}
