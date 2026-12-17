import { IsEmail, IsString, Length } from 'class-validator';
import { Trim } from '../../tasks/dto/trim';

export class RegisterDto {
  @Trim()
  @IsEmail()
  email: string;

  @Trim()
  @IsString()
  @Length(1, 100)
  name: string;

  @IsString()
  @Length(8, 128)
  password: string;
}
