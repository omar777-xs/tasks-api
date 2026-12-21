import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { ParseIdPipe } from '../common/parse-id.pipe';
import type { AuthUser } from '../users/user.types';
import { TasksService } from './tasks.service';
import { TaskPolicy } from './task.policy';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { ListTasksQuery } from './dto/list-tasks.query';

// Every route here needs a valid token (401 without one).
// @Can.Anyone(): any signed-in user; the service filters what each role sees.
// @Can(TaskPolicy, ...): only owner/admin, others get 403.
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  // GET /tasks?limit=20&cursor=15&status=todo
  @Get()
  @Can.Anyone()
  findAll(@CurrentUser() user: AuthUser, @Query() query: ListTasksQuery) {
    return this.tasksService.findAll(user, query);
  }

  // GET /tasks/1
  @Get(':id')
  @Can.Anyone()
  findOne(@CurrentUser() user: AuthUser, @Param('id', ParseIdPipe) id: number) {
    return this.tasksService.findOne(user, id);
  }

  // POST /tasks   body: { "title": "...", "projectId": 1, "assigneeIds": [3] }
  @Post()
  @Can(TaskPolicy, 'create')
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateTaskDto) {
    return this.tasksService.create(user, dto);
  }

  // PATCH /tasks/1   body: { "status": "done" }
  @Patch(':id')
  @Can(TaskPolicy, 'update')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIdPipe) id: number,
    @Body() dto: UpdateTaskDto,
  ) {
    return this.tasksService.update(user, id, dto);
  }

  // DELETE /tasks/1  ->  204 No Content
  @Delete(':id')
  @HttpCode(204)
  @Can(TaskPolicy, 'delete')
  async remove(@CurrentUser() user: AuthUser, @Param('id', ParseIdPipe) id: number) {
    await this.tasksService.remove(user, id);
  }
}
