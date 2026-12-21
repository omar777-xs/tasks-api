import { Controller, Delete, Get, HttpCode, Param, Patch } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { ParseIdPipe } from '../common/parse-id.pipe';
import type { AuthUser } from './user.types';
import { UsersService } from './users.service';
import { UserPolicy } from './user.policy';

// Account management, owners and admins only (403 for employees)
@Controller('users')
@Can(UserPolicy, 'manage')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  // GET /users
  @Get()
  list() {
    return this.users.list();
  }

  // PATCH /users/3/deactivate -> suspended now: every request with their token answers 401
  @Patch(':id/deactivate')
  deactivate(@CurrentUser() actor: AuthUser, @Param('id', ParseIdPipe) id: number) {
    return this.users.setActive(actor, id, false);
  }

  // PATCH /users/3/activate
  @Patch(':id/activate')
  activate(@CurrentUser() actor: AuthUser, @Param('id', ParseIdPipe) id: number) {
    return this.users.setActive(actor, id, true);
  }

  // DELETE /users/3 -> 204, soft delete (left the company)
  @Delete(':id')
  @HttpCode(204)
  async remove(@CurrentUser() actor: AuthUser, @Param('id', ParseIdPipe) id: number) {
    await this.users.softDelete(actor, id);
  }
}
