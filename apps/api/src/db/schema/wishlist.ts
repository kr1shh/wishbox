import { sql } from 'drizzle-orm';
import { check, index, integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { user } from './auth.js';

/**
 * One row per gift idea. A person "has a wishlist" when they have at least one
 * item; their About me lives on `user.about_me`. Prices are whole rupees.
 * Price-range and lock-date rules are enforced in the API (they depend on the
 * current event settings), not by DB constraints.
 */
export const wishlistItem = pgTable(
  'wishlist_item',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    priceInr: integer('price_inr').notNull(),
    url: text('url'),
    note: text('note'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (t) => [
    index('wishlist_item_user_id_created_at_idx').on(t.userId, t.createdAt),
    check('wishlist_item_price_positive', sql`${t.priceInr} > 0`),
  ],
);

export type WishlistItem = typeof wishlistItem.$inferSelect;
export type NewWishlistItem = typeof wishlistItem.$inferInsert;
