import { IsEmail, IsString, Length } from 'class-validator';
import { Trim } from '../../tasks/dto/trim';

export class LoginDto {
  @Trim()
  @IsEmail()
  email: string;

  @IsString()
  @Length(1, 128)
  password: string;
}
