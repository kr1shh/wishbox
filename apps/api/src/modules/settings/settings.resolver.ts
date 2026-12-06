import { Query, Resolver } from '@nestjs/graphql';
import { EventSettingsModel } from './settings.model.js';
import { SettingsService } from './settings.service.js';

@Resolver()
export class SettingsResolver {
  constructor(private readonly settingsService: SettingsService) {}

  @Query(() => EventSettingsModel)
  eventSettings(): Promise<EventSettingsModel> {
    return this.settingsService.get();
  }
}
