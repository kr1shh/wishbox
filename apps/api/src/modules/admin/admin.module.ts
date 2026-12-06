import { Module } from '@nestjs/common';
import { SettingsModule } from '../settings/settings.module.js';
import { AdminResolver } from './admin.resolver.js';
import { AdminService } from './admin.service.js';

@Module({
  imports: [SettingsModule],
  providers: [AdminResolver, AdminService],
})
export class AdminModule {}
