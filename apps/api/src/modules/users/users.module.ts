import { Module } from '@nestjs/common';
import { AdminAccountService } from './admin-account.service.js';
import { UsersResolver } from './users.resolver.js';

@Module({
  providers: [UsersResolver, AdminAccountService],
})
export class UsersModule {}
