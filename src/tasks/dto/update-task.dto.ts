import { Type } from 'class-transformer';
import { IsDate, IsIn, IsString, Length, MaxLength, ValidateIf } from 'class-validator';
import type { Priority, TaskStatus } from '../../generated/prisma/client';
import { PRIORITIES, TASK_STATUSES } from '../task.constants';
import { Trim } from './trim';

// Every field is optional, but a field that is sent must be valid.
// ValidateIf instead of IsOptional: IsOptional would also let null through.
const optional = ValidateIf((_, value) => value !== undefined);

export class UpdateTaskDto {
  @optional
  @Trim()
  @IsString()
  @Length(1, 200)
  title?: string;

  @optional
  @Trim()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @optional
  @IsIn(TASK_STATUSES)
  status?: TaskStatus;

  @optional
  @IsIn(PRIORITIES)
  priority?: Priority;

  @optional
  @Type(() => Date)
  @IsDate()
  dueDate?: Date;
}
