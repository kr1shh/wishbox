import { Injectable } from '@nestjs/common';
import { and, asc, count, eq, ilike, or, sql, type SQL } from 'drizzle-orm';
import { z } from 'zod';
import { notFoundError, parseOrThrow } from '../../common/errors.js';
import { db } from '../../db/index.js';
import { user, wishlistItem } from '../../db/schema/index.js';
import { SettingsService } from '../settings/settings.service.js';
import { toItemModel, WishlistService } from '../wishlist/wishlist.service.js';
import type { PersonModel, PersonWishlistModel } from './person.model.js';

const searchSchema = z.object({
  search: z.string().trim().max(80, 'Search is too long').nullish(),
});

const escapeLike = (value: string) => value.replace(/[\\%_]/g, (c) => `\\${c}`);

@Injectable()
export class PeopleService {
  constructor(
    private readonly settings: SettingsService,
    private readonly wishlist: WishlistService,
  ) {}

  private async findPeople(viewerId: string, where: SQL | undefined): Promise<PersonModel[]> {
    const rows = await db
      .select({
        id: user.id,
        name: user.name,
        department: user.department,
        image: user.image,
        itemCount: count(wishlistItem.id),
      })
      .from(user)
      .leftJoin(wishlistItem, eq(wishlistItem.userId, user.id))
      .where(and(eq(user.emailVerified, true), where))
      .groupBy(user.id)
      .orderBy(asc(sql`lower(${user.name})`), asc(user.id));

    return rows.map((row) => ({ ...row, isMe: row.id === viewerId }));
  }

  list(viewerId: string, search?: string | null): Promise<PersonModel[]> {
    const term = parseOrThrow(searchSchema, { search }).search;
    if (!term) return this.findPeople(viewerId, undefined);

    const pattern = `%${escapeLike(term)}%`;
    return this.findPeople(
      viewerId,
      or(ilike(user.name, pattern), ilike(user.department, pattern)),
    );
  }

  async getWishlist(viewerId: string, personId: string): Promise<PersonWishlistModel> {
    const [person] = await this.findPeople(viewerId, eq(user.id, personId));
    if (!person) throw notFoundError('Person');

    const [settings, items, [profile]] = await Promise.all([
      this.settings.get(),
      this.wishlist.listItems(personId),
      db.select({ aboutMe: user.aboutMe }).from(user).where(eq(user.id, personId)),
    ]);
    const range = SettingsService.priceRange(settings);

    return {
      person,
      aboutMe: profile?.aboutMe ?? '',
      items: items.map((item) => toItemModel(item, range)),
    };
  }
}
