import { Type } from 'class-transformer';
import { IsIn, IsInt, Max, Min, ValidateIf } from 'class-validator';
import type { TaskStatus } from '../../generated/prisma/client';
import { TASK_STATUSES } from '../task.constants';

const optional = ValidateIf((_, value) => value !== undefined);

// GET /tasks?limit=20&cursor=15&status=todo
export class ListTasksQuery {
  @optional
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100) // never more than 100 rows in one response
  limit: number = 20;

  @optional
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2_147_483_647)
  cursor?: number; // id of the last task on the previous page

  @optional
  @IsIn(TASK_STATUSES)
  status?: TaskStatus;
}
