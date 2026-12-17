import { Module } from '@nestjs/common';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { TaskPolicy } from './task.policy';

@Module({
  controllers: [TasksController],
  providers: [TasksService, TaskPolicy],
})
export class TasksModule {}
