import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { UserPolicy } from './user.policy';

@Module({
  controllers: [UsersController],
  providers: [UsersService, UserPolicy],
  exports: [UsersService],
})
export class UsersModule {}
