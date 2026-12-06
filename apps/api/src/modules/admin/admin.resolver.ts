import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { AdminGuard } from '../../common/guards/admin.guard.js';
import { EventSettingsInput, EventSettingsModel } from '../settings/settings.model.js';
import { SettingsService } from '../settings/settings.service.js';
import { PendingPersonModel, ReminderBatchResultModel } from './admin.model.js';
import { AdminService } from './admin.service.js';

@Resolver()
@UseGuards(AdminGuard)
export class AdminResolver {
  constructor(
    private readonly adminService: AdminService,
    private readonly settingsService: SettingsService,
  ) {}

  @Mutation(() => EventSettingsModel)
  updateEventSettings(@Args('input') input: EventSettingsInput): Promise<EventSettingsModel> {
    return this.settingsService.update(input);
  }

  @Query(() => [PendingPersonModel])
  peopleWithoutWishlist(): Promise<PendingPersonModel[]> {
    return this.adminService.listPending();
  }

  @Mutation(() => PendingPersonModel)
  sendReminder(@Args('userId', { type: () => ID }) userId: string): Promise<PendingPersonModel> {
    return this.adminService.remind(userId);
  }

  @Mutation(() => ReminderBatchResultModel)
  sendReminderToAll(): Promise<ReminderBatchResultModel> {
    return this.adminService.remindAll();
  }
}
