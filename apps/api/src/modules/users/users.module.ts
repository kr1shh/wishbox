import { Module } from '@nestjs/common';
import { SettingsModule } from '../settings/settings.module.js';
import { WishlistModule } from '../wishlist/wishlist.module.js';
import { AdminAccountService } from './admin-account.service.js';
import { PeopleResolver } from './people.resolver.js';
import { PeopleService } from './people.service.js';
import { UsersResolver } from './users.resolver.js';

@Module({
  imports: [SettingsModule, WishlistModule],
  providers: [UsersResolver, AdminAccountService, PeopleResolver, PeopleService],
})
export class UsersModule {}
