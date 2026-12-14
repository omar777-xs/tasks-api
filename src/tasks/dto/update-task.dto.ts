import { IsIn, IsString, Length, MaxLength, ValidateIf } from 'class-validator';
import { TASK_STATUSES, type TaskStatus } from '../task.model';
import { Trim } from './trim';

// Every field is optional, but a field that is sent must be valid.
// @ValidateIf instead of @IsOptional: @IsOptional would also let null through.
export class UpdateTaskDto {
  @Trim()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @Length(1, 200)
  title?: string;

  @Trim()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(2000)
  description?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsIn(TASK_STATUSES)
  status?: TaskStatus;
}
