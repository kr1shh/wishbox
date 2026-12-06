import { Module } from '@nestjs/common';
import { SettingsModule } from '../settings/settings.module.js';
import { WishlistResolver } from './wishlist.resolver.js';
import { WishlistService } from './wishlist.service.js';

@Module({
  imports: [SettingsModule],
  providers: [WishlistResolver, WishlistService],
  exports: [WishlistService],
})
export class WishlistModule {}
