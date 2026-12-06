import { Injectable } from '@nestjs/common';
import { isWishlistLocked, lockInstant, type PriceRange } from '@wishbox/shared';
import { eq } from 'drizzle-orm';
import { wishlistLockedError } from '../../common/errors.js';
import { db } from '../../db/index.js';
import { eventSettings } from '../../db/schema/index.js';
import type { EventSettingsModel } from './settings.model.js';

@Injectable()
export class SettingsService {
  async get(): Promise<EventSettingsModel> {
    const [row] = await db.select().from(eventSettings).where(eq(eventSettings.id, 1));
    if (!row) throw new Error('event_settings row is missing; run the migrations');

    return {
      priceMinInr: row.priceMinInr,
      priceMaxInr: row.priceMaxInr,
      lockDate: row.lockDate,
      locksAt: row.lockDate ? lockInstant(row.lockDate) : null,
      locked: isWishlistLocked(row.lockDate),
    };
  }

  static priceRange(settings: EventSettingsModel): PriceRange {
    return { min: settings.priceMinInr, max: settings.priceMaxInr };
  }

  async getUnlocked(): Promise<EventSettingsModel> {
    const settings = await this.get();
    if (settings.locked) throw wishlistLockedError();
    return settings;
  }
}
