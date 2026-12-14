import { IsString, Length, MaxLength, ValidateIf } from 'class-validator';
import { Trim } from './trim';

export class CreateTaskDto {
  @Trim()
  @IsString()
  @Length(1, 200)
  title: string;

  // Optional, but if it is sent it must be a string (null is rejected)
  @Trim()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(2000)
  description?: string;
}
