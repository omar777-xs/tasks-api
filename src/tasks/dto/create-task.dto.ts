import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsDate,
  IsIn,
  IsInt,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import type { Priority } from '../../generated/prisma/client';
import { PRIORITIES } from '../task.constants';
import { Trim } from './trim';

const optional = ValidateIf((_, value) => value !== undefined); // optional, but null is rejected

export class CreateTaskDto {
  @Trim()
  @IsString()
  @Length(1, 200)
  title: string;

  @optional
  @Trim()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsInt()
  @Min(1)
  @Max(2_147_483_647)
  projectId: number;

  @optional
  @IsIn(PRIORITIES)
  priority?: Priority;

  @optional
  @Type(() => Date)
  @IsDate()
  dueDate?: Date;

  @optional
  @ArrayMaxSize(20)
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(2_147_483_647, { each: true })
  assigneeIds?: number[];
}
