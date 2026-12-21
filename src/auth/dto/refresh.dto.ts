import { IsString, Length } from 'class-validator';

// Body of POST /auth/refresh and POST /auth/logout
export class RefreshDto {
  @IsString()
  @Length(1, 200)
  refreshToken: string;
}
