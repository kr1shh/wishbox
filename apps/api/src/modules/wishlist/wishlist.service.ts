import { Injectable } from '@nestjs/common';
import {
  aboutMeSchema,
  isPriceInRange,
  MAX_ITEMS,
  type PriceRange,
  wishlistItemSchema,
} from '@wishbox/shared';
import { and, asc, count, eq } from 'drizzle-orm';
import { z } from 'zod';
import { limitReachedError, notFoundError, parseOrThrow } from '../../common/errors.js';
import { db } from '../../db/index.js';
import { user, type WishlistItem, wishlistItem } from '../../db/schema/index.js';
import { SettingsService } from '../settings/settings.service.js';
import type { MyWishlistModel, WishlistItemInput, WishlistItemModel } from './wishlist.model.js';

const itemId = z.uuid();

export function toItemModel(item: WishlistItem, range: PriceRange): WishlistItemModel {
  return {
    id: item.id,
    name: item.name,
    priceInr: item.priceInr,
    url: item.url,
    note: item.note,
    createdAt: item.createdAt,
    outOfRange: !isPriceInRange(item.priceInr, range),
  };
}

@Injectable()
export class WishlistService {
  constructor(private readonly settings: SettingsService) {}

  listItems(userId: string): Promise<WishlistItem[]> {
    return db
      .select()
      .from(wishlistItem)
      .where(eq(wishlistItem.userId, userId))
      .orderBy(asc(wishlistItem.createdAt), asc(wishlistItem.id));
  }

  async getMine(userId: string): Promise<MyWishlistModel> {
    const [settings, items, [owner]] = await Promise.all([
      this.settings.get(),
      this.listItems(userId),
      db.select({ aboutMe: user.aboutMe }).from(user).where(eq(user.id, userId)),
    ]);
    const range = SettingsService.priceRange(settings);

    return {
      aboutMe: owner?.aboutMe ?? '',
      items: items.map((item) => toItemModel(item, range)),
      settings,
    };
  }

  async addItem(userId: string, input: WishlistItemInput): Promise<WishlistItemModel> {
    const settings = await this.settings.getUnlocked();
    const range = SettingsService.priceRange(settings);
    const data = parseOrThrow(wishlistItemSchema(range), input);

    const item = await db.transaction(async (tx) => {
      await tx.select({ id: user.id }).from(user).where(eq(user.id, userId)).for('update');
      const [{ total } = { total: 0 }] = await tx
        .select({ total: count() })
        .from(wishlistItem)
        .where(eq(wishlistItem.userId, userId));
      if (total >= MAX_ITEMS) {
        throw limitReachedError(`You can add up to ${MAX_ITEMS} items.`);
      }
      const [created] = await tx
        .insert(wishlistItem)
        .values({ userId, ...data })
        .returning();
      return created;
    });
    if (!item) throw new Error('Failed to add the item');

    return toItemModel(item, range);
  }

  async updateItem(
    userId: string,
    id: string,
    input: WishlistItemInput,
  ): Promise<WishlistItemModel> {
    const settings = await this.settings.getUnlocked();
    const range = SettingsService.priceRange(settings);
    if (!itemId.safeParse(id).success) throw notFoundError('Item');
    const data = parseOrThrow(wishlistItemSchema(range), input);

    const [item] = await db
      .update(wishlistItem)
      .set(data)
      .where(and(eq(wishlistItem.id, id), eq(wishlistItem.userId, userId)))
      .returning();
    if (!item) throw notFoundError('Item');

    return toItemModel(item, range);
  }

  async removeItem(userId: string, id: string): Promise<string> {
    await this.settings.getUnlocked();
    if (!itemId.safeParse(id).success) throw notFoundError('Item');

    const [removed] = await db
      .delete(wishlistItem)
      .where(and(eq(wishlistItem.id, id), eq(wishlistItem.userId, userId)))
      .returning({ id: wishlistItem.id });
    if (!removed) throw notFoundError('Item');

    return removed.id;
  }

  async updateAboutMe(userId: string, aboutMe: string): Promise<string> {
    await this.settings.getUnlocked();
    const data = parseOrThrow(z.object({ aboutMe: aboutMeSchema }), { aboutMe });

    await db.update(user).set({ aboutMe: data.aboutMe }).where(eq(user.id, userId));
    return data.aboutMe;
  }
}
